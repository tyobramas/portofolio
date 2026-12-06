import TopBar from './TopBar';
import HeroSection from './HeroSection';
import StatsBar from './StatsBar';
import AboutSection from './AboutSection';
import ServicesSection from './ServicesSection';
import ProjectsList from './ProjectsList';
import SkillsCompact from './SkillsCompact';
import ExperienceList from './ExperienceList';
import CertificatesList from './CertificatesList';
import WorkTogetherBanner from './WorkTogetherBanner';
import ContactSection from './ContactSection';
import Footer from './Footer';
import ScrollToTopFloating from './ScrollToTopFloating';
import type { AdminStore } from '../types';

interface DarkPortfolioViewProps {
  store: AdminStore;
  onAdminClick: () => void;
  onNavigate: (path: string) => void;
}

export default function DarkPortfolioView({
  store,
  onAdminClick,
  onNavigate,
}: DarkPortfolioViewProps) {
  return (
    <>
      <TopBar
        onAdminClick={onAdminClick}
        onOpenScraper={() => onNavigate('/tools/linkedin')}
        onNavigate={onNavigate}
      />

      <main id="main-content" tabIndex={-1} className="min-w-0 relative z-10">
        <HeroSection config={store.config} />
        <StatsBar />
        <AboutSection config={store.config} />
        <ServicesSection />
        <ProjectsList projects={store.projects} />
        <SkillsCompact skills={store.skills} />
        <ExperienceList milestones={store.milestones} />
        <CertificatesList items={store.certificates} />
        <WorkTogetherBanner
          onContactClick={() => {
            const el = document.querySelector('#contact');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <ContactSection config={store.config} />
      </main>

      <Footer
        ownerName={store.config.ownerName}
        onOpenStats={() => onNavigate('/stats')}
      />

      <ScrollToTopFloating />
    </>
  );
}
