import { useState } from 'react';
import { USE_CASES } from '../config/siteData';

export function UseCasesSection() {
  const [activeId, setActiveId] = useState(USE_CASES[0].id);
  const current = USE_CASES.find((u) => u.id === activeId) ?? USE_CASES[0];

  return (
    <section
      id="use-cases"
      className="relative z-10 bg-white border-t border-[#070E2E]/10 py-24 px-6"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-semibold text-[#0B27E5] mb-2">Environments</div>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
            Designed for every desk that prints.
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {USE_CASES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`px-4 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                activeId === item.id
                  ? 'bg-[#0B27E5] border-[#0B27E5] text-white'
                  : 'bg-[#F7F9FF] border-[#070E2E]/12 text-[#445175] hover:text-[#070E2E]'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="bg-[#F7F9FF] border border-[#070E2E]/12 rounded-xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="text-xs font-semibold text-[#0B27E5] mb-2">{current.audience}</div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#070E2E]">
              {current.title}
            </h3>
            <p className="mt-4 text-base text-[#445175] leading-relaxed max-w-xl">
              {current.description}
            </p>
          </div>
          <div className="lg:col-span-5 pt-6 lg:pt-0 lg:pl-8 border-t lg:border-t-0 lg:border-l border-[#070E2E]/10 flex flex-col gap-5 text-sm">
            <div>
              <div className="text-xs text-[#5A7065] mb-1">Recommended station setup</div>
              <div className="text-[#070E2E] font-medium">{current.setup}</div>
            </div>
            <div>
              <div className="text-xs text-[#5A7065] mb-1">Operational fit</div>
              <div className="text-[#445175]">{current.volumeNote}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
