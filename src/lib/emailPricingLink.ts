import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl'

/**
 * "See class prices" block for parent emails about Math and English classes.
 * Not for summer camp emails: camp prices stay off /pricing.
 */

/** Absolute /pricing URL with email UTM tags, so clicks show up per email in GA4. */
export function pricingPageEmailUrl(campaign: string): string {
  const params = new URLSearchParams({ utm_source: 'email', utm_medium: 'email', utm_campaign: campaign })
  return `${getCanonicalSiteUrl()}/pricing?${params.toString()}`
}

export function pricingLinkEmailHtml(campaign: string): string {
  const url = pricingPageEmailUrl(campaign)
  return `
      <div style="background-color: #EEF2F8; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
        <p style="color: #1F396D; font-weight: bold; margin: 0 0 6px;">Class prices</p>
        <p style="color: #475569; margin: 0 0 14px;">Math and English, Grades 3–12. Same price in person in Dublin or live online.</p>
        <a href="${url}" style="background-color: #B84A17; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">See class prices</a>
      </div>`
}

export function pricingLinkEmailText(campaign: string): string {
  return `Class prices (Math and English, Grades 3–12, same price in person or online): ${pricingPageEmailUrl(campaign)}`
}
