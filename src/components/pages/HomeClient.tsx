import { HeroWrapper } from '../sections/home/HeroWrapper';
import { HomeHero } from '../sections/home/HomeHero';
import { HomeAcademicSection } from '../sections/home/HomeAcademicSection';
import { HomeAssessmentOfferSection } from '../sections/home/HomeAssessmentOfferSection';
import { HomeDeeperLearningSection } from '../sections/home/HomeDeeperLearningSection';
import { HomeSocialProofSection } from '../sections/home/HomeSocialProofSection';
import { HomeDiagnosticSection } from '../sections/home/HomeDiagnosticSection';
import { HomeFaqSection } from '../sections/home/HomeFaqSection';
import { HomeSteamSection } from '../sections/home/HomeSteamSection';
import { HomeFinalAssessmentCta } from '../sections/home/HomeFinalAssessmentCta';
import PartnerTrustStrip from '@/components/shared/PartnerTrustStrip';

function HomeHeroBlock() {
  return (
    <HeroWrapper>
      <HomeHero />
    </HeroWrapper>
  );
}

/**
 * Static homepage shell. Individual interactive sections keep their own small
 * client boundaries; the full page no longer hydrates Redux data it never uses.
 */
export default function HomeClient() {
  return (
    <div className="home-page-root relative z-10 min-h-screen bg-white">
      <HomeHeroBlock />
      <HomeAcademicSection />
      <HomeAssessmentOfferSection />
      <HomeDeeperLearningSection />
      <HomeSocialProofSection />
      <HomeSteamSection />
      <HomeDiagnosticSection />
      <PartnerTrustStrip />
      <HomeFaqSection />
      <HomeFinalAssessmentCta />
    </div>
  );
}
