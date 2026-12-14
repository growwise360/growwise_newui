/**
 * Brevo (Sendinblue) REST API v3 — transactional email + contacts/lists.
 * Env: BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME (optional),
 * BREVO_LIST_LOTTERY (numeric list id — summer camp guide leads + Meta Lead Ads upsert; legacy env name).
 * BREVO_LIST_MATH_FINALS (numeric list id — high school math finals practice form; triggers automations).
 * BREVO_LIST_BULLETIN (numeric list id — GrowWise Bulletin newsletter signup at /bulletin).
 * BREVO_LIST_ASSESSMENT (numeric list id — /book-assessment leads, "Assessment Bookings" #8).
 * BREVO_LIST_SUMMER_WAITLIST (numeric list id — /camps/summer early-bird waitlist, "Summer 2027 Waitlist" #38).
 */

import type { EmailAttachment, SendEmailResult } from '@/lib/email';
import type { NormalizedMetaLead } from '@/lib/meta-lead';

const BREVO_API_BASE = 'https://api.brevo.com/v3';

/**
 * Brevo list IDs that must never receive automated `listIds` on POST /contacts.
 * Transactional email (`/smtp/email`) is unaffected.
 */
export const BREVO_LIST_IDS_EXCLUDED_FROM_AUTOMATION = new Set([11]);

function filterAutomationListIds(ids: number[]): number[] | undefined {
  const out = ids.filter((id) => !BREVO_LIST_IDS_EXCLUDED_FROM_AUTOMATION.has(id));
  return out.length > 0 ? out : undefined;
}

/**
 * Every non-summer website lead also lands on this list (owner, 2026-12-13: "all leads into list 8").
 * Summer leads stay on the summer lists (waitlist, camp guide). The env name is historical.
 */
export const ALL_LEADS_LIST_ENV = 'BREVO_LIST_ASSESSMENT';

function allLeadsListId(): number | null {
  const id = Number.parseInt(process.env[ALL_LEADS_LIST_ENV]?.trim() ?? '', 10);
  return Number.isFinite(id) ? id : null;
}

/** `ids` plus the all-leads list, without duplicates. */
function withAllLeadsList(ids: number[]): number[] {
  const all = allLeadsListId();
  return all === null || ids.includes(all) ? ids : [...ids, all];
}

/** Fetch with timeout — works on Node 16+; avoids AbortSignal.timeout (Node 17.3+ only). */
async function fetchWithTimeout(
  url: string,
  init: Omit<RequestInit, 'signal'>,
  timeoutMs = 25_000
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function getBrevoApiKey(): string | null {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  return apiKey || null;
}

function getBrevoSender(): { apiKey: string; email: string; name: string } | null {
  const apiKey = getBrevoApiKey();
  const email = process.env.BREVO_SENDER_EMAIL?.trim();
  const name = process.env.BREVO_SENDER_NAME?.trim() || 'GrowWise';
  if (!apiKey || !email) return null;
  return { apiKey, email, name };
}

export function isBrevoTransactionalReady(): boolean {
  return getBrevoSender() !== null;
}

export interface BrevoTransactionalEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: { email: string; name?: string };
  /** Brevo expects base64 `content` per attachment (see POST /v3/smtp/email). */
  attachments?: EmailAttachment[];
}

/** POST /v3/smtp/email — same logical inputs as Nodemailer send (html/text), mapped to Brevo field names. */
export async function sendBrevoTransactionalEmail(
  options: BrevoTransactionalEmailOptions
): Promise<SendEmailResult> {
  const sender = getBrevoSender();
  if (!sender) {
    console.warn('[brevo] BREVO_API_KEY or BREVO_SENDER_EMAIL not set; skipping transactional send.');
    return { success: false, error: 'Brevo not configured' };
  }

  const toList = Array.isArray(options.to) ? options.to : [options.to];
  const to = toList.map((e) => ({ email: e.trim() })).filter((x) => x.email.length > 0);
  if (to.length === 0) {
    return { success: false, error: 'No recipients' };
  }

  try {
    const res = await fetchWithTimeout(`${BREVO_API_BASE}/smtp/email`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': sender.apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: sender.name, email: sender.email },
        to,
        subject: options.subject,
        htmlContent: options.html,
        textContent: options.text,
        ...(options.replyTo ? { replyTo: options.replyTo } : {}),
        ...(options.attachments?.length
          ? {
              attachment: options.attachments.map((a) => ({
                name: a.filename,
                content: a.content.toString('base64'),
              })),
            }
          : {}),
      }),
    });

    const raw = await res.text();
    let parsed: { messageId?: string; message?: string } = {};
    try {
      parsed = raw ? (JSON.parse(raw) as typeof parsed) : {};
    } catch {
      /* non-JSON error body */
    }

    if (!res.ok) {
      const errMsg = parsed.message || raw || `HTTP ${res.status}`;
      console.error('[brevo] Transactional send failed:', errMsg);
      return { success: false, error: errMsg };
    }

    return { success: true, messageId: parsed.messageId };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Send failed';
    console.error('[brevo] Transactional send error:', error);
    return { success: false, error };
  }
}

