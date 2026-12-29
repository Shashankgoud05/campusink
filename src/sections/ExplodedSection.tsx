import { useEffect, useRef } from 'react';
import { Layers, Box } from 'lucide-react';
import { EXPLODED_COMPONENTS } from '../config/siteData';
import type { HotspotProjection } from '../three/scenes/MainLabScene';
import type { StorySceneId } from '../types';
import { soundEngine } from '../utils/audio';

interface ExplodedSectionProps {
  manualExplode: number | null;
  onChangeExplode: (val: number | null) => void;
  selectedPartId: string | null;
  onSelectPart: (id: string | null) => void;
  hotspots: HotspotProjection[];
  onActiveSceneChange: (scene: StorySceneId) => void;
}

export function ExplodedSection({
  manualExplode,
  onChangeExplode,
  selectedPartId,
  onSelectPart,
  hotspots,
  onActiveSceneChange,
}: ExplodedSectionProps) {
  const ref = useRef<HTMLElement | null>(null);
  const explodeVal = manualExplode ?? 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onActiveSceneChange('exploded');
          onChangeExplode(1);
        } else {
          onChangeExplode(null);
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onActiveSceneChange, onChangeExplode]);

  const activePart = EXPLODED_COMPONENTS.find((c) => c.id === selectedPartId) ?? EXPLODED_COMPONENTS[0];

  return (
    <section
      id="exploded"
      ref={ref}
      className="relative z-10 min-h-[100vh] flex flex-col justify-between py-24 px-6 max-w-[1380px] mx-auto pointer-events-none"
    >
      {explodeVal > 0.35 && (
        <div className="fixed inset-0 pointer-events-none z-20 hidden md:block">
          {hotspots.map((hs) => {
            if (!hs.visible) return null;
            const info = EXPLODED_COMPONENTS.find((c) => c.id === hs.id);
            if (!info) return null;
            const active = selectedPartId === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectPart(hs.id);
                }}
                style={{
                  transform: `translate(${hs.x}px, ${hs.y}px) translate(-50%, -50%)`,
                }}
                className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 text-[11px] font-medium rounded border shadow-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0B27E5] text-white border-[#0B27E5]'
                    : 'bg-white/95 text-[#070E2E] border-[#070E2E]/18 hover:border-[#0B27E5]'
                }`}
              >
                {info.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="max-w-xl bg-white/94 border border-[#070E2E]/12 rounded-xl p-6 sm:p-8 shadow-sm pointer-events-auto">
        <div className="text-xs font-semibold text-[#0B27E5] mb-2">Hardware Architecture</div>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#070E2E] leading-tight">
          Explore the technology inside.
        </h2>
        <p className="mt-3 text-sm text-[#445175] leading-relaxed">
          Separate the flagship CampusInk chassis into ten engineered assemblies. Click any
          component label or use the selector below to inspect each mechanism.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onChangeExplode(explodeVal > 0.5 ? 0 : 1);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B27E5] hover:bg-[#0A7147] rounded-md transition-colors whitespace-nowrap"
          >
            {explodeVal > 0.5 ? <Box size={14} /> : <Layers size={14} />}
            <span>{explodeVal > 0.5 ? 'Assemble Printer' : 'Explode View'}</span>
          </button>

          <div className="flex items-center gap-3 flex-1 min-w-[160px]">
            <span className="text-xs text-[#445175]">Separation</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodeVal}
              onChange={(e) => onChangeExplode(Number(e.target.value))}
              className="flex-1 accent-[#0B27E5]"
              aria-label="Exploded view separation"
            />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-12 pointer-events-auto">
        <div className="bg-white/95 border border-[#070E2E]/12 rounded-xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-sm">
          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-[#0B27E5]">{activePart.spec}</div>
            <h3 className="font-display text-xl font-semibold text-[#070E2E] mt-1">
              {activePart.name}
            </h3>
            <p className="text-sm text-[#445175] mt-1.5 leading-relaxed">
              {activePart.summary}
            </p>
          </div>
          <div className="lg:col-span-7 flex flex-wrap gap-2">
            {EXPLODED_COMPONENTS.map((comp) => {
              const active = comp.id === activePart.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectPart(comp.id);
                    onChangeExplode(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0B27E5] border-[#0B27E5] text-white'
                      : 'bg-[#F7F9FF] border-[#070E2E]/12 text-[#445175] hover:text-[#070E2E]'
                  }`}
                >
                  {comp.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
