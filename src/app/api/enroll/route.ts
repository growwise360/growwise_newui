import { NextResponse } from 'next/server';
import { getBackendBaseUrlForProxy } from '@/lib/config';
import { validatePhoneSimple } from '@/lib/phoneValidation';
import { pricingLinkEmailHtml, pricingLinkEmailText } from '@/lib/emailPricingLink';
import { sendEmail, type SendEmailResult } from '@/lib/email';
import { CONTACT_INFO } from '@/lib/constants';
import {
  isBrevoTransactionalReady,
  sendBrevoTransactionalEmail,
  upsertWebsiteLeadInBrevo,
} from '@/lib/brevo';
import { splitFullName, syncHubSpotLeadIfConfigured } from '@/lib/hubspot/submitForm';
import { clientIpFrom, isAllowed } from '@/lib/chatRateLimit';
import { clip, exceedsMax, FIELD_MAX, isValidEmailShape } from '@/lib/inputLimits';
import { honeypotTriggered, isOriginAllowed } from '@/lib/requestGuard';
import { sendFormSms } from '@/lib/twilioSms';

/** Serverless: allow Brevo HTTP + dual sends to finish (matches summer-camp-summercamp). */
export const maxDuration = 60;

/** Stripe payment payloads can exceed typical form JSON; inquiry branch uses stricter cap in-handler. */
const MAX_ENROLL_BODY_BYTES = 256 * 1024;
const MAX_INQUIRY_BODY_BYTES = 32 * 1024;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Enrollment INQUIRY (staff calls back; nothing is booked or paid here).
 * Required to route the request: contact name, email, mobile, level, and
 * agreement to be contacted about this inquiry. City/postal are optional;
 * marketing updates are a separate, optional opt-in.
 */
interface EnrollFormData {
  fullName: string;
  email: string;
  mobile: string;
  city?: string;
  postal?: string;
  bootcamp?: string;
  course?: string;
  level: string;
  agree: boolean;
  marketing_consent?: boolean;
  sms_consent?: boolean;
}

