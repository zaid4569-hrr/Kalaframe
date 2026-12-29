'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/data/editorial-content';

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const categories = Array.from(new Set(items.map((i) => i.category)));
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visible =
    selectedCategory === 'All'
      ? items
      : items.filter((i) => i.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {['All', ...categories].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCategory(cat);
              setOpenIndex(0);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === cat
                ? 'bg-[#141413] text-white'
                : 'bg-white border border-[#E6E0D4] text-[#5C5A55] hover:text-[#141413]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[#E6E0D4] rounded-2xl border border-[#E6E0D4] bg-white overflow-hidden">
        {visible.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={faq.question} className="p-5 sm:p-6">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left"
                aria-expanded={isOpen}
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309] block mb-1">
                    {faq.category}
                  </span>
                  <span className="text-base font-semibold text-[#141413]">
                    {faq.question}
                  </span>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#5C5A55] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm text-[#5C5A55] leading-relaxed">
                  {faq.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