/** POST /v3/contacts — add/update contact and attach to the summer camp guide / nurture list. */
export async function addSummerCampSummercampContactToBrevoList(email: string): Promise<SendEmailResult> {
  const sender = getBrevoSender();
  const listIdRaw = process.env.BREVO_LIST_LOTTERY?.trim();

  if (!sender) {
    return { success: false, error: 'Brevo not configured' };
  }
  if (!listIdRaw) {
    console.warn('[brevo] BREVO_LIST_LOTTERY not set; skipping list add.');
    return { success: false, error: 'BREVO_LIST_LOTTERY not set' };
  }

  const listId = Number.parseInt(listIdRaw, 10);
  if (!Number.isFinite(listId)) {
    console.warn('[brevo] BREVO_LIST_LOTTERY must be a numeric list id.');
    return { success: false, error: 'Invalid BREVO_LIST_LOTTERY' };
  }

  const listIds = filterAutomationListIds([listId]);
  if (!listIds) {
    console.warn(
      '[brevo] BREVO_LIST_LOTTERY is excluded from automation; upserting contact without list attachment.',
      { listId }
    );
  }

  try {
    const res = await fetchWithTimeout(`${BREVO_API_BASE}/contacts`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': sender.apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email: email.toLowerCase(),
        ...(listIds ? { listIds } : {}),
        updateEnabled: true,
      }),
    });

    const raw = await res.text();
    let parsed: { message?: string } = {};
    try {
      parsed = raw ? (JSON.parse(raw) as typeof parsed) : {};
    } catch {
      /* ignore */
    }

    if (!res.ok) {
      const errMsg = parsed.message || raw || `HTTP ${res.status}`;
      console.warn('[brevo] Summer camp summercamp list contact failed:', errMsg);
      return { success: false, error: errMsg };
    }

    return { success: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'List add failed';
    console.warn('[brevo] Summer camp summercamp list contact error:', error);
    return { success: false, error };
  }
}

/** Same list + upsert behavior as {@link addSummerCampSummercampContactToBrevoList} (`BREVO_LIST_LOTTERY`). */
export async function addSummerCampLotteryContactToBrevoList(
  email: string,
): Promise<SendEmailResult> {
  return addSummerCampSummercampContactToBrevoList(email);
}

/** POST /v3/contacts — upsert newsletter subscriber and attach to `BREVO_LIST_BULLETIN`. */
export async function addBulletinContactToBrevoList(email: string): Promise<SendEmailResult> {
  const apiKey = getBrevoApiKey();
  if (!apiKey) {
    return { success: false, error: 'Brevo not configured' };
  }

  const listIdRaw = process.env.BREVO_LIST_BULLETIN?.trim();
  if (!listIdRaw) {
    console.warn('[brevo] BREVO_LIST_BULLETIN not set; skipping bulletin list add.');
    return { success: false, error: 'BREVO_LIST_BULLETIN not set' };
  }

  const listId = Number.parseInt(listIdRaw, 10);
  if (!Number.isFinite(listId)) {
    console.warn('[brevo] BREVO_LIST_BULLETIN must be a numeric list id.');
    return { success: false, error: 'Invalid BREVO_LIST_BULLETIN' };
  }

  const listIds = filterAutomationListIds(withAllLeadsList([listId]));
  if (!listIds) {
    console.warn(
      '[brevo] BREVO_LIST_BULLETIN is excluded from automation; upserting contact without list attachment.',
      { listId },
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { success: false, error: 'No email' };
  }

  try {
    const res = await fetchWithTimeout(`${BREVO_API_BASE}/contacts`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email: normalizedEmail,
        attributes: { SOURCE: 'growwise_bulletin' },
        ...(listIds ? { listIds } : {}),
        updateEnabled: true,
      }),
    });

    const raw = await res.text();
    let parsed: { message?: string } = {};
    try {
      parsed = raw ? (JSON.parse(raw) as typeof parsed) : {};
    } catch {
      /* ignore */
    }

    if (!res.ok) {
      const errMsg = parsed.message || raw || `HTTP ${res.status}`;
      console.warn('[brevo] Bulletin list contact failed:', errMsg);
      return { success: false, error: errMsg };
    }

    return { success: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Bulletin list add failed';
    console.warn('[brevo] Bulletin list contact error:', error);
    return { success: false, error };
  }
}