function optionalText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: Request) {
  try {
    if (!isAllowed('enroll', clientIpFrom(request))) {
      return NextResponse.json(
        { success: false, error: 'Too many submissions. Please try again later.' },
        { status: 429 },
      );
    }
    if (!isOriginAllowed(request)) {
      return NextResponse.json(
        { success: false, error: 'Invalid request' },
        { status: 403 },
      );
    }

    const rawText = await request.text();
    if (rawText.length > MAX_ENROLL_BODY_BYTES) {
      return NextResponse.json({ success: false, error: 'Request too large' }, { status: 413 });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
    }

    const body = parsed as Record<string, unknown>;
    const isPayment =
      body &&
      typeof body === 'object' &&
      ('payment_method_id' in body || 'stripe_payment_method_id' in body);

    if (isPayment) {
      const raw = body as Record<string, unknown>;
      const pm = raw.payment_method_id ?? raw.stripe_payment_method_id;
      if (!pm || typeof pm !== 'string') {
        return NextResponse.json(
          { success: false, error: 'Missing payment_method_id' },
          { status: 400 },
        );
      }

      const baseUrl = getBackendBaseUrlForProxy();
      if (!baseUrl) {
        return NextResponse.json(
          {
            success: false,
            error: 'Backend is not configured',
            message: 'Set NEXT_PUBLIC_BACKEND_URL in the server environment.',
          },
          { status: 503 },
        );
      }

      try {
        const upstream = await fetch(`${baseUrl}/api/enroll`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(body),
          cache: 'no-store',
        });

        const contentType = upstream.headers.get('content-type') ?? 'application/json';
        const text = await upstream.text();

        return new NextResponse(text, {
          status: upstream.status,
          headers: {
            'content-type': contentType,
          },
        });
      } catch (err) {
        console.error('[enroll] payment proxy failed:', err);
        return NextResponse.json(
          {
            success: false,
            error: 'Upstream request failed',
            message: 'Failed to process enrollment. Please try again.',
          },
          { status: 502 },
        );
      }
    }

    if (rawText.length > MAX_INQUIRY_BODY_BYTES) {
      return NextResponse.json({ success: false, error: 'Request too large' }, { status: 413 });
    }

    if (honeypotTriggered(body)) {
      return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
    }

    const {
      fullName,
      email,
      mobile,
      city: rawCity,
      postal: rawPostal,
      bootcamp,
      course,
      level,
      agree,
      marketing_consent,
      sms_consent,
    }: EnrollFormData = body as unknown as EnrollFormData;
    const city = optionalText(rawCity);
    const postal = optionalText(rawPostal);

    if (!fullName || !email || !mobile || !level) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    if (
      exceedsMax(fullName, FIELD_MAX.name) ||
      exceedsMax(email, FIELD_MAX.email) ||
      exceedsMax(mobile, FIELD_MAX.phone) ||
      exceedsMax(city, FIELD_MAX.shortText) ||
      exceedsMax(postal, FIELD_MAX.shortText) ||
      exceedsMax(level, FIELD_MAX.shortText) ||
      (typeof bootcamp === 'string' && exceedsMax(bootcamp, FIELD_MAX.shortText)) ||
      (typeof course === 'string' && exceedsMax(course, FIELD_MAX.shortText))
    ) {
      return NextResponse.json(
        { error: 'One or more fields are too long' },
        { status: 400 },
      );
    }

    const emailC = clip(email, FIELD_MAX.email).toLowerCase();
    if (!isValidEmailShape(emailC)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 },
      );
    }

    const mobileC = clip(mobile, FIELD_MAX.phone);
    const phoneResult = validatePhoneSimple(mobileC);
    if (!phoneResult.isValid) {
      return NextResponse.json(
        { error: phoneResult.errorMessage },
        { status: 400 },
      );
    }

    if (!agree) {
      return NextResponse.json(
        { error: 'Please agree to the Terms and Privacy Policy so we can contact you about this inquiry' },
        { status: 400 },
      );
    }

    const enrollmentData = {
      fullName: clip(fullName, FIELD_MAX.name),
      email: emailC,
      mobile: mobileC,
      city: clip(city, FIELD_MAX.shortText),
      postal: clip(postal, FIELD_MAX.shortText),
      bootcamp: clip(typeof bootcamp === 'string' ? bootcamp : 'None', FIELD_MAX.shortText) || 'None',
      course: clip(typeof course === 'string' ? course : 'None', FIELD_MAX.shortText) || 'None',
      level: clip(level, FIELD_MAX.shortText),
      agree,
      marketingConsent: marketing_consent === true,
      timestamp: new Date().toISOString(),
      ip: clientIpFrom(request),
    };

    // Save the lead in Brevo first so an email problem cannot lose it.
    const brevoLead = await upsertWebsiteLeadInBrevo({
      source: 'enroll',
      email: enrollmentData.email,
      fullName: enrollmentData.fullName,
      phone: enrollmentData.mobile,
      subjectInterest: [enrollmentData.course, enrollmentData.bootcamp].filter((v) => v && v !== 'None').join(', '),
    });
    if (!brevoLead.success && !brevoLead.skipped) {
      console.error('[enroll] Brevo lead save failed:', brevoLead.error);
    }

    const emailResult = await sendEnrollmentEmails(enrollmentData);

    if (emailResult.success) {
      void sendFormSms({
        phone: enrollmentData.mobile,
        sms_consent: Boolean(sms_consent),
        type: 'enrollment',
        name: enrollmentData.fullName,
      });

      const at = enrollmentData.email.indexOf('@');
      const emailDomain = at > 0 ? enrollmentData.email.slice(at + 1) : 'unknown';
      console.log('[enroll] inquiry ok', {
        emailDomain,
        ip: enrollmentData.ip,
        emailIds: emailResult.emailIds,
        userConfirmationSent: process.env.ENABLE_USER_CONFIRMATION_EMAIL === 'true',
      });

      const { firstname, lastname } = splitFullName(enrollmentData.fullName);
      const messageBlock = [
        `Level: ${enrollmentData.level}`,
        `Bootcamp: ${enrollmentData.bootcamp}`,
        `Course: ${enrollmentData.course}`,
        `City: ${enrollmentData.city || 'Not provided'}`,
        `Postal: ${enrollmentData.postal || 'Not provided'}`,
        `Marketing updates opt-in: ${enrollmentData.marketingConsent ? 'yes' : 'no'}`,
        'Type: enrollment inquiry (staff to call back)',
        'Source: enroll-form',
      ].join('\n');

      await syncHubSpotLeadIfConfigured(
        [
          { name: 'firstname', value: firstname },
          { name: 'lastname', value: lastname },
          { name: 'email', value: enrollmentData.email },
          { name: 'phone', value: enrollmentData.mobile },
          { name: 'message', value: messageBlock },
        ],
        {
          pageUri: request.headers.get('referer') ?? '',
          pageName: 'Enrollment inquiry form',
        },
        'enroll',
      );

      const payload: Record<string, unknown> = {
        success: true,
        message: 'Enrollment inquiry received. We will contact you within 24 hours.',
        emailIds: emailResult.emailIds,
      };
      if (process.env.NODE_ENV === 'development') {
        payload.emailDebug = {
          channel: isBrevoTransactionalReady() ? 'brevo' : 'smtp',
        };
      }
      return NextResponse.json(payload);
    } else {
      throw new Error(emailResult.error || 'Failed to send emails');
    }
  } catch (error) {
    console.error('[enroll] POST failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Server error',
        message: 'We could not send your inquiry. Please try again or contact us directly.',
      },
      { status: 500 },
    );
  }
}

