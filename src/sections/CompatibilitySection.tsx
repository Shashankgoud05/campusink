import { useEffect, useRef, useState } from 'react';
import { Search, Rotate3D } from 'lucide-react';
import { ShowroomScene } from '../three/scenes/ShowroomScene';
import { MANUFACTURERS, PRINTER_SHOWROOM_SPECS } from '../config/siteData';
import { detectWebGL } from '../utils/webgl';
import type { PrinterArchetype } from '../types';
import { soundEngine } from '../utils/audio';

export function CompatibilitySection() {
  const [activeType, setActiveType] = useState<PrinterArchetype>('laser');
  const [query, setQuery] = useState('');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ShowroomScene | null>(null);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    if (!mountRef.current) return;
    if (!detectWebGL()) {
      setHasWebGL(false);
      return;
    }
    try {
      sceneRef.current = new ShowroomScene(mountRef.current, activeType);
    } catch {
      setHasWebGL(false);
    }
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setModel(activeType);
  }, [activeType]);

  const activeSpec =
    PRINTER_SHOWROOM_SPECS.find((p) => p.id === activeType) ?? PRINTER_SHOWROOM_SPECS[0];

  const filteredSpecs = PRINTER_SHOWROOM_SPECS.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.connectivity.toLowerCase().includes(q)
    );
  });

  const matchingBrand = query.trim()
    ? MANUFACTURERS.filter((m) => m.toLowerCase().includes(query.trim().toLowerCase()))
    : MANUFACTURERS;

  return (
    <section
      id="compatibility"
      className="relative z-10 bg-white border-t border-[#070E2E]/10 py-24 px-6"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-semibold text-[#0B27E5] mb-2">
            Universal Hardware Compatibility
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
            One platform.
            <br />
            Multiple printers.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#445175] leading-relaxed">
            Inspect original unbranded 3D silhouettes representing the printer classes
            supported through standard Windows drivers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-[#F7F9FF] border border-[#070E2E]/12 rounded-xl overflow-hidden flex flex-col">
            <div className="relative h-[360px] sm:h-[420px] w-full bg-[#EFF4F1]">
              {hasWebGL ? (
                <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
              ) : (
                <div className="w-full h-full flex items-center justify-center ci-grid-bg text-sm text-[#445175]">
                  {activeSpec.name} preview
                </div>
              )}
              <div className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-xs text-[#070E2E] bg-white/92 px-2.5 py-1 rounded border border-[#070E2E]/12 pointer-events-none">
                <Rotate3D size={13} className="text-[#0B27E5]" />
                <span>Drag to rotate model</span>
              </div>
            </div>

            <div className="p-6 border-t border-[#070E2E]/10 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#0B27E5]">{activeSpec.connectivity}</div>
                <h3 className="font-display text-xl font-semibold text-[#070E2E] mt-0.5">
                  {activeSpec.name}
                </h3>
                <p className="text-sm text-[#445175] mt-1 max-w-lg">
                  {activeSpec.description}
                </p>
              </div>
              <div className="text-xs text-[#445175] shrink-0 flex flex-col gap-1">
                <span>Color: {activeSpec.colorSupport ? 'Supported' : 'Mono'}</span>
                <span>Duplex: {activeSpec.duplexSupport ? 'Supported' : 'Single'}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A7065]"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search printer type or brand (e.g. Laser, Epson)"
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F7F9FF] border border-[#070E2E]/15 rounded-lg text-[#070E2E] placeholder:text-[#5A7065]/70"
                aria-label="Search printer compatibility"
              />
            </div>

            <div className="flex flex-col divide-y divide-[#070E2E]/10 border border-[#070E2E]/12 rounded-xl bg-[#F7F9FF] overflow-hidden">
              {filteredSpecs.length > 0 ? (
                filteredSpecs.map((spec) => {
                  const active = spec.id === activeType;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveType(spec.id);
                      }}
                      className={`px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${
                        active ? 'bg-[#EDF2FF]' : 'hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className={`text-sm font-medium ${active ? 'text-[#0B27E5]' : 'text-[#070E2E]'}`}>
                          {spec.name}
                        </div>
                        <div className="text-xs text-[#5A7065] mt-0.5">
                          {spec.typicalUse}
                        </div>
                      </div>
                      <span className="text-xs text-[#5A7065] whitespace-nowrap">
                        {spec.connectivity.split(' · ')[0]}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-5 text-sm text-[#445175]">
                  No archetype matched “{query}”. Compatibility depends on your installed Windows driver rather than brand lock-in.
                </div>
              )}
            </div>

            <div className="pt-2">
              <div className="text-xs font-semibold text-[#070E2E] mb-2">
                Driver-based manufacturer support
              </div>
              <p className="text-xs text-[#445175] leading-relaxed">
                {(matchingBrand.length > 0 ? matchingBrand : MANUFACTURERS).join(' · ')} · Other Windows-compatible printers
              </p>
              <p className="mt-3 text-xs text-[#5A7065] leading-relaxed">
                Note: Compatibility depends on installed Windows drivers and the hardware features reported by each printer. Individual models have not been physically verified as an exhaustive list.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
