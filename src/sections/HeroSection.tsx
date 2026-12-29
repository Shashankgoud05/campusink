import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ArrowDown, Printer, Rotate3D } from 'lucide-react';
import type { AppRoute } from '../types';
import { soundEngine } from '../utils/audio';

interface HeroSectionProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onTryPrint: () => void;
  isPrinting: boolean;
}

const HEADLINES = [
  ['Printing.', 'Reimagined.'],
  ['Scan.', 'Upload. Print.'],
];

export function HeroSection({ onNavigate, onTryPrint, isPrinting }: HeroSectionProps) {
  const [headlineIndex, setHeadlineIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeadlineIndex((i) => (i + 1) % HEADLINES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  const currentLines = HEADLINES[headlineIndex];

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 pb-20 px-6 max-w-[1380px] mx-auto pointer-events-none"
    >
      <div className="my-auto max-w-xl pointer-events-auto">
        <div className="bg-white/90 p-6 sm:p-8 rounded-xl border border-[#070E2E]/12 shadow-sm">
          <div className="text-xs font-semibold text-[#0B27E5] tracking-wide mb-4">
            Universal smart printing ecosystem
          </div>

          <div className="min-h-[120px] sm:min-h-[144px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.h1
                key={headlineIndex}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-bold text-[#070E2E] leading-[1.04] tracking-tight"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.15rem)' }}
              >
                {currentLines[0]}
                <br />
                <span className="text-[#0B27E5]">{currentLines[1]}</span>
              </motion.h1>
            </AnimatePresence>
          </div>

          <p className="mt-5 text-base sm:text-lg text-[#445175] leading-relaxed max-w-md">
            Transform any compatible computer and printer into a smart, connected
            printing station. Scan a QR code and print directly from your smartphone.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigate('download');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap"
            >
              <Download size={16} />
              <span>Download for Windows</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigate('home', 'experience');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#070E2E] bg-[#EDF2FF] hover:bg-[#e1ece5] border border-[#070E2E]/10 rounded-md transition-colors whitespace-nowrap"
            >
              <span>Explore Experience</span>
              <ArrowDown size={15} />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPrintFeed();
                onTryPrint();
              }}
              disabled={isPrinting}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#0B27E5] hover:bg-[#0B27E5]/8 border border-[#0B27E5]/40 hover:border-[#0B27E5] rounded-md transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <Printer size={15} />
              <span>{isPrinting ? 'Printing Sheet…' : 'Try Printing'}</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A7065]">
            <span>Windows 10 / 11</span>
            <span aria-hidden="true">·</span>
            <span>64-bit desktop app</span>
            <span aria-hidden="true">·</span>
            <span>No mobile app required</span>
            <span aria-hidden="true">·</span>
            <span>QR connectivity</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#445175] pointer-events-none">
        <span className="inline-flex items-center gap-2 bg-white/90 px-3 py-1.5 rounded-md border border-[#070E2E]/12 shadow-sm">
          <Rotate3D size={14} className="text-[#0B27E5]" />
          <span>Drag background to rotate 3D printer</span>
        </span>
      </div>
    </section>
  );
}