interface EnrollmentPayload {
  fullName: string;
  email: string;
  mobile: string;
  city: string;
  postal: string;
  bootcamp: string;
  course: string;
  level: string;
  agree: boolean;
  marketingConsent: boolean;
  timestamp: string;
  ip: string;
}

function locationLine(data: Pick<EnrollmentPayload, 'city' | 'postal'>): string {
  return [data.city, data.postal].filter((part) => part.trim().length > 0).join(', ') || 'Not provided';
}

/** Brevo when configured (typical production); otherwise Nodemailer SMTP — same as summer-camp-summercamp. */
async function deliverEnrollmentEmail(options: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
}): Promise<SendEmailResult> {
  if (isBrevoTransactionalReady()) {
    return sendBrevoTransactionalEmail({
      ...options,
      replyTo: { email: CONTACT_INFO.email, name: 'GrowWise' },
    });
  }
  return sendEmail(options);
}

// Email service function for enrollment
async function sendEnrollmentEmails(enrollmentData: EnrollmentPayload) {
  try {
    const businessEmailResult = await sendBusinessEnrollmentEmail(enrollmentData);

    const sendUser = process.env.ENABLE_USER_CONFIRMATION_EMAIL === 'true';
    const userEmailResult = sendUser
      ? await sendUserConfirmationEmail(enrollmentData)
      : { success: true as const, emailId: undefined as string | undefined };

    if (businessEmailResult.success && userEmailResult.success) {
      return {
        success: true,
        emailIds: {
          business: businessEmailResult.emailId,
          user: userEmailResult.emailId
        },
        message: 'Both emails sent successfully'
      };
    }
    return {
      success: false,
      error: `Business email: ${businessEmailResult.success ? 'sent' : 'failed'}, User email: ${userEmailResult.success ? 'sent' : 'failed'}`
    };
  } catch (error) {
    console.error('[enroll] email send error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send emails'
    };
  }
}

