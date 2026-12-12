import type { CampLandingPage } from "@/lib/camps/camp-types";
import { withSummerSeasonStatus } from "@/lib/camps/camp-season-overrides";

import { CampHero } from "./CampHero";
import { CampInquiryForm } from "./CampInquiryForm";
import { FAQSection } from "./FAQSection";
import { LocationSection } from "./LocationSection";
import { ProgramCardsSection } from "./ProgramCardsSection";
import { ScheduleSection } from "./ScheduleSection";
import { StickyCTA } from "./StickyCTA";
import { TrustBar } from "./TrustBar";

type CampLandingTemplateProps = {
  page: CampLandingPage;
};

export function CampLandingTemplate({ page: rawPage }: CampLandingTemplateProps) {
  // Past Summer 2026 season: "ended" label + CTAs routed to the in-page inquiry form (no enroll links).
  const page = withSummerSeasonStatus(rawPage);
  return (
    <>
      <article className="relative z-10">
        <CampHero page={page} />
        <TrustBar page={page} />
        <ProgramCardsSection page={page} />
        <ScheduleSection page={page} />
        <LocationSection page={page} />
        <FAQSection page={page} />
        <CampInquiryForm key={page.slug} page={page} />
      </article>

      <StickyCTA page={page} />
    </>
  );
}
