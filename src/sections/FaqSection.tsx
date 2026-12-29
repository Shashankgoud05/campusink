import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FAQ_ITEMS } from '../config/siteData';
import type { FaqItem } from '../types';

const CATEGORIES: Array<'All' | FaqItem['category']> = [
  'All',
  'General',
  'Setup',
  'Printing',
  'Privacy',
];

export function FaqSection() {
  const [category, setCategory] = useState<'All' | FaqItem['category']>('All');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const visible =
    category === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === category);

  return (
    <section
      id="faq"
      className="relative z-10 bg-[#F7F9FF] border-t border-[#070E2E]/10 py-24 px-6"
    >
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <div className="text-xs font-semibold text-[#0B27E5] mb-2">FAQ</div>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#070E2E] leading-tight">
            Clear answers.
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#0B27E5] border-[#0B27E5] text-white'
                  : 'bg-white border-[#070E2E]/12 text-[#445175] hover:text-[#070E2E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#070E2E]/10 border-t border-b border-[#070E2E]/10">
          {visible.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-base sm:text-lg font-medium text-[#070E2E]">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[#0B27E5] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="pb-5 pr-8 text-sm text-[#445175] leading-relaxed"
                    >
                      {item.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