async function sendBusinessEnrollmentEmail(
  enrollmentData: EnrollmentPayload
): Promise<{ success: boolean; emailId?: string; error?: string }> {
  const subject = `New Enrollment Inquiry from ${enrollmentData.fullName.replace(/\s+/g, ' ').slice(0, 200)}`;
  const result = await deliverEnrollmentEmail({
    to: CONTACT_INFO.businessEmail,
    subject,
    html: generateBusinessEnrollmentEmailHTML(enrollmentData),
    text: generateBusinessEnrollmentEmailText(enrollmentData),
  });
  if (result.success) {
    console.log('[enroll] business email sent', { messageId: result.messageId });
    return { success: true, emailId: result.messageId };
  }
  console.error('[enroll] business email failed:', result.error);
  return { success: false, error: result.error };
}

async function sendUserConfirmationEmail(
  enrollmentData: EnrollmentPayload
): Promise<{ success: boolean; emailId?: string; error?: string }> {
  const result = await deliverEnrollmentEmail({
    to: enrollmentData.email,
    subject: 'We received your GrowWise enrollment inquiry',
    html: generateUserConfirmationEmailHTML(enrollmentData),
    text: generateUserConfirmationEmailText(enrollmentData),
  });
  if (result.success) {
    console.log('[enroll] user confirmation sent', { messageId: result.messageId });
    return { success: true, emailId: result.messageId };
  }
  console.error('[enroll] user confirmation failed:', result.error);
  return { success: false, error: result.error };
}

