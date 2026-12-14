/**
 * @jest-environment node
 */
import { GET } from '@/app/llms.txt/route'
import { llmsTuitionLines } from '@/lib/pricingFacts'

describe('/llms.txt tuition', () => {
  it('lists the public tuition and the $49 Full Diagnostic', async () => {
    const body = await (await GET()).text()
    expect(body).toContain('## Tuition')
    for (const line of llmsTuitionLines('https://growwiseschool.org')) expect(body).toContain(line)
    expect(body).toContain('Full Diagnostic ($49)')
    expect(body).not.toMatch(/tuition is confirmed after/i)
  })
})
