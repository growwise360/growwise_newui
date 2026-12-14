/**
 * Google reviews shown on /pricing, copied word for word from the GrowWise
 * Google Business Profile (all 5 stars). Names are first name + last initial.
 * Do not edit the wording, spelling included; replace a review only with
 * another real one.
 */
/** GrowWise Google Business Profile reviews link, so parents can check the reviews themselves. */
export const GOOGLE_REVIEWS_URL = 'https://g.page/r/CVWpF43c1XpfEAE/review'

export interface PricingGoogleReview {
  name: string
  quote: string
}

export const PRICING_GOOGLE_REVIEWS: ReadonlyArray<PricingGoogleReview> = [
  {
    name: 'Manushi T.',
    quote:
      'Growise has helped my child build real confidence in math and cleared up her foundational doubts, which has shown in her assessments. Mrs. Anshika and Mr. Deep have been very focused from the start in giving personal attention, addressing each of our concerns, and are always available to guide. Growise provides Quality learning and practice. Highly recommend!',
  },
  {
    name: 'Manmeet B.',
    quote:
      "I am so happy I found Growise. I have tried numerous other tutoring centers and none have catered to the individual needs of my kids. Anshika, the director truly cares that the children understand concept's and succeed. The tutor is so patient and I thought I’d never hear my kids tell me they love tutoring. Their confidence has grown and that is thanks to Growise. I highly recommend this center.",
  },
  {
    name: 'Mumtaz S.',
    quote:
      'GrowWise has been such a wonderful experience for my daughter. Her tutor has been incredibly patient, encouraging, and attentive to her individual learning needs. Since starting with GrowWise, I’ve noticed a big improvement in her confidence, focus, and overall understanding of subjects that used to be challenging for her. The lessons are engaging and tailored to her pace, which has made learning enjoyable instead of stressful. I’m truly grateful for the positive impact GrowWise has had on her academic growth and motivation.',
  },
]
