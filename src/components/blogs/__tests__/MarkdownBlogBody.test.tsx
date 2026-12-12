import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, test } from '@jest/globals'
import { MarkdownBlogBody } from '../MarkdownBlogBody'

afterEach(cleanup)

describe('Editorial Markdown rendering', () => {
  test('keeps quoted link input inside the href rather than creating event attributes', () => {
    const { container } = render(<MarkdownBlogBody markdown={'[Source](https://example.com/" onmouseover="window.injected=1)'} />)
    expect(screen.getByRole('link', { name: 'Source' })).toBeTruthy()
    expect(container.querySelector('[onmouseover]')).toBeNull()
    expect(container.querySelector('script')).toBeNull()
  })

  test('renders comparison tables with keyboard access and column semantics', () => {
    render(<MarkdownBlogBody markdown={'| Skill | Example |\n| --- | --- |\n| Inference | Explain the evidence |'} />)
    expect(screen.getByRole('region', { name: 'Scrollable comparison table' }).tabIndex).toBe(0)
    expect(screen.getAllByRole('columnheader').every(cell => cell.getAttribute('scope') === 'col')).toBe(true)
    expect(screen.getByRole('cell', { name: 'Explain the evidence' })).toBeTruthy()
  })

  test('leaves raw HTML and unsupported link protocols inert', () => {
    const { container } = render(<MarkdownBlogBody markdown={'<img src=x onerror=alert(1)>\n\n[Unsafe](javascript:alert(1))'} />)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('a')).toBeNull()
    expect(container.querySelector('[onerror]')).toBeNull()
  })
})
