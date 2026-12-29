import { useState } from 'react';
import { FEATURES_LIST } from '../config/siteData';
import type { FeatureItem } from '../types';

function FeatureGraphic({ motif }: { motif: FeatureItem['motif'] }) {
  return (
    <svg
      viewBox="0 0 160 88"
      className="w-full h-24"
      fill="none"
      aria-hidden="true"
    >
      <rect x="0.5" y="0.5" width="159" height="87" rx="8" fill="#F7F9FF" stroke="rgba(7,14,46,0.08)" />
      {motif === 'printer' && (
        <>
          <rect x="44" y="28" width="72" height="36" rx="5" fill="#FFFFFF" stroke="#070E2E" strokeWidth="1.6" />
          <rect x="58" y="16" width="44" height="14" rx="2" fill="#0B27E5" />
          <rect x="58" y="52" width="44" height="22" rx="2" fill="#EDF2FF" stroke="#0B27E5" strokeWidth="1.2" />
          <line x1="65" y1="60" x2="95" y2="60" stroke="#070E2E" strokeWidth="2" />
          <line x1="65" y1="66" x2="86" y2="66" stroke="#0B27E5" strokeWidth="2" />
        </>
      )}
      {motif === 'radar' && (
        <>
          <circle cx="80" cy="44" r="28" stroke="#0B27E5" strokeOpacity="0.3" strokeWidth="1.5" />
          <circle cx="80" cy="44" r="18" stroke="#0B27E5" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="80" cy="44" r="5" fill="#0B27E5" />
          <line x1="80" y1="44" x2="104" y2="28" stroke="#07199C" strokeWidth="2" />
        </>
      )}
      {motif === 'qr' && (
        <>
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={56 + c * 17}
                y={20 + r * 17}
                width="12"
                height="12"
                rx="2"
                fill={(r + c) % 2 === 0 ? '#0B27E5' : '#070E2E'}
                fillOpacity={r === 1 && c === 1 ? 0.25 : 0.92}
              />
            ))
          )}
        </>
      )}
      {motif === 'phone' && (
        <>
          <rect x="64" y="14" width="32" height="60" rx="5" fill="#FFFFFF" stroke="#070E2E" strokeWidth="1.8" />
          <rect x="70" y="24" width="20" height="22" rx="2" fill="#EDF2FF" stroke="#0B27E5" strokeWidth="1" />
          <rect x="70" y="52" width="20" height="10" rx="2" fill="#0B27E5" />
        </>
      )}
      {motif === 'stack' && (
        <>
          <rect x="44" y="24" width="38" height="46" rx="3" fill="#EDF2FF" stroke="#0B27E5" strokeWidth="1.4" />
          <rect x="61" y="18" width="38" height="46" rx="3" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.4" />
          <rect x="78" y="26" width="38" height="46" rx="3" fill="#FFFFFF" stroke="#070E2E" strokeWidth="1.4" />
        </>
      )}
      {motif === 'sliders' && (
        <>
          {[28, 44, 60].map((y, idx) => (
            <g key={y}>
              <line x1="36" y1={y} x2="124" y2={y} stroke="#CBDAD1" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx={idx === 1 ? 98 : idx === 0 ? 64 : 112} cy={y} r="5.5" fill={idx === 1 ? '#2563EB' : '#0B27E5'} />
            </g>
          ))}
        </>
      )}
      {motif === 'preview' && (
        <>
          <rect x="52" y="14" width="56" height="60" rx="3" fill="#FFFFFF" stroke="#070E2E" strokeOpacity="0.2" />
          <rect x="58" y="20" width="44" height="48" stroke="#0B27E5" strokeDasharray="3 3" strokeWidth="1.5" />
          <rect x="64" y="28" width="32" height="6" fill="#0B27E5" />
        </>
      )}
      {motif === 'pulse' && (
        <polyline
          points="26,48 54,48 64,26 76,62 88,36 98,48 134,48"
          stroke="#0B27E5"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {motif === 'network' && (
        <>
          <circle cx="42" cy="44" r="8" fill="#0B27E5" />
          <circle cx="80" cy="24" r="8" fill="#2563EB" />
          <circle cx="118" cy="44" r="8" fill="#07199C" />
          <circle cx="80" cy="64" r="6" fill="#445175" />
          <path d="M48 40L74 28M86 28L112 40M48 48L74 60M86 60L112 48" stroke="rgba(7,14,46,0.22)" strokeWidth="1.5" />
        </>
      )}
      {motif === 'timer' && (
        <>
          <circle cx="80" cy="44" r="24" stroke="#DCE6E0" strokeWidth="3" />
          <path d="M80 20A24 24 0 1 1 56 44" stroke="#0B27E5" strokeWidth="3" strokeLinecap="round" />
          <line x1="80" y1="44" x2="80" y2="31" stroke="#070E2E" strokeWidth="2" strokeLinecap="round" />
          <line x1="80" y1="44" x2="92" y2="44" stroke="#0B27E5" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {motif === 'queue' && (
        <>
          <rect x="34" y="22" width="92" height="12" rx="3" fill="#0B27E5" />
          <rect x="34" y="39" width="74" height="12" rx="3" fill="#2563EB" />
          <rect x="34" y="56" width="58" height="12" rx="3" fill="#CBDAD1" />
        </>
      )}
      {motif === 'driver' && (
        <>
          <rect x="52" y="22" width="56" height="44" rx="4" fill="#FFFFFF" stroke="#070E2E" strokeWidth="1.6" />
          <rect x="64" y="34" width="32" height="20" rx="2" fill="#0B27E5" fillOpacity="0.22" stroke="#0B27E5" />
          <path d="M36 36H52M36 52H52M108 36H124M108 52H124" stroke="#0B27E5" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function FeaturesSection() {
  const [selectedId, setSelectedId] = useState(FEATURES_LIST[0].id);
  const active = FEATURES_LIST.find((f) => f.id === selectedId) ?? FEATURES_LIST[0];

  return (
    <section
      id="features"
      className="relative z-10 bg-[#F7F9FF] border-t border-[#070E2E]/10 py-24 px-6"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="max-w-2xl mb-14">
          <div className="text-xs font-semibold text-[#0B27E5] mb-2">Capabilities</div>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
            Everything you need.
            <br />
            Nothing in your way.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#070E2E]/12 rounded-xl p-8 shadow-sm">
            <FeatureGraphic motif={active.motif} />
            <div className="mt-6 text-xs font-mono text-[#0B27E5] tabular-nums">
              {active.number}
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#070E2E] mt-1">
              {active.title}
            </h3>
            <p className="mt-3 text-sm sm:text-base text-[#445175] leading-relaxed">
              {active.summary}
            </p>
            <p className="mt-4 pt-4 border-t border-[#070E2E]/10 text-sm text-[#5A7065] leading-relaxed">
              {active.detail}
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#070E2E]/10 border-t border-b border-[#070E2E]/10">
            {FEATURES_LIST.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full py-5 px-4 text-left flex items-start gap-5 transition-colors ${
                    isSelected
                      ? 'bg-white'
                      : 'hover:bg-white/60'
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums pt-1 shrink-0 ${
                      isSelected ? 'text-[#0B27E5] font-semibold' : 'text-[#5A7065]'
                    }`}
                  >
                    {item.number}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div
                      className={`font-display text-lg font-medium ${
                        isSelected ? 'text-[#070E2E]' : 'text-[#445175]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <p className="text-sm text-[#5A7065] mt-1 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
