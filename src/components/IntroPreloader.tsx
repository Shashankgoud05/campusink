import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandLogo } from './BrandLogo';
import { prefersReducedMotion } from '../utils/webgl';

interface IntroPreloaderProps {
  onComplete: () => void;
}

const QR_BLOCKS = Array.from({ length: 49 }, (_, i) => {
  const row = Math.floor(i / 7);
  const col = i % 7;
  const isCorner =
    (row < 2 && col < 2) ||
    (row < 2 && col > 4) ||
    (row > 4 && col < 2);
  const active = isCorner || (row * 3 + col * 5) % 2 === 0;
  return {
    id: i,
    row,
    col,
    active,
    dx: Math.sin(i * 2.3) * 140,
    dy: Math.cos(i * 1.9) * 140,
  };
});

export function IntroPreloader({ onComplete }: IntroPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'particles' | 'scan' | 'logo'>('particles');
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 3100;
    let raf = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(Math.round(pct));
      if (pct > 36 && pct <= 70) setPhase('scan');
      if (pct > 70) setPhase('logo');

      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setClosing(true);
        window.setTimeout(onComplete, 480);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  const handleSkip = () => {
    setClosing(true);
    window.setTimeout(onComplete, 200);
  };

  return (
    <AnimatePresence>
      {!closing && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F7F9FF] text-[#070E2E]"
          role="status"
          aria-label="Loading CampusInk 3D experience"
        >
          <div className="relative flex flex-col items-center">
            <div className="relative w-36 h-36 flex items-center justify-center mb-10">
              {phase !== 'logo' ? (
                <div className="relative w-28 h-28 grid grid-cols-7 gap-1">
                  {QR_BLOCKS.map((b) => (
                    <motion.div
                      key={b.id}
                      initial={{ x: b.dx, y: b.dy, opacity: 0, scale: 0.4 }}
                      animate={{
                        x: 0,
                        y: 0,
                        opacity: b.active ? 1 : 0.16,
                        scale: 1,
                      }}
                      transition={{
                        duration: 0.9,
                        delay: (b.id % 7) * 0.03,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`rounded-[2px] ${
                        b.active ? 'bg-[#0B27E5]' : 'bg-[#2563EB]'
                      }`}
                    />
                  ))}
                  {phase === 'scan' && (
                    <motion.div
                      initial={{ top: 0 }}
                      animate={{ top: '96%' }}
                      transition={{ duration: 0.95, ease: 'easeInOut' }}
                      className="absolute left-[-12px] right-[-12px] h-[2px] bg-[#07199C] shadow-[0_0_12px_rgba(11,39,229,0.65)]"
                    />
                  )}
                </div>
              ) : (
                <motion.div
                  initial={{ scale: 0.78, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <BrandLogo variant="icon" size={88} />
                </motion.div>
              )}
            </div>

            <div className="font-display text-2xl font-semibold tracking-tight mb-2">
              Campus<span className="text-[#0B27E5]">Ink</span>
            </div>
            <p className="text-xs text-[#445175] tracking-wide mb-8">
              Initializing 3D printing laboratory
            </p>

            <div className="w-60 h-[2px] bg-[#070E2E]/12 overflow-hidden mb-3">
              <div
                className="h-full bg-[#0B27E5] transition-all duration-100 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="font-mono text-xs tabular-nums text-[#445175]">
              {progress}%
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="mt-12 px-5 py-2 text-xs font-medium text-[#445175] hover:text-[#070E2E] bg-white border border-[#070E2E]/15 hover:border-[#0B27E5] rounded-md transition-colors whitespace-nowrap"
          >
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
