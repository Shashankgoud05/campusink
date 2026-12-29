import { BrandLogo } from './BrandLogo';
import type { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const link = (label: string, route: AppRoute, sectionId?: string) => (
    <button
      key={label}
      type="button"
      onClick={() => onNavigate(route, sectionId)}
      className="text-left text-sm text-[#445175] hover:text-[#0B27E5] transition-colors"
    >
      {label}
    </button>
  );

  return (
    <footer className="relative z-10 bg-white border-t border-[#070E2E]/10">
      <div className="max-w-[1380px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <BrandLogo variant="wordmark" size={28} />
          <p className="text-sm text-[#445175] max-w-sm leading-relaxed">
            Scan. Upload. Print. Turn any compatible Windows computer and printer into a
            smart printing station accessible straight from a smartphone browser.
          </p>
          <p className="text-xs text-[#5A7065]">
            Windows 10 / 11 (64-bit) primary release · No mobile app required
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-[#070E2E] mb-1">Product</h3>
          {link('Home', 'home')}
          {link('Interactive Demo', 'demo')}
          {link('Features', 'features')}
          {link('Compatibility', 'compatibility')}
          {link('Download', 'download')}
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-[#070E2E] mb-1">Resources</h3>
          {link('Installation Guide', 'install')}
          {link('Documentation', 'docs')}
          {link('Troubleshooting', 'troubleshooting')}
          {link('Release Notes', 'releases')}
          {link('FAQ', 'home', 'faq')}
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-[#070E2E] mb-1">Company</h3>
          {link('About', 'about')}
          {link('Contact', 'contact')}
          {link('Privacy Policy', 'privacy')}
          {link('Terms of Use', 'terms')}
        </div>
      </div>

      <div className="border-t border-[#070E2E]/10 bg-[#F7F9FF]">
        <div className="max-w-[1380px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A7065]">
          <span>© {new Date().getFullYear()} CampusInk. All rights reserved.</span>
          <span>Your documents. Any printer. One scan.</span>
        </div>
      </div>
    </footer>
  );
}
