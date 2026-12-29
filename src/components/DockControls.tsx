import { useState } from 'react';
import { Volume2, VolumeX, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import type { GraphicsMode } from '../types';

interface DockControlsProps {
  graphicsMode: GraphicsMode;
  onChangeGraphics: (mode: GraphicsMode) => void;
  soundOn: boolean;
  onToggleSound: () => void;
}

const MODES: Array<{ id: GraphicsMode; label: string }> = [
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'performance', label: 'Performance' },
];

export function DockControls({
  graphicsMode,
  onChangeGraphics,
  soundOn,
  onToggleSound,
}: DockControlsProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-none">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-[#070E2E] bg-white/95 border border-[#070E2E]/15 hover:border-[#0B27E5] rounded-md shadow-sm transition-colors whitespace-nowrap"
        aria-expanded={expanded}
        aria-label="Toggle rendering and sound controls"
      >
        <SlidersHorizontal size={13} className="text-[#0B27E5]" />
        <span>Display &amp; Audio</span>
        {expanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
      </button>

      {expanded && (
        <div className="pointer-events-auto mt-2 flex flex-wrap items-center justify-center gap-4 px-4 py-2.5 bg-white/98 border border-[#070E2E]/15 rounded-lg shadow-xl max-w-[94vw]">
          <div className="flex items-center gap-1 bg-[#EDF2FF] p-1 rounded-md">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeGraphics(m.id)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  graphicsMode === m.id
                    ? 'bg-[#0B27E5] text-white'
                    : 'text-[#445175] hover:text-[#070E2E]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              soundOn
                ? 'border-[#0B27E5] text-[#0B27E5] bg-[#0B27E5]/10'
                : 'border-[#070E2E]/15 text-[#445175] hover:text-[#070E2E]'
            }`}
            aria-label={soundOn ? 'Mute interface audio' : 'Enable interface audio'}
          >
            {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{soundOn ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