// Generate HTML email for business (receiver)
function generateBusinessEnrollmentEmailHTML(data: EnrollmentPayload) {
  const n = escapeHtml(data.fullName);
  const e = escapeHtml(data.email);
  const m = escapeHtml(data.mobile);
  const location = escapeHtml(locationLine(data));
  const marketing = data.marketingConsent ? 'Yes' : 'No';
  const lvl = escapeHtml(data.level);
  const boot = escapeHtml(data.bootcamp);
  const crs = escapeHtml(data.course);
  const submitted = escapeHtml(new Date(data.timestamp).toLocaleString());
  const ip = escapeHtml(data.ip);
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1F396D;">New Enrollment Inquiry</h2>
      <p style="color: #444;">This family has requested a call back. They are <strong>not enrolled yet</strong>.</p>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #F16112; margin-top: 0;">Contact Information</h3>
        <p><strong>Name:</strong> ${n}</p>
        <p><strong>Email:</strong> ${e}</p>
        <p><strong>Mobile:</strong> ${m}</p>
        <p><strong>Location:</strong> ${location}</p>
        <p><strong>Level:</strong> ${lvl}</p>
        <p><strong>Marketing updates opt-in:</strong> ${marketing}</p>
        <p><strong>Submitted:</strong> ${submitted}</p>
      </div>

      <div style="background-color: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #F16112;">
        <h3 style="color: #1F396D; margin-top: 0;">Program Interest</h3>
        <p><strong>Bootcamp:</strong> ${boot}</p>
        <p><strong>Course:</strong> ${crs}</p>
      </div>

      <div style="margin-top: 30px; padding: 20px; background-color: #e8f4f8; border-radius: 8px;">
        <h3 style="color: #1F396D; margin-top: 0;">Next Steps</h3>
        <ul>
          <li>Call the family within 24 hours</li>
          <li>Answer questions and recommend a starting program</li>
          <li>Schedule a placement assessment if needed</li>
          <li>Once they choose a program, complete registration and add them to the student system</li>
        </ul>
      </div>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px;">
        This email was generated from the GrowWise enrollment inquiry form.<br>
        IP Address: ${ip}
      </p>
    </div>
  `;
}

// Generate text email for business (receiver)
function generateBusinessEnrollmentEmailText(data: EnrollmentPayload) {
  return `
New Enrollment Inquiry
This family has requested a call back. They are not enrolled yet.

Contact Information:
Name: ${data.fullName}
Email: ${data.email}
Mobile: ${data.mobile}
Location: ${locationLine(data)}
Level: ${data.level}
Marketing updates opt-in: ${data.marketingConsent ? 'Yes' : 'No'}
Submitted: ${new Date(data.timestamp).toLocaleString()}

Program Interest:
Bootcamp: ${data.bootcamp}
Course: ${data.course}

Next Steps:
- Call the family within 24 hours
- Answer questions and recommend a starting program
- Schedule a placement assessment if needed
- Once they choose a program, complete registration and add them to the student system
  `;
}

// Generate HTML email for user (sender)
function generateUserConfirmationEmailHTML(data: EnrollmentPayload) {
  const n = escapeHtml(data.fullName);
  const e = escapeHtml(data.email);
  const m = escapeHtml(data.mobile);
  const location = escapeHtml(locationLine(data));
  const lvl = escapeHtml(data.level);
  const boot = escapeHtml(data.bootcamp);
  const crs = escapeHtml(data.course);
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #1F396D; margin: 0;">Thanks for your inquiry!</h1>
        <p style="color: #F16112; font-size: 18px; margin: 10px 0;">We received your enrollment request</p>
        <p style="color: #444; font-size: 14px; margin: 10px 0;">Your child is not enrolled yet. A GrowWise advisor will call you to discuss options before anything is confirmed.</p>
      </div>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">Your Inquiry Details</h3>
        <p><strong>Name:</strong> ${n}</p>
        <p><strong>Email:</strong> ${e}</p>
        <p><strong>Mobile:</strong> ${m}</p>
        <p><strong>Location:</strong> ${location}</p>
        <p><strong>Level:</strong> ${lvl}</p>
      </div>

      <div style="background-color: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #F16112;">
        <h3 style="color: #1F396D; margin-top: 0;">Programs You Asked About</h3>
        <p><strong>Bootcamp:</strong> ${boot}</p>
        <p><strong>Course:</strong> ${crs}</p>
      </div>

      <div style="margin-top: 30px; padding: 20px; background-color: #e8f4f8; border-radius: 8px;">
        <h3 style="color: #1F396D; margin-top: 0;">What Happens Next?</h3>
        <ul>
          <li>An advisor will contact you within 24 hours</li>
          <li>We'll answer your questions and recommend a starting point</li>
          <li>If helpful, we'll schedule a placement assessment</li>
          <li>Enrollment is confirmed only after you choose a program with us</li>
        </ul>
      </div>

${pricingLinkEmailHtml('enroll_inquiry_confirmation')}

      <div style="text-align: center; margin: 30px 0;">
        <a href="https://growwiseschool.org" style="background-color: #1F396D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Visit Our Website
        </a>
      </div>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px; text-align: center;">
        This email was sent from GrowWise Educational Services<br>
        If you have any questions, please contact us at ${CONTACT_INFO.email}
      </p>
    </div>
  `;
}

// Generate text email for user (sender)
function generateUserConfirmationEmailText(data: EnrollmentPayload) {
  return `
Thanks for your inquiry!

We received your enrollment request. Your child is not enrolled yet. A GrowWise advisor will call you to discuss options before anything is confirmed.

Your Inquiry Details:
Name: ${data.fullName}
Email: ${data.email}
Mobile: ${data.mobile}
Location: ${locationLine(data)}
Level: ${data.level}

Programs You Asked About:
Bootcamp: ${data.bootcamp}
Course: ${data.course}

What Happens Next?
- An advisor will contact you within 24 hours
- We'll answer your questions and recommend a starting point
- If helpful, we'll schedule a placement assessment
- Enrollment is confirmed only after you choose a program with us

${pricingLinkEmailText('enroll_inquiry_confirmation')}

Visit our website: https://growwiseschool.org

If you have any questions, please contact us at ${CONTACT_INFO.email}
  `;
}
