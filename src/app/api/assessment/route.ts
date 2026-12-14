import { NextResponse } from 'next/server';
import { validatePhoneSimple } from '@/lib/phoneValidation';
import { sendEmail, type SendEmailResult } from '@/lib/email';
import { CONTACT_INFO } from '@/lib/constants';
import {
  isBrevoTransactionalReady,
  sendBrevoTransactionalEmail,
  upsertAssessmentLeadInBrevo,
} from '@/lib/brevo';
import { splitFullName, syncHubSpotLeadIfConfigured } from '@/lib/hubspot/submitForm';
import { clientIpFrom, isAllowed } from '@/lib/chatRateLimit';
import { clip, exceedsMax, FIELD_MAX, isValidEmailShape } from '@/lib/inputLimits';
import { honeypotTriggered, isOriginAllowed } from '@/lib/requestGuard';
import { sendFormSms } from '@/lib/twilioSms';
import { logVisitorEvent } from '@/lib/analytics/visitorEventLogger';

export const maxDuration = 60;

const MAX_BODY_BYTES = 32 * 1024;
const MAX_SUBJECT_TAGS = 24;

function landingPagePath(value: string): string {
  if (!value) return '';
  try {
    const url = new URL(value);
    return `${url.pathname}${url.search}`;
  } catch {
    return value;
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface AssessmentFormData {
  parentName: string;
  email: string;
  countryCode: string;
  phone: string;
  studentName: string;
  grade: string;
  /** @deprecated Kept for older clients; book form no longer sends focus areas. */
  subjects?: string[];
  assessmentType: string;
  mode: string;
  schedule: string;
  /** Free-text or select value, e.g. how the family found GrowWise. */
  hearAboutUs?: string;
  notes?: string;
  sms_consent?: boolean;
  /** Partner referral fields */
  partnerName?: string;
  partnerCode?: string;
  partnerBenefit?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  landingUrl?: string;
  visitor_id?: string;
  session_id?: string;
}

export async function POST(request: Request) {
  try {
    if (!isAllowed('assessment', clientIpFrom(request))) {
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

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ success: false, error: 'Request too large' }, { status: 413 });
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
    }

    if (honeypotTriggered(body)) {
      return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
    }

    const {
      parentName,
      email,
      countryCode,
      phone,
      studentName,
      grade,
      subjects: subjectsRaw,
      assessmentType,
      mode,
      schedule,
      hearAboutUs,
      notes,
      sms_consent,
      partnerName,
      partnerCode,
      partnerBenefit,
      utm_source,
      utm_medium,
      utm_campaign,
      landingUrl,
      visitor_id,
      session_id,
    }: AssessmentFormData = body as unknown as AssessmentFormData;

    const subjects = Array.isArray(subjectsRaw)
      ? subjectsRaw
          .filter((s): s is string => typeof s === 'string')
          .slice(0, MAX_SUBJECT_TAGS)
          .map((s) => clip(s, FIELD_MAX.shortText))
      : [];

    // Validate required fields
    if (!parentName || !email || !phone || !studentName || !grade || !assessmentType || !mode || !schedule) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Missing required fields' 
        },
        { status: 400 }
      );
    }

    if (
      exceedsMax(parentName, FIELD_MAX.name) ||
      exceedsMax(email, FIELD_MAX.email) ||
      exceedsMax(countryCode ?? '', FIELD_MAX.shortText) ||
      exceedsMax(phone, FIELD_MAX.phone) ||
      exceedsMax(studentName, FIELD_MAX.name) ||
      exceedsMax(grade, FIELD_MAX.shortText) ||
      exceedsMax(assessmentType, FIELD_MAX.shortText) ||
      exceedsMax(mode, FIELD_MAX.shortText) ||
      exceedsMax(schedule, FIELD_MAX.shortText) ||
      (typeof hearAboutUs === 'string' && exceedsMax(hearAboutUs, FIELD_MAX.shortText)) ||
      (typeof notes === 'string' && exceedsMax(notes, FIELD_MAX.longText)) ||
      (typeof partnerName === 'string' && exceedsMax(partnerName, FIELD_MAX.shortText)) ||
      (typeof partnerCode === 'string' && exceedsMax(partnerCode, FIELD_MAX.shortText)) ||
      (typeof partnerBenefit === 'string' && exceedsMax(partnerBenefit, FIELD_MAX.longText)) ||
      (typeof utm_source === 'string' && exceedsMax(utm_source, FIELD_MAX.shortText)) ||
      (typeof utm_medium === 'string' && exceedsMax(utm_medium, FIELD_MAX.shortText)) ||
      (typeof utm_campaign === 'string' && exceedsMax(utm_campaign, FIELD_MAX.shortText)) ||
      (typeof landingUrl === 'string' && exceedsMax(landingUrl, FIELD_MAX.longText)) ||
      (typeof visitor_id === 'string' && exceedsMax(visitor_id, FIELD_MAX.shortText)) ||
      (typeof session_id === 'string' && exceedsMax(session_id, FIELD_MAX.shortText))
    ) {
      return NextResponse.json(
        { success: false, error: 'One or more fields are too long' },
        { status: 400 },
      );
    }

    const emailTrim = clip(email, FIELD_MAX.email).toLowerCase();
    if (!isValidEmailShape(emailTrim)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid email format' 
        },
        { status: 400 }
      );
    }

    const phoneC = clip(phone, FIELD_MAX.phone);
    const phoneResult = validatePhoneSimple(phoneC);
    if (!phoneResult.isValid) {
      return NextResponse.json(
        { 
          success: false,
          error: phoneResult.errorMessage 
        },
        { status: 400 }
      );
    }

    // Prepare assessment data
    const assessmentData = {
      parentName: clip(parentName, FIELD_MAX.name),
      email: emailTrim,
      countryCode: clip(typeof countryCode === 'string' ? countryCode : '+1', FIELD_MAX.shortText),
      phone: phoneC,
      studentName: clip(studentName, FIELD_MAX.name),
      grade: clip(grade, FIELD_MAX.shortText),
      subjects,
      assessmentType: clip(assessmentType, FIELD_MAX.shortText),
      mode: clip(mode, FIELD_MAX.shortText),
      schedule: clip(schedule, FIELD_MAX.shortText),
      hearAboutUs: clip(typeof hearAboutUs === 'string' ? hearAboutUs : '', FIELD_MAX.shortText),
      notes: clip(typeof notes === 'string' ? notes : '', FIELD_MAX.longText),
      partnerName: clip(typeof partnerName === 'string' ? partnerName : '', FIELD_MAX.shortText),
      partnerCode: clip(typeof partnerCode === 'string' ? partnerCode : '', FIELD_MAX.shortText),
      partnerBenefit: clip(typeof partnerBenefit === 'string' ? partnerBenefit : '', FIELD_MAX.longText),
      utm_source: clip(typeof utm_source === 'string' ? utm_source : '', FIELD_MAX.shortText),
      utm_medium: clip(typeof utm_medium === 'string' ? utm_medium : '', FIELD_MAX.shortText),
      utm_campaign: clip(typeof utm_campaign === 'string' ? utm_campaign : '', FIELD_MAX.shortText),
      landingUrl: clip(typeof landingUrl === 'string' ? landingUrl : '', FIELD_MAX.longText),
      visitor_id: clip(typeof visitor_id === 'string' ? visitor_id : '', FIELD_MAX.shortText),
      session_id: clip(typeof session_id === 'string' ? session_id : '', FIELD_MAX.shortText),
      timestamp: new Date().toISOString(),
    };

    // Save the lead in Brevo (CRM) first, so an email problem cannot lose it (GGW-55).
    const { firstname: brevoFirst, lastname: brevoLast } = splitFullName(assessmentData.parentName);
    const brevoLead = await upsertAssessmentLeadInBrevo({
      email: assessmentData.email,
      firstName: brevoFirst,
      lastName: brevoLast,
      phone: assessmentData.phone,
      grade: assessmentData.grade,
      subjectInterest: assessmentData.subjects.join(', '),
      assessmentType: assessmentData.assessmentType,
      utmSource: assessmentData.utm_source,
      utmMedium: assessmentData.utm_medium,
      utmCampaign: assessmentData.utm_campaign,
      submittedAtIso: assessmentData.timestamp,
    });
    const crmWarning =
      brevoLead.success || brevoLead.skipped
        ? ''
        : `Brevo save FAILED (${brevoLead.error ?? 'unknown error'}). Add this parent to the Assessment Bookings list by hand.`;

    const emailResult = await sendAssessmentEmails({ ...assessmentData, crmWarning });

    // The lead is kept if either Brevo saved it or the team email went out. Only when
    // both fail does the parent see an error (and a retry cannot create a duplicate).
    if (!emailResult.success && brevoLead.success) {
      console.error('[assessment] email failed but lead saved in Brevo:', emailResult.error);
    }
    if (emailResult.success || brevoLead.success) {
      void sendFormSms({
        phone: assessmentData.phone,
        sms_consent: Boolean(sms_consent),
        type: 'assessment',
        name: assessmentData.parentName,
      });

      const at = assessmentData.email.indexOf('@');
      const emailDomain = at > 0 ? assessmentData.email.slice(at + 1) : 'unknown';
      console.log('[assessment] submission ok', {
        emailDomain,
        grade: assessmentData.grade,
        emailIds: emailResult.emailIds,
        userConfirmationSent: process.env.ENABLE_USER_CONFIRMATION_EMAIL === 'true',
      });

      await logVisitorEvent(request, {
        event_name: 'assessment_form_submit',
        page_path: landingPagePath(assessmentData.landingUrl),
        selected_assessment_type: assessmentData.assessmentType,
        referrer: request.headers.get('referer') ?? '',
        utm_source: assessmentData.utm_source,
        utm_medium: assessmentData.utm_medium,
        utm_campaign: assessmentData.utm_campaign,
        visitor_id: assessmentData.visitor_id,
        session_id: assessmentData.session_id,
        metadata: {
          grade: assessmentData.grade,
          subject_count: assessmentData.subjects.length,
          source: 'assessment_api_success',
        },
      });

      const { firstname, lastname } = splitFullName(assessmentData.parentName);
      const messageBlock = [
        `Student: ${assessmentData.studentName}`,
        `Grade: ${assessmentData.grade}`,
        `Assessment type: ${assessmentData.assessmentType}`,
        `Mode: ${assessmentData.mode}`,
        `Schedule: ${assessmentData.schedule}`,
        assessmentData.hearAboutUs ? `Heard about us: ${assessmentData.hearAboutUs}` : '',
        assessmentData.partnerName ? `Partner: ${assessmentData.partnerName}` : '',
        assessmentData.partnerCode ? `Partner code: ${assessmentData.partnerCode}` : '',
        assessmentData.partnerBenefit ? `Partner benefit: ${assessmentData.partnerBenefit}` : '',
        assessmentData.utm_source ? `UTM source: ${assessmentData.utm_source}` : '',
        assessmentData.utm_medium ? `UTM medium: ${assessmentData.utm_medium}` : '',
        assessmentData.utm_campaign ? `UTM campaign: ${assessmentData.utm_campaign}` : '',
        assessmentData.notes ? `Notes: ${assessmentData.notes}` : '',
        assessmentData.subjects?.length
          ? `Subjects: ${assessmentData.subjects.join(', ')}`
          : '',
        'Source: book-assessment-form',
      ]
        .filter(Boolean)
        .join('\n');

      await syncHubSpotLeadIfConfigured(
        [
          { name: 'firstname', value: firstname },
          { name: 'lastname', value: lastname },
          { name: 'email', value: assessmentData.email },
          { name: 'phone', value: assessmentData.phone },
          { name: 'message', value: messageBlock },
        ],
        {
          pageUri: request.headers.get('referer') ?? '',
          pageName: 'Book assessment form',
        },
        'assessment',
      );

      const payload: Record<string, unknown> = {
        success: true,
        message:
          'Assessment request received. We will contact you within 24 hours to confirm a time.',
        emailIds: emailResult.success ? emailResult.emailIds : undefined,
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
    console.error('[assessment] POST failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Server error',
        message: 'We could not send your assessment request. Please try again or contact us directly.'
      },
      { status: 500 }
    );
  }
}

