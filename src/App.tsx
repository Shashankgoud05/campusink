import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DockControls } from './components/DockControls';
import { IntroPreloader } from './components/IntroPreloader';
import { PersistentCanvas } from './components/PersistentCanvas';
import { HeroSection } from './sections/HeroSection';
import { StorySection } from './sections/StorySection';
import { ExplodedSection } from './sections/ExplodedSection';
import { DemoSection } from './sections/DemoSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { CompatibilitySection } from './sections/CompatibilitySection';
import { DownloadSection } from './sections/DownloadSection';
import { UseCasesSection } from './sections/UseCasesSection';
import { FaqSection } from './sections/FaqSection';
import {
  InstallGuidePage,
  TroubleshootingPage,
  DocumentationPage,
  ReleaseNotesPage,
  AboutPage,
  ContactPage,
  PrivacyPage,
  TermsPage,
  NotFoundPage,
} from './pages/SubPages';
import { soundEngine } from './utils/audio';
import { prefersReducedMotion } from './utils/webgl';
import type { AppRoute, GraphicsMode, StorySceneId } from './types';
import type { HotspotProjection } from './three/scenes/MainLabScene';

const VALID_ROUTES: AppRoute[] = [
  'home',
  'download',
  'demo',
  'features',
  'compatibility',
  'install',
  'troubleshooting',
  'docs',
  'releases',
  'about',
  'contact',
  'privacy',
  'terms',
];

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw || raw === 'hero' || raw === 'experience' || raw === 'faq' || raw === 'use-cases') {
    return 'home';
  }
  if ((VALID_ROUTES as string[]).includes(raw)) return raw as AppRoute;
  return 'not-found';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute() : 'home'
  );
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return sessionStorage.getItem('campusink_intro_seen') !== '1';
    } catch {
      return false;
    }
  });

  const [graphicsMode, setGraphicsMode] = useState<GraphicsMode>('cinematic');
  const [soundOn, setSoundOn] = useState(false);

  // Persistent 3D lab state
  const [activeScene, setActiveScene] = useState<StorySceneId>('hero');
  const [manualExplode, setManualExplode] = useState<number | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string | null>('outerHousing');
  const [hotspots, setHotspots] = useState<HotspotProjection[]>([]);
  const [qrToken, setQrToken] = useState('A7F9');
  const [qrSeconds, setQrSeconds] = useState(299);
  const [printTriggerCount, setPrintTriggerCount] = useState(0);
  const [isPrintingHero, setIsPrintingHero] = useState(false);

  // Sync browser hash changes
  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Smooth scrolling via Lenis when on home experience (disabled if reduced motion)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  // Countdown timer for dynamic QR session
  useEffect(() => {
    const id = window.setInterval(() => {
      setQrSeconds((prev) => (prev > 0 ? prev - 1 : 300));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const qrCountdown = `${String(Math.floor(qrSeconds / 60)).padStart(2, '0')}:${String(
    qrSeconds % 60
  ).padStart(2, '0')}`;
  const qrValue = `https://campusink.app/demo/session-${qrToken}`;

  const handleRefreshQr = useCallback(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    setQrToken(code);
    setQrSeconds(300);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem('campusink_intro_seen', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleNavigate = useCallback((next: AppRoute, sectionId?: string) => {
    setRoute(next);
    window.history.replaceState(null, '', next === 'home' ? (sectionId ? `#${sectionId}` : '#') : `#${next}`);
    if (next === 'home' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleTriggerPrint = useCallback(() => {
    setIsPrintingHero(true);
    setPrintTriggerCount((c) => c + 1);
  }, []);

  const handlePrintComplete = useCallback(() => {
    setIsPrintingHero(false);
  }, []);

  // Track hero visibility so 3D camera returns smoothly at top
  useEffect(() => {
    if (route !== 'home') return;
    const onScroll = () => {
      if (window.scrollY < 260) {
        setActiveScene('hero');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const show3DCanvas = route === 'home';

  return (
    <div className="min-h-screen bg-[#F7F9FF] text-[#070E2E] relative overflow-x-hidden">
      {showIntro && <IntroPreloader onComplete={handleIntroComplete} />}

      <Navbar currentRoute={route} onNavigate={handleNavigate} />

      {show3DCanvas && (
        <PersistentCanvas
          activeScene={activeScene}
          graphicsMode={graphicsMode}
          manualExplode={manualExplode}
          selectedPartId={selectedPartId}
          qrValue={qrValue}
          qrCountdown={qrCountdown}
          printTriggerCount={printTriggerCount}
          pointerInteractive={activeScene === 'hero' || activeScene === 'exploded'}
          onHotspotsUpdate={setHotspots}
          onSelectPart={(id) => {
            soundEngine.playClick();
            setSelectedPartId(id);
          }}
          onPrintComplete={handlePrintComplete}
        />
      )}

      {route === 'home' && (
        <main className="relative z-10">
          <HeroSection
            onNavigate={handleNavigate}
            onTryPrint={handleTriggerPrint}
            isPrinting={isPrintingHero}
          />
          <StorySection
            qrValue={qrValue}
            qrCountdown={qrCountdown}
            onRefreshQr={handleRefreshQr}
            onTriggerPrint={handleTriggerPrint}
            onActiveSceneChange={setActiveScene}
          />
          <ExplodedSection
            manualExplode={manualExplode}
            onChangeExplode={setManualExplode}
            selectedPartId={selectedPartId}
            onSelectPart={setSelectedPartId}
            hotspots={hotspots}
            onActiveSceneChange={setActiveScene}
          />
          <DemoSection onTrigger3DPrint={handleTriggerPrint} />
          <FeaturesSection />
          <CompatibilitySection />
          <DownloadSection onNavigate={handleNavigate} />
          <UseCasesSection />
          <FaqSection />
        </main>
      )}

      {route === 'demo' && (
        <main className="pt-16">
          <DemoSection />
        </main>
      )}

      {route === 'features' && (
        <main className="pt-16">
          <FeaturesSection />
        </main>
      )}

      {route === 'compatibility' && (
        <main className="pt-16">
          <CompatibilitySection />
        </main>
      )}

      {route === 'download' && (
        <main className="pt-16">
          <DownloadSection onNavigate={handleNavigate} />
        </main>
      )}

      {route === 'install' && <InstallGuidePage onNavigate={handleNavigate} />}
      {route === 'troubleshooting' && <TroubleshootingPage onNavigate={handleNavigate} />}
      {route === 'docs' && <DocumentationPage onNavigate={handleNavigate} />}
      {route === 'releases' && <ReleaseNotesPage onNavigate={handleNavigate} />}
      {route === 'about' && <AboutPage onNavigate={handleNavigate} />}
      {route === 'contact' && <ContactPage onNavigate={handleNavigate} />}
      {route === 'privacy' && <PrivacyPage onNavigate={handleNavigate} />}
      {route === 'terms' && <TermsPage onNavigate={handleNavigate} />}
      {route === 'not-found' && <NotFoundPage onNavigate={handleNavigate} />}

      <Footer onNavigate={handleNavigate} />

      <DockControls
        graphicsMode={graphicsMode}
        onChangeGraphics={setGraphicsMode}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
      />
    </div>
  );
}
