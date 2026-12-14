import { render, screen } from '@testing-library/react';
import { CommercialValueProofSlot } from '../CommercialValueProofSlot';

const mockUsePathname = jest.fn();

jest.mock('next/navigation', () => ({
  usePathname: () => mockUsePathname(),
}));

describe('CommercialValueProofSlot', () => {
  it('renders centralized proof on selected commercial routes', () => {
    mockUsePathname.mockReturnValue('/en/academic/math');
    render(<CommercialValueProofSlot />);

    expect(screen.getByTestId('commercial-value-proof')).toHaveTextContent(
      'Diagnostic-led placement · Parent-visible next steps',
    );
    expect(screen.getByText('No pressure to enroll')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find the Math Gap' })).toHaveAttribute(
      'href',
      '/book-assessment',
    );
  });

  it('uses the audited route-specific outcome, timing, and action', () => {
    mockUsePathname.mockReturnValue('/camps/summer-reading-writing-dublin-ca');
    render(<CommercialValueProofSlot />);

    expect(
      screen.getByText('Build stronger comprehension and organized writing before school resumes.'),
    ).toBeInTheDocument();
    expect(screen.getByText('See schedule, fit, and pricing now')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View Reading and Writing' })).toHaveAttribute(
      'href',
      '/camps/academic-summer-programs-dublin-ca?filter=academic-sprints',
    );
  });

  it('teases summer camps on the homepage and links to the summer camp page without inventing an offer', () => {
    mockUsePathname.mockReturnValue('/');
    render(<CommercialValueProofSlot />);

    const slot = screen.getByTestId('commercial-value-proof');
    expect(slot).toHaveTextContent('Summer camp early-bird waitlist: be first to hear Summer 2027 dates.');
    expect(slot).toHaveTextContent('Math, robotics, coding & AI camps · Dublin, CA');
    expect(slot).toHaveTextContent('No commitment to enroll');
    // No discount, deadline, or code until the owner confirms the 2027 early-bird offer.
    expect(slot.textContent).not.toMatch(/%|\$|GWSUMMER|April|deadline|off\b/i);
    expect(screen.getByRole('link', { name: 'See Summer Camps' })).toHaveAttribute('href', '/camps/summer');
    expect(screen.queryByRole('link', { name: /join waitlist/i })).toBeNull();
  });

  it('does not render on excluded student article routes', () => {
    mockUsePathname.mockReturnValue('/en/resources/student-articles/books-beyond-personality');
    const { container } = render(<CommercialValueProofSlot />);
    expect(container).toBeEmptyDOMElement();
  });
});
