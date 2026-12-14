import type { FAQItem } from '@/components/schema/FAQSchema'

export const OMNIX360_HOST = 'omnix.thegrowwise.com'
export const OMNIX360_HOME_URL = `https://${OMNIX360_HOST}`

/** Shared FAQ on every academic page (visible + FAQPage JSON-LD). The host in the answer renders as a link. */
export const OMNIX_PROGRESS_FAQ: FAQItem = {
  question: "How can parents see their child's progress?",
  answer: `Students and parents get access to the Omnix360 platform at ${OMNIX360_HOST} to see real-time progress.`,
}