/** Math finals practice form — fields synced to Brevo for list-based automations. */
export interface MathFinalsLeadBrevoInput {
  email: string
  interestKey: string
  interestLabel: string
  parentName: string
  studentName: string
  grade: string
  school: string
  subject: string
  phone: string
  notes: string
  q4AgendaUploaded: boolean
  submittedAtIso: string
}

/**
 * POST /v3/contacts — upsert lead and attach to `BREVO_LIST_MATH_FINALS` for Brevo automations.
 * In Brevo: create Text attributes to match the keys in `attributes` (SOURCE, MATH_INTEREST, …) or map in workflows.
 */
export async function upsertMathFinalsLeadInBrevo(lead: MathFinalsLeadBrevoInput): Promise<SendEmailResult> {
  const apiKey = getBrevoApiKey()
  if (!apiKey) {
    console.warn('[brevo] BREVO_API_KEY not set; skipping math finals lead upsert.')
    return { success: false, error: 'Brevo not configured' }
  }

  // Own list is optional; the lead always goes on the all-leads list (#8).
  const listIdRaw = process.env.BREVO_LIST_MATH_FINALS?.trim()
  const listId = listIdRaw ? Number.parseInt(listIdRaw, 10) : Number.NaN
  if (listIdRaw && !Number.isFinite(listId)) {
    console.warn('[brevo] BREVO_LIST_MATH_FINALS must be a numeric list id.')
  }

  const listIds = filterAutomationListIds(withAllLeadsList(Number.isFinite(listId) ? [listId] : []))
  if (!listIds) {
    console.warn('[brevo] no list for math finals lead (set BREVO_LIST_ASSESSMENT); upserting contact without listIds.')
  }

  const email = lead.email.trim().toLowerCase()
  if (!email) {
    return { success: false, error: 'No email' }
  }

  const attributes: Record<string, string> = {
    SOURCE: 'math_finals_practice',
    MATH_INTEREST: lead.interestLabel,
    MATH_INTEREST_KEY: lead.interestKey,
    GRADE: lead.grade,
    PHONE: lead.phone,
    PARENT_NAME: lead.parentName,
    STUDENT_NAME: lead.studentName,
    SCHOOL: lead.school,
    MATH_COURSE: lead.subject,
    Q4_AGENDA_UPLOADED: lead.q4AgendaUploaded ? 'yes' : 'no',
    SUBMITTED_AT: lead.submittedAtIso,
  }
  const notesTrim = lead.notes.trim()
  if (notesTrim) {
    attributes.FORM_NOTES = notesTrim.slice(0, 5000)
  }

  try {
    const res = await fetchWithTimeout(`${BREVO_API_BASE}/contacts`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email,
        attributes,
        ...(listIds ? { listIds } : {}),
        updateEnabled: true,
      }),
    })

    const raw = await res.text()
    let parsed: { message?: string } = {}
    try {
      parsed = raw ? (JSON.parse(raw) as typeof parsed) : {}
    } catch {
      /* ignore */
    }

    if (!res.ok) {
      const errMsg = parsed.message || raw || `HTTP ${res.status}`
      console.warn('[brevo] Math finals contact upsert failed:', errMsg)
      return { success: false, error: errMsg }
    }

    return { success: true }
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Math finals Brevo upsert failed'
    console.warn('[brevo] Math finals contact upsert error:', error)
    return { success: false, error }
  }
}

