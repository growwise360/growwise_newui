import { render, screen } from '@testing-library/react';
import CalInlineBooking from '../CalInlineBooking';
import { CAL_EMBED_SCRIPT_SRC, FREE_ASSESSMENT_BOOKING_URL, FREE_ASSESSMENT_CAL_LINK } from '@/config/booking';

type CalArgs = unknown[];
type CalQueue = { q: CalArgs[] };
type CalWindow = Window & { Cal?: CalQueue & { ns: Record<string, CalQueue> } };

const NAMESPACE = 'gw-assessment';

function calls(action: string): CalArgs[] {
  const api = (window as CalWindow).Cal?.ns[NAMESPACE];
  return (api?.q ?? []).filter((args) => args[0] === action);
}

function renderBooking(onBooked = jest.fn()) {
  render(
    <CalInlineBooking
      parentName="Test Parent"
      email="parent@example.com"
      grade="Grade 5"
      subjectInterest="Math"
      onBooked={onBooked}
      bookLaterHref="/book-assessment/thank-you"
    />,
  );
  return onBooked;
}

describe('CalInlineBooking (GGW-57)', () => {
  afterEach(() => {
    delete (window as CalWindow).Cal;
    document.head.querySelectorAll(`script[src="${CAL_EMBED_SCRIPT_SRC}"]`).forEach((s) => s.remove());
  });

  it('loads the Cal.com embed script once and starts the inline calendar for the 40-minute event', () => {
    renderBooking();

    expect(document.head.querySelectorAll(`script[src="${CAL_EMBED_SCRIPT_SRC}"]`)).toHaveLength(1);
    const inline = calls('inline');
    expect(inline).toHaveLength(1);
    const options = inline[0][1] as { calLink: string; config: Record<string, string> };
    expect(options.calLink).toBe(FREE_ASSESSMENT_CAL_LINK);
  });

  it('prefills name and email in the embed config, and sends grade and subject as metadata', () => {
    renderBooking();

    const { config } = calls('inline')[0][1] as { config: Record<string, string> };
    expect(config.name).toBe('Test Parent');
    expect(config.email).toBe('parent@example.com');
    expect(config['metadata[grade]']).toBe('Grade 5');
    expect(config['metadata[subject]']).toBe('Math');
  });

  it('never puts the parent name or email in a link on the page', () => {
    renderBooking();

    const hrefs = Array.from(document.querySelectorAll('a')).map((a) => a.getAttribute('href') ?? '');
    expect(hrefs).toContain(FREE_ASSESSMENT_BOOKING_URL);
    expect(hrefs).toContain('/book-assessment/thank-you');
    for (const href of hrefs) {
      expect(href).not.toMatch(/parent%40example|parent@example|Test(%20|\+| )Parent|[?&](name|email)=/i);
    }
  });

  it('reports a booking once, even when Cal.com sends both booking events, and passes no payload on', () => {
    const onBooked = renderBooking();

    const handlers = calls('on').map((args) => args[1] as { action: string; callback: (e: unknown) => void });
    expect(handlers.map((h) => h.action).sort()).toEqual(['bookingSuccessful', 'bookingSuccessfulV2']);

    const payload = { detail: { data: { attendee: { email: 'parent@example.com' } } } };
    handlers.forEach((h) => h.callback(payload));
    handlers.forEach((h) => h.callback(payload));

    expect(onBooked).toHaveBeenCalledTimes(1);
    expect(onBooked).toHaveBeenCalledWith();
  });

  it('shows the pick-your-time heading and a book-later link', () => {
    renderBooking();

    expect(screen.getByRole('heading', { name: /one last step: pick your time/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /i.ll book later/i })).toHaveAttribute('href', '/book-assessment/thank-you');
  });
});