interface AssessmentPayload {
  /** Set when the Brevo lead save failed: shown at the top of the team email. */
  crmWarning?: string;
  parentName: string;
  email: string;
  countryCode: string;
  phone: string;
  studentName: string;
  grade: string;
  subjects: string[];
  assessmentType: string;
  mode: string;
  schedule: string;
  hearAboutUs: string;
  notes: string;
  partnerName: string;
  partnerCode: string;
  partnerBenefit: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  landingUrl: string;
  visitor_id: string;
  session_id: string;
  timestamp: string;
}

async function deliverAssessmentEmail(options: {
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

async function sendAssessmentEmails(assessmentData: AssessmentPayload) {
  try {
    const businessEmailResult = await sendBusinessAssessmentEmail(assessmentData);

    /** Auto-reply to user-provided email is off by default (email-as-a-service abuse). */
    const sendUser = process.env.ENABLE_USER_CONFIRMATION_EMAIL === 'true';
    const userEmailResult = sendUser
      ? await sendUserAssessmentConfirmationEmail(assessmentData)
      : { success: true as const, emailId: undefined as string | undefined };

    if (businessEmailResult.success && userEmailResult.success) {
      return {
        success: true,
        emailIds: {
          business: businessEmailResult.emailId,
          user: userEmailResult.emailId,
        },
        message: 'Both emails sent successfully',
      };
    }
    return {
      success: false,
      error: `Business email: ${businessEmailResult.success ? 'sent' : 'failed'}, User email: ${userEmailResult.success ? 'sent' : 'failed'}`,
    };
  } catch (error) {
    console.error('[assessment] email send error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send emails',
    };
  }
}

async function sendBusinessAssessmentEmail(
  assessmentData: AssessmentPayload
): Promise<{ success: boolean; emailId?: string; error?: string }> {
  const subject = `New Assessment Request from ${assessmentData.parentName.replace(/\s+/g, ' ').slice(0, 200)}`;
  const result = await deliverAssessmentEmail({
    to: CONTACT_INFO.businessEmail,
    subject,
    html: generateBusinessAssessmentEmailHTML(assessmentData),
    text: generateBusinessAssessmentEmailText(assessmentData),
  });
  if (result.success) {
    console.log('[assessment] business email sent', { messageId: result.messageId });
    return { success: true, emailId: result.messageId };
  }
  console.error('[assessment] business email failed:', result.error);
  return { success: false, error: result.error };
}

async function sendUserAssessmentConfirmationEmail(
  assessmentData: AssessmentPayload
): Promise<{ success: boolean; emailId?: string; error?: string }> {
  const result = await deliverAssessmentEmail({
    to: assessmentData.email,
    subject: 'Thank you for requesting an assessment with GrowWise!',
    html: generateUserAssessmentConfirmationEmailHTML(assessmentData),
    text: generateUserAssessmentConfirmationEmailText(assessmentData),
  });
  if (result.success) {
    console.log('[assessment] user confirmation sent', { messageId: result.messageId });
    return { success: true, emailId: result.messageId };
  }
  console.error('[assessment] user confirmation failed:', result.error);
  return { success: false, error: result.error };
}

function generateBusinessAssessmentEmailHTML(data: AssessmentPayload) {
  const hearLine = data.hearAboutUs
    ? escapeHtml(data.hearAboutUs)
    : '—';
  const notesBlock = data.notes
    ? `<p><strong>Notes:</strong> ${escapeHtml(data.notes)}</p>`
    : '';
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1F396D;">New Assessment Request</h2>
      ${data.crmWarning ? `<p style="background:#fdecea;color:#8a1c1c;padding:12px;border-radius:6px;"><strong>${escapeHtml(data.crmWarning)}</strong></p>` : ''}
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #F16112; margin-top: 0;">Parent/Guardian Information</h3>
        <p><strong>Name:</strong> ${escapeHtml(data.parentName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(data.countryCode)} ${escapeHtml(data.phone)}</p>
        <p><strong>Submitted:</strong> ${escapeHtml(new Date(data.timestamp).toLocaleString())}</p>
      </div>

      <div style="background-color: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #F16112; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">Student Information</h3>
        <p><strong>Student Name:</strong> ${escapeHtml(data.studentName)}</p>
        <p><strong>Grade:</strong> ${escapeHtml(data.grade)}</p>
      </div>

      <div style="background-color: #e8f4f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">Assessment Details</h3>
        <p><strong>Assessment Type:</strong> ${escapeHtml(data.assessmentType)}</p>
        <p><strong>Mode:</strong> ${escapeHtml(data.mode)}</p>
        <p><strong>Preferred Schedule:</strong> ${escapeHtml(data.schedule)}</p>
        <p><strong>How they heard about us:</strong> ${hearLine}</p>
        ${notesBlock}
      </div>

      <div style="margin-top: 30px; padding: 20px; background-color: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
        <h3 style="color: #1F396D; margin-top: 0;">Next Steps</h3>
        <ul>
          <li>Free assessment: the parent was shown the Cal.com calendar. If no booking shows in Cal.com, contact them within 24 hours</li>
          <li>$49 Full Diagnostic: contact the parent within 24 hours to set a time and payment</li>
          <li>Send assessment preparation materials</li>
          <li>Add to calendar and student management system</li>
          <li>Send reminder email 24 hours before assessment</li>
        </ul>
      </div>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px;">
        This email was generated from the GrowWise assessment request form.
      </p>
    </div>
  `;
}

function generateBusinessAssessmentEmailText(data: AssessmentPayload) {
  return `
New Assessment Request
${data.crmWarning ? `\n!! ${data.crmWarning}\n` : ''}
Parent/Guardian Information:
Name: ${data.parentName}
Email: ${data.email}
Phone: ${data.countryCode} ${data.phone}
Submitted: ${new Date(data.timestamp).toLocaleString()}

Student Information:
Student Name: ${data.studentName}
Grade: ${data.grade}

Assessment Details:
Assessment Type: ${data.assessmentType}
Mode: ${data.mode}
Preferred Schedule: ${data.schedule}
How they heard about us: ${data.hearAboutUs || '—'}
${data.notes ? `Notes: ${data.notes}` : ''}

Next Steps:
- Free assessment: the parent was shown the Cal.com calendar. If no booking shows in Cal.com, contact them within 24 hours
- $49 Full Diagnostic: contact the parent within 24 hours to set a time and payment
- Send assessment preparation materials
- Add to calendar and student management system
- Send reminder email 24 hours before assessment
  `;
}

function generateUserAssessmentConfirmationEmailHTML(data: AssessmentPayload) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #1F396D; margin: 0;">Thanks for Your Request!</h1>
        <p style="color: #F16112; font-size: 18px; margin: 10px 0;">Your assessment request has been received</p>
      </div>
      
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">Request Details</h3>
        <p><strong>Student Name:</strong> ${escapeHtml(data.studentName)}</p>
        <p><strong>Grade:</strong> ${escapeHtml(data.grade)}</p>
        <p><strong>Assessment Type:</strong> ${escapeHtml(data.assessmentType)}</p>
        <p><strong>Mode:</strong> ${escapeHtml(data.mode)}</p>
        <p><strong>Preferred Schedule:</strong> ${escapeHtml(data.schedule)}</p>
        ${data.hearAboutUs ? `<p><strong>How you heard about us:</strong> ${escapeHtml(data.hearAboutUs)}</p>` : ''}
      </div>

      <div style="background-color: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #F16112; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">What Happens Next?</h3>
        <ul>
          <li>Our team will contact you within 24 hours to confirm your assessment appointment</li>
          <li>We'll send you assessment preparation materials</li>
          <li>You'll receive a calendar invitation with the confirmed date and time</li>
          <li>We'll send a reminder email 24 hours before your assessment</li>
          <li>After the assessment, we'll provide detailed feedback and recommendations</li>
        </ul>
      </div>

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

function generateUserAssessmentConfirmationEmailText(data: AssessmentPayload) {
  return `
Thanks for Your Request!

Your assessment request has been received.

Request Details:
Student Name: ${data.studentName}
Grade: ${data.grade}
Assessment Type: ${data.assessmentType}
Mode: ${data.mode}
Preferred Schedule: ${data.schedule}
${data.hearAboutUs ? `How you heard about us: ${data.hearAboutUs}` : ''}

What Happens Next?
- Our team will contact you within 24 hours to confirm your assessment appointment
- We'll send you assessment preparation materials
- You'll receive a calendar invitation with the confirmed date and time
- We'll send a reminder email 24 hours before your assessment
- After the assessment, we'll provide detailed feedback and recommendations

Visit our website: https://growwiseschool.org

If you have any questions, please contact us at ${CONTACT_INFO.email}
  `;
}
