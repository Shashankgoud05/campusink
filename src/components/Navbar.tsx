import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { AppRoute } from '../types';
import { soundEngine } from '../utils/audio';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

const NAV_LINKS: Array<{ label: string; route: AppRoute; sectionId?: string }> = [
  { label: 'Experience', route: 'home', sectionId: 'experience' },
  { label: 'Demo', route: 'demo' },
  { label: 'Features', route: 'features' },
  { label: 'Compatibility', route: 'compatibility' },
  { label: 'Docs', route: 'docs' },
];

const MOBILE_EXTRA_LINKS: Array<{ label: string; route: AppRoute }> = [
  { label: 'Home', route: 'home' },
  { label: 'Installation Guide', route: 'install' },
  { label: 'Troubleshooting', route: 'troubleshooting' },
  { label: 'Release Notes', route: 'releases' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (route: AppRoute, sectionId?: string) => {
    soundEngine.playClick();
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
          scrolled
            ? 'bg-white/95 border-b border-[#070E2E]/10'
            : 'bg-[#F7F9FF]/82 border-b border-transparent'
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="focus-visible:rounded-md whitespace-nowrap shrink-0"
            aria-label="CampusInk Home"
          >
            <BrandLogo variant="wordmark" size={28} />
          </button>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const isActive =
                currentRoute === item.route && (item.route !== 'home' || !item.sectionId);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.route, item.sectionId)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 relative py-1 ${
                    isActive
                      ? 'text-[#0B27E5]'
                      : 'text-[#445175] hover:text-[#070E2E]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#0B27E5]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('download')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Download App
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#070E2E] hover:text-[#0B27E5] rounded-md border border-[#070E2E]/15 bg-white"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 top-16 z-40 bg-white border-t border-[#070E2E]/10 overflow-y-auto lg:hidden"
          role="dialog"
          aria-label="Mobile navigation"
        >
          <div className="px-6 py-8 flex flex-col gap-6 max-w-md mx-auto">
            <div className="flex flex-col divide-y divide-[#070E2E]/10">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.route, item.sectionId)}
                  className="py-4 text-left text-lg font-display font-medium text-[#070E2E] hover:text-[#0B27E5] transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleLink('download')}
              className="w-full py-3.5 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors"
            >
              Download App
            </button>
            <div className="pt-4 border-t border-[#070E2E]/10 grid grid-cols-2 gap-3 text-sm text-[#445175]">
              {MOBILE_EXTRA_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.route)}
                  className="text-left py-1.5 hover:text-[#0B27E5]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