/** Meta Lead form `field_data.name` from Graph — keys must match exactly. */
const META_FIELD_CAMP_INTEREST = 'which_camp_interests_your_child_most?';
const META_FIELD_GRADE_FALL_2026 = 'what_grade_is_your_child_entering_in_fall_2026?';

function metaRawFieldValue(raw: Record<string, string>, exactKey: string): string | undefined {
  const v = raw[exactKey];
  if (typeof v !== 'string') return undefined;
  const t = v.trim();
  return t.length > 0 ? t : undefined;
}

/**
 * POST /v3/contacts — upsert Meta Lead Ads contact with CRM attributes (requires email).
 * In Brevo: create Text attributes (CAMP_INTEREST, GRADE, FIRSTNAME, PHONE, SOURCE, etc.) as needed.
 */
export async function upsertMetaLeadContactInBrevo(lead: NormalizedMetaLead): Promise<SendEmailResult> {
  const apiKey = getBrevoApiKey();
  if (!apiKey) {
    console.warn('[brevo] BREVO_API_KEY not set; skipping Meta lead upsert.');
    return { success: false, error: 'Brevo not configured' };
  }

  const email = lead.email?.trim().toLowerCase();
  if (!email) {
    console.warn('[brevo] Meta lead upsert skipped: no email on normalized lead.');
    return { success: false, error: 'No email' };
  }

  const listIdRaw = process.env.BREVO_LIST_LOTTERY?.trim();
  let listIds: number[] | undefined;
  if (listIdRaw) {
    const n = Number.parseInt(listIdRaw, 10);
    if (Number.isFinite(n)) {
      listIds = filterAutomationListIds([n]);
      if (!listIds) {
        console.warn(
          '[brevo] BREVO_LIST_LOTTERY is excluded from automation; Meta upsert without listIds.',
          { listId: n }
        );
      }
    } else {
      console.warn('[brevo] BREVO_LIST_LOTTERY must be numeric; omitting listIds for Meta upsert.');
    }
  }

  const attributes: Record<string, string> = {
    SOURCE: lead.source,
    SOURCE_DETAIL: lead.sourceDetail,
  };
  if (lead.firstName) attributes.FIRSTNAME = lead.firstName;
  if (lead.lastName) attributes.LASTNAME = lead.lastName;
  if (lead.phone) attributes.PHONE = lead.phone;
  if (lead.formId) attributes.FORM_ID = lead.formId;
  if (lead.pageId) attributes.PAGE_ID = lead.pageId;
  if (lead.adId) attributes.AD_ID = lead.adId;
  if (lead.adgroupId) attributes.ADGROUP_ID = lead.adgroupId;
  if (lead.submittedAt) attributes.SUBMITTED_AT = lead.submittedAt;

  const campInterest = metaRawFieldValue(lead.rawFieldData, META_FIELD_CAMP_INTEREST);
  if (campInterest) attributes.CAMP_INTEREST = campInterest;
  const grade = metaRawFieldValue(lead.rawFieldData, META_FIELD_GRADE_FALL_2026);
  if (grade) attributes.GRADE = grade;

  try {
    const res = await fetchWithTimeout(`${BREVO_API_BASE}/contacts`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email,
        attributes,
        ...(listIds ? { listIds } : {}),
        updateEnabled: true,
      }),
    });

    const raw = await res.text();
    let parsed: { message?: string } = {};
    try {
      parsed = raw ? (JSON.parse(raw) as typeof parsed) : {};
    } catch {
      /* ignore */
    }

    if (!res.ok) {
      const errMsg = parsed.message || raw || `HTTP ${res.status}`;
      console.warn('[brevo] Meta lead contact upsert failed:', errMsg);
      return { success: false, error: errMsg };
    }

    return { success: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Meta lead upsert failed';
    console.warn('[brevo] Meta lead contact upsert error:', error);
    return { success: false, error };
  }
}

export interface AssessmentLeadBrevoInput {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  grade: string;
  subjectInterest: string;
  assessmentType: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  submittedAtIso: string;
}

export interface AssessmentLeadBrevoResult {
  success: boolean;
  /** True when BREVO_API_KEY or the list env var is not set: nothing was attempted. */
  skipped?: boolean;
  error?: string;
}

