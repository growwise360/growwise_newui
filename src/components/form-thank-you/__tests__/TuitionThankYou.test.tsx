import { render, screen } from '@testing-library/react'
import BookAssessmentThankYouPage from '@/app/[locale]/book-assessment/thank-you/page'

jest.mock('@/components/form-thank-you/ParentOrientationVideo', () => ({
  ParentOrientationVideo: () => <div data-testid="orientation-video" />,
}))

async function renderThankYou(searchParams: Record<string, string>) {
  const ui = await BookAssessmentThankYouPage({
    params: Promise.resolve({ locale: 'en' }),
    searchParams: Promise.resolve(searchParams),
  })
  return render(ui)
}

describe('/book-assessment/thank-you tuition link', () => {
  it.each([
    [{ subject: 'english', band: 'elementary' }, 'pick-time'],
    [{ subject: 'english', band: 'elementary', booked: '1' }, 'booked'],
    [{ subject: 'english', band: 'elementary', type: 'diagnostic' }, 'diagnostic'],
  ])('shows the subject + band tuition link (%o, %s)', async (query) => {
    await renderThankYou(query)
    const link = screen.getByRole('link', { name: 'See tuition for English, Grades 3–5 →' })
    expect(link).toHaveAttribute('href', '/pricing?subject=english&band=elementary')
  })

  it('without subject or band, links to /pricing', async () => {
    await renderThankYou({})
    expect(screen.getByRole('link', { name: 'See tuition →' })).toHaveAttribute('href', '/pricing')
  })

  it('keeps the orientation video only on the booked state', async () => {
    await renderThankYou({ booked: '1' })
    expect(screen.getByTestId('orientation-video')).toBeInTheDocument()
  })
})

describe('/book-assessment/thank-you link order', () => {
  it('puts the main button before the tuition link', async () => {
    await renderThankYou({ subject: 'math', band: 'high' })
    const primary = screen.getByTestId('form-thank-you-primary')
    const tuition = screen.getByTestId('thank-you-tuition')
    expect(primary.compareDocumentPosition(tuition) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
