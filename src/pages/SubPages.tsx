import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { RELEASE_NOTES } from '../config/siteData';
import { DOWNLOAD_CONFIG } from '../config/downloads';
import { communicationService } from '../services/api';
import type { AppRoute } from '../types';

function PageShell({
  kicker,
  title,
  subtitle,
  onNavigate,
  children,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  onNavigate: (route: AppRoute) => void;
  children: ReactNode;
}) {
  return (
    <main className="relative z-10 min-h-screen bg-[#F7F9FF] pt-28 pb-24 px-6">
      <div className="max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs text-[#445175] hover:text-[#0B27E5] mb-8 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </button>

        <header className="mb-14 pb-10 border-b border-[#070E2E]/10">
          <div className="text-xs font-semibold text-[#0B27E5] mb-3">{kicker}</div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
            {title}
          </h1>
          <p className="mt-4 text-base text-[#445175] leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        </header>

        <div className="space-y-10 text-sm sm:text-base text-[#445175] leading-relaxed">
          {children}
        </div>
      </div>
    </main>
  );
}

export function InstallGuidePage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  const steps = [
    {
      num: '01',
      title: 'Verify Windows printer drivers',
      body: 'Ensure your USB, Wi-Fi, or Ethernet printer is installed in Windows Settings and can print a standard test page.',
    },
    {
      num: '02',
      title: 'Download CampusInk Desktop',
      body: 'Once the signed Windows 10/11 (64-bit) installer is released on the Download page, verify the published SHA-256 checksum and run CampusInk-Setup.exe.',
    },
    {
      num: '03',
      title: 'Launch the standalone station window',
      body: 'Open CampusInk from the Start Menu. The application runs in its own independent desktop window without needing Google Chrome.',
    },
    {
      num: '04',
      title: 'Select your active printer',
      body: 'Pick the target printer from the detected list. Station diagnostics confirm paper size, color mode, and queue readiness.',
    },
    {
      num: '05',
      title: 'Share the dynamic QR code',
      body: 'Visitors scan the displayed QR code with their smartphone camera to upload PDF, JPG, or PNG documents directly in the mobile browser.',
    },
  ];

  return (
    <PageShell
      kicker="Setup Guide"
      title="Installation Guide"
      subtitle="Set up a Windows computer and any compatible printer as a CampusInk station in five clear steps."
      onNavigate={onNavigate}
    >
      <div className="divide-y divide-[#070E2E]/10 border-t border-b border-[#070E2E]/10">
        {steps.map((s) => (
          <div key={s.num} className="py-6 flex gap-6">
            <span className="font-mono text-sm font-semibold text-[#0B27E5] tabular-nums shrink-0 pt-0.5">
              {s.num}
            </span>
            <div>
              <h2 className="font-display text-xl font-medium text-[#070E2E]">{s.title}</h2>
              <p className="mt-2 text-sm text-[#445175]">{s.body}</p>
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function TroubleshootingPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  const issues = [
    {
      title: 'Printer does not appear in the station list',
      fix: 'Open Windows Printers & Scanners, confirm the device is online, and send a Windows test page. Install the official manufacturer driver rather than a generic stub if missing.',
    },
    {
      title: 'QR code expires before printing completes',
      fix: 'Session codes rotate intentionally to protect the previous visitor. Press Refresh Session on the desktop app and scan the new code.',
    },
    {
      title: 'Smartphone cannot reach the upload screen',
      fix: 'Confirm the phone and host station are on a compatible local network path and that no firewall rule blocks local station access.',
    },
    {
      title: 'Color or duplex option is greyed out',
      fix: 'CampusInk mirrors capabilities reported by the installed Windows printer driver. Switch to a color- or duplex-capable driver queue if your hardware supports it.',
    },
  ];

  return (
    <PageShell
      kicker="Support"
      title="Troubleshooting"
      subtitle="Quick diagnostic steps for common setup, driver detection, and QR pairing questions."
      onNavigate={onNavigate}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {issues.map((item) => (
          <div
            key={item.title}
            className="bg-white border border-[#070E2E]/12 rounded-xl p-6 shadow-sm"
          >
            <h2 className="font-display text-lg font-medium text-[#070E2E]">{item.title}</h2>
            <p className="mt-3 text-sm text-[#445175] leading-relaxed">{item.fix}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function DocumentationPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <PageShell
      kicker="Reference"
      title="Documentation"
      subtitle="Overview of the CampusInk architecture, session lifecycle, and deployment separation."
      onNavigate={onNavigate}
    >
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#070E2E]">
          System Architecture
        </h2>
        <p>
          CampusInk separates the public marketing website from the local Windows desktop
          printing station. The public website never stores or transmits user documents; it
          hosts product documentation, compatibility information, downloads, and a browser-only
          interactive simulator.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#070E2E]/10">
        <h2 className="font-display text-2xl font-semibold text-[#070E2E]">
          Session Lifecycle
        </h2>
        <p>
          Every visitor interaction follows a deterministic seven-stage cycle: Connect,
          Generate QR, Scan, Upload, Customize, Print, and Automatic Reset. Expiring sessions
          invalidate old QR tokens and clear temporary documents.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#070E2E]/10">
        <h2 className="font-display text-2xl font-semibold text-[#070E2E]">
          Installer Configuration
        </h2>
        <p>
          Release metadata is managed centrally in{' '}
          <code className="font-mono text-xs text-[#0B27E5] bg-white border border-[#070E2E]/10 px-2 py-1 rounded">
            src/config/downloads.ts
          </code>
          . Once the signed Windows binary is placed in{' '}
          <code className="font-mono text-xs text-[#0B27E5] bg-white border border-[#070E2E]/10 px-2 py-1 rounded">
            /public/downloads/CampusInk-Setup.exe
          </code>
          , toggling <code className="font-mono text-xs text-[#070E2E]">isAvailable</code> activates
          the live download link across the site.
        </p>
      </section>
    </PageShell>
  );
}

export function ReleaseNotesPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <PageShell
      kicker="Changelog"
      title="Release Notes"
      subtitle="Version history and planned milestones for CampusInk Desktop."
      onNavigate={onNavigate}
    >
      {RELEASE_NOTES.map((rel) => (
        <article
          key={rel.version}
          className="bg-white border border-[#070E2E]/12 rounded-xl p-8 shadow-sm"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#070E2E]/10">
            <h2 className="font-display text-2xl font-semibold text-[#070E2E] tabular-nums">
              {rel.version}
            </h2>
            <span className="text-xs font-medium text-[#0B27E5]">
              {rel.stage} · {rel.date}
            </span>
          </div>
          <ul className="mt-5 space-y-2.5 text-sm text-[#445175] list-disc pl-5">
            {rel.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </article>
      ))}
      <p className="text-xs text-[#5A7065]">
        Installer target path: <span className="font-mono">{DOWNLOAD_CONFIG.installerUrl}</span>
      </p>
    </PageShell>
  );
}

export function AboutPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <PageShell
      kicker="About CampusInk"
      title="Printing built around how people actually carry files."
      subtitle="Most documents live on smartphones, while the most reliable printers remain tethered to desktop computers."
      onNavigate={onNavigate}
    >
      <p>
        CampusInk bridges that gap without forcing students, faculty, or guests to install
        vendor-specific apps, sign into shared accounts on public PCs, or pass around USB drives.
      </p>
      <p>
        By turning a Windows workstation into a clean QR-driven printing station, libraries,
        labs, copy shops, offices, and households get effortless mobile printing on hardware they
        already trust.
      </p>
    </PageShell>
  );
}

export function ContactPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [topic, setTopic] = useState('Campus deployment');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'ok' | 'err'; text: string }>({
    type: 'idle',
    text: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await communicationService.submitContact({
      name,
      email,
      organization: org,
      topic,
      message,
    });
    setSubmitting(false);
    setStatus({ type: res.ok ? 'ok' : 'err', text: res.message });
    if (res.ok) {
      setName('');
      setEmail('');
      setOrg('');
      setMessage('');
    }
  };

  return (
    <PageShell
      kicker="Get in Touch"
      title="Contact"
      subtitle="Questions about campus stations, hardware compatibility, or upcoming Windows releases."
      onNavigate={onNavigate}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#070E2E]/12 rounded-xl p-6 sm:p-8 space-y-5 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-[#445175]">Full name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3.5 py-2.5 text-[#070E2E]"
              placeholder="Your name"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-[#445175]">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3.5 py-2.5 text-[#070E2E]"
              placeholder="you@university.edu"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-[#445175]">Organization (optional)</span>
            <input
              type="text"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3.5 py-2.5 text-[#070E2E]"
              placeholder="University, lab, or shop"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-xs text-[#445175]">Topic</span>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3.5 py-2.5 text-[#070E2E]"
            >
              <option value="Campus deployment">Campus deployment</option>
              <option value="Printer compatibility">Printer compatibility</option>
              <option value="Desktop release notification">Desktop release notification</option>
              <option value="General feedback">General feedback</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-xs text-[#445175]">Message</span>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="bg-[#F7F9FF] border border-[#070E2E]/15 rounded-md px-3.5 py-2.5 text-[#070E2E] resize-y"
            placeholder="Tell us about your printing setup or question…"
          />
        </label>

        {status.type !== 'idle' && (
          <div
            className={`flex items-start gap-2.5 p-3.5 rounded-md text-xs border ${
              status.type === 'ok'
                ? 'bg-[#0B27E5]/10 border-[#0B27E5]/40 text-[#07199C]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {status.type === 'ok' ? (
              <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-[#0B27E5]" />
            ) : (
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors disabled:opacity-60"
        >
          {submitting ? 'Sending…' : 'Send Message'}
        </button>
      </form>
    </PageShell>
  );
}

export function PrivacyPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <PageShell
      kicker="Legal"
      title="Privacy Policy"
      subtitle="Clear separation between the public CampusInk website and local printing stations."
      onNavigate={onNavigate}
    >
      <p>
        This website does not accept, upload, or store personal printing documents. All
        interactive demonstrations run exclusively in your local browser using static sample
        items.
      </p>
      <p>
        When using the standalone desktop application on your own computer, documents are
        intended to be held only temporarily for the duration of an active printing session and
        cleared automatically upon completion or session expiry.
      </p>
    </PageShell>
  );
}

export function TermsPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <PageShell
      kicker="Legal"
      title="Terms of Use"
      subtitle="General usage terms for the CampusInk public website and preview materials."
      onNavigate={onNavigate}
    >
      <p>
        All 3D hardware previews, simulated printer diagnostics, and interactive browser demos
        on this site are provided for illustrative purposes. Final software features, driver
        compatibility, and system requirements will accompany each signed desktop release.
      </p>
      <p>
        Manufacturer names (such as Canon, HP, Epson, Brother, Samsung, Xerox, Ricoh, Kyocera,
        and Pantum) are referenced solely to describe driver-based printer compatibility and
        remain trademarks of their respective owners.
      </p>
    </PageShell>
  );
}

export function NotFoundPage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  return (
    <PageShell
      kicker="404"
      title="Page not found"
      subtitle="The requested page could not be located in the CampusInk site."
      onNavigate={onNavigate}
    >
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="px-6 py-3 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors"
      >
        Return Home
      </button>
    </PageShell>
  );
}