/**
 * POST /v3/contacts — save a /book-assessment lead on BREVO_LIST_ASSESSMENT (GGW-55).
 * Brevo is the CRM for assessment leads; this runs before any email so a mail
 * problem cannot lose the lead.
 *
 * Contact attributes to create in Brevo (Text): GRADE, SUBJECT_INTEREST, ASSESSMENT_TYPE,
 * SOURCE, BOOKED, UTM_SOURCE, UTM_MEDIUM, UTM_CAMPAIGN, SUBMITTED_AT (PHONE, FIRSTNAME and
 * LASTNAME usually exist). If Brevo rejects the attributes, the contact is saved again with
 * name only, so the parent still lands on the list.
 */
export async function upsertAssessmentLeadInBrevo(
  lead: AssessmentLeadBrevoInput,
): Promise<AssessmentLeadBrevoResult> {
  const nameOnly: Record<string, string> = {};
  if (lead.firstName) nameOnly.FIRSTNAME = lead.firstName;
  if (lead.lastName) nameOnly.LASTNAME = lead.lastName;

  const attributes: Record<string, string> = {
    ...nameOnly,
    SOURCE: 'book_assessment',
    BOOKED: 'no',
    SUBMITTED_AT: lead.submittedAtIso,
  };
  addNonEmptyAttributes(attributes, [
    ['PHONE', lead.phone],
    ['GRADE', lead.grade],
    ['SUBJECT_INTEREST', lead.subjectInterest],
    ['ASSESSMENT_TYPE', lead.assessmentType],
    ['UTM_SOURCE', lead.utmSource],
    ['UTM_MEDIUM', lead.utmMedium],
    ['UTM_CAMPAIGN', lead.utmCampaign],
  ]);

  return upsertLeadOnBrevoList({
    listEnvVar: 'BREVO_LIST_ASSESSMENT',
    label: 'Assessment lead',
    email: lead.email,
    nameOnly,
    attributes,
  });
}

export interface SummerWaitlistLeadBrevoInput {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  grade: string;
  campInterest: string;
  submittedAtIso: string;
}

/**
 * POST /v3/contacts — save a /camps/summer early-bird waitlist parent on
 * BREVO_LIST_SUMMER_WAITLIST ("Summer 2027 Waitlist"). Runs before any email.
 * Uses the same Text attributes as assessment leads (GRADE, SUBJECT_INTEREST, SOURCE, ...).
 */
export async function upsertSummerWaitlistLeadInBrevo(
  lead: SummerWaitlistLeadBrevoInput,
): Promise<AssessmentLeadBrevoResult> {
  const nameOnly: Record<string, string> = {};
  if (lead.firstName) nameOnly.FIRSTNAME = lead.firstName;
  if (lead.lastName) nameOnly.LASTNAME = lead.lastName;

  const attributes: Record<string, string> = {
    ...nameOnly,
    SOURCE: 'summer_2027_waitlist',
    SUBMITTED_AT: lead.submittedAtIso,
  };
  addNonEmptyAttributes(attributes, [
    ['PHONE', lead.phone],
    ['GRADE', lead.grade],
    ['SUBJECT_INTEREST', lead.campInterest],
  ]);

  return upsertLeadOnBrevoList({
    listEnvVar: 'BREVO_LIST_SUMMER_WAITLIST',
    label: 'Summer waitlist lead',
    email: lead.email,
    nameOnly,
    attributes,
  });
}

export interface WebsiteLeadBrevoInput {
  /** Stored in the Brevo SOURCE attribute, e.g. "enroll", "self_check", "chatbot-contact". */
  source: string;
  email: string;
  fullName?: string;
  phone?: string;
  grade?: string;
  subjectInterest?: string;
}

/** Summer sources (waitlist, summer camp and summer program forms) go to the summer list. */
export function isSummerLeadSource(source: string): boolean {
  return /summer/i.test(source);
}

function websiteLeadAttributes(lead: WebsiteLeadBrevoInput): {
  nameOnly: Record<string, string>;
  attributes: Record<string, string>;
} {
  const [firstName = '', ...rest] = (lead.fullName ?? '').trim().split(/\s+/);
  const nameOnly: Record<string, string> = {};
  addNonEmptyAttributes(nameOnly, [
    ['FIRSTNAME', firstName],
    ['LASTNAME', rest.join(' ')],
  ]);
  const attributes: Record<string, string> = {
    ...nameOnly,
    SOURCE: lead.source.slice(0, 100),
    SUBMITTED_AT: new Date().toISOString(),
  };
  addNonEmptyAttributes(attributes, [
    ['PHONE', lead.phone ?? ''],
    ['GRADE', lead.grade ?? ''],
    ['SUBJECT_INTEREST', lead.subjectInterest ?? ''],
  ]);
  return { nameOnly, attributes };
}

/**
 * Saves a website lead with SOURCE: summer sources on the summer list (#38,
 * BREVO_LIST_SUMMER_WAITLIST), every other lead on the all-leads list (#8, BREVO_LIST_ASSESSMENT).
 * Uses only attributes that exist in Brevo. Never throws.
 */
export async function upsertWebsiteLeadInBrevo(lead: WebsiteLeadBrevoInput): Promise<AssessmentLeadBrevoResult> {
  const { nameOnly, attributes } = websiteLeadAttributes(lead);
  return upsertLeadOnBrevoList({
    listEnvVar: isSummerLeadSource(lead.source) ? 'BREVO_LIST_SUMMER_WAITLIST' : ALL_LEADS_LIST_ENV,
    label: `${lead.source} lead`,
    email: lead.email,
    nameOnly,
    attributes,
  });
}

function addNonEmptyAttributes(target: Record<string, string>, pairs: Array<[string, string]>): void {
  for (const [key, value] of pairs) {
    const v = value.trim();
    if (v) target[key] = v;
  }
}

/**
 * Shared upsert: contact + attributes on the list named by `listEnvVar`.
 * Skips (skipped: true) when the API key or list env var is missing. On a 400 (most likely an
 * attribute not created in Brevo yet) it saves again with name only, so the lead still lands.
 */
async function upsertLeadOnBrevoList(input: {
  listEnvVar: string;
  label: string;
  email: string;
  nameOnly: Record<string, string>;
  attributes: Record<string, string>;
}): Promise<AssessmentLeadBrevoResult> {
  const { listEnvVar, label } = input;
  const apiKey = getBrevoApiKey();
  const listIdRaw = process.env[listEnvVar]?.trim();
  if (!apiKey || !listIdRaw) {
    console.warn(`[brevo] BREVO_API_KEY or ${listEnvVar} not set; skipping ${label} save.`);
    return { success: false, skipped: true, error: `Brevo list not configured (${listEnvVar})` };
  }
  const listId = Number.parseInt(listIdRaw, 10);
  if (!Number.isFinite(listId)) {
    console.warn(`[brevo] ${listEnvVar} must be a numeric list id.`);
    return { success: false, error: `Invalid ${listEnvVar}` };
  }
  const listIds = filterAutomationListIds([listId]);

  const email = input.email.trim().toLowerCase();
  if (!email) return { success: false, error: 'No email' };

  const post = async (attributes: Record<string, string>) => {
    const res = await fetchWithTimeout(
      `${BREVO_API_BASE}/contacts`,
      {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          email,
          attributes,
          ...(listIds ? { listIds } : {}),
          updateEnabled: true,
        }),
      },
      10_000,
    );
    const raw = await res.text();
    let message = '';
    try {
      message = raw ? ((JSON.parse(raw) as { message?: string }).message ?? '') : '';
    } catch {
      message = raw;
    }
    return { ok: res.ok, status: res.status, message: message || raw || `HTTP ${res.status}` };
  };

  try {
    const first = await post(input.attributes);
    if (first.ok) return { success: true };

    if (first.status === 400) {
      console.warn(`[brevo] ${label} save rejected, retrying with name only:`, first.message);
      const retry = await post(input.nameOnly);
      if (retry.ok) return { success: true, error: `Saved without details: ${first.message}` };
      console.warn(`[brevo] ${label} retry failed:`, retry.message);
      return { success: false, error: retry.message };
    }

    console.warn(`[brevo] ${label} save failed:`, first.message);
    return { success: false, error: first.message };
  } catch (err) {
    const error = err instanceof Error ? err.message : `${label} Brevo save failed`;
    console.warn(`[brevo] ${label} save error:`, error);
    return { success: false, error };
  }
}
