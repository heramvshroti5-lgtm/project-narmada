import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Send } from 'lucide-react';
import {
  findBestConservationAnswer,
  getConservationQaItems,
} from '../data/conservationQa';
import { Language, Translations } from '../i18n/translations';
import { ConservationAnswer, TabId } from '../types/narmada';

interface ConservationAssistantViewProps {
  onScrollToTabSection: (tab: TabId) => void;
  language: Language;
  t: Translations;
}

export const ConservationAssistantView: React.FC<
  ConservationAssistantViewProps
> = ({ onScrollToTabSection, language, t }) => {
  const qaItems = getConservationQaItems(language);
  const [queryInput, setQueryInput] = useState('');
  const [selectedId, setSelectedId] = useState(qaItems[0].id);
  const [customQueryLabel, setCustomQueryLabel] = useState<string | null>(null);

  useEffect(() => {
    setCustomQueryLabel(null);
  }, [language]);

  const activeAnswer: ConservationAnswer =
    qaItems.find((item) => item.id === selectedId) ?? qaItems[0];

  const handleSelectPreset = (item: ConservationAnswer) => {
    setSelectedId(item.id);
    setCustomQueryLabel(null);
    setQueryInput('');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) {
      return;
    }
    const matched = findBestConservationAnswer(trimmed, language);
    setSelectedId(matched.id);
    setCustomQueryLabel(trimmed);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Interactive Q&A Panel */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={t.guide.askPlaceholder}
              aria-label="Ask a conservation question"
              className="flex-1 px-3.5 py-2.5 text-xs bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-[#27272A] rounded-lg text-zinc-900 dark:text-[#F4F4F5] placeholder-zinc-400 dark:placeholder-[#71717A] focus:outline-none focus:border-emerald-600 dark:focus:border-[#10B981]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#09090B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.guide.askBtn}</span>
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-[#27272A]">
            <p className="text-[11px] font-medium text-zinc-500 dark:text-[#71717A] mb-2.5">
              {t.guide.commonQueriesTitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {qaItems.map((item) => {
                const isSelected = activeAnswer.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPreset(item)}
                    className={`text-left px-3 py-2.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/70 dark:bg-[#18181B] border-emerald-500/60 dark:border-[#10B981]/60 text-zinc-900 dark:text-[#F4F4F5] font-medium'
                        : 'bg-zinc-50 dark:bg-[#09090B] border-zinc-200 dark:border-[#27272A] text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-[#F4F4F5] hover:border-zinc-300 dark:hover:border-[#3F3F46]'
                    }`}
                  >
                    {item.question}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-6 space-y-5 transition-colors">
          <div className="pb-4 border-b border-zinc-200 dark:border-[#27272A]">
            <div className="flex items-center gap-2 text-xs text-teal-700 dark:text-[#14B8A6]">
              <span>{activeAnswer.category}</span>
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-[#F4F4F5] mt-1">
              {customQueryLabel ?? activeAnswer.question}
            </h3>
            {customQueryLabel && (
              <p className="text-xs text-zinc-500 dark:text-[#71717A] mt-1">
                {activeAnswer.question}
              </p>
            )}
          </div>

          <p className="text-sm text-zinc-700 dark:text-[#E4E4E7] leading-relaxed">
            {activeAnswer.summary}
          </p>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-zinc-600 dark:text-[#A1A1AA]">
              {t.guide.factorsTitle}
            </h4>
            <ol className="space-y-2.5">
              {activeAnswer.keyPoints.map((point, idx) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-xs text-zinc-700 dark:text-[#D4D4D8] leading-relaxed"
                >
                  <span className="font-mono text-emerald-600 dark:text-[#10B981] tabular-nums shrink-0 mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-xs">
              <span className="font-semibold text-emerald-700 dark:text-[#10B981]">
                {t.guide.recommendedPrefix}{' '}
              </span>
              <span className="text-zinc-700 dark:text-[#D4D4D8]">
                {activeAnswer.actionStep}
              </span>
            </div>

            {activeAnswer.relatedTab && activeAnswer.relatedActionLabel && (
              <button
                type="button"
                onClick={() => onScrollToTabSection(activeAnswer.relatedTab!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-[#18181B] dark:hover:bg-[#27272A] text-zinc-900 dark:text-[#F4F4F5] border border-zinc-200 dark:border-[#27272A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{activeAnswer.relatedActionLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Water Quality Reference Sidebar */}
      <div className="lg:col-span-4 space-y-5">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-[#27272A]">
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
              {t.guide.cpcbTitle}
            </h3>
          </div>
          <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-3 leading-relaxed">
            {t.guide.cpcbSubtitle}
          </p>

          <dl className="mt-4 divide-y divide-zinc-200 dark:divide-[#27272A] text-xs">
            <div className="py-3 flex items-center justify-between gap-2">
              <div>
                <dt className="font-medium text-zinc-900 dark:text-[#F4F4F5]">
                  Dissolved Oxygen (DO)
                </dt>
              </div>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                &gt;= 5.0 mg/L
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-2">
              <div>
                <dt className="font-medium text-zinc-900 dark:text-[#F4F4F5]">
                  BOD (3-day, 27°C)
                </dt>
              </div>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                &lt;= 3.0 mg/L
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-2">
              <div>
                <dt className="font-medium text-zinc-900 dark:text-[#F4F4F5]">
                  pH Balance
                </dt>
              </div>
              <span className="font-mono tabular-nums text-zinc-900 dark:text-[#F4F4F5] font-medium">
                6.5 – 8.5
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-2">
              <div>
                <dt className="font-medium text-zinc-900 dark:text-[#F4F4F5]">
                  Turbidity
                </dt>
              </div>
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 font-medium">
                &lt;= 15 NTU
              </span>
            </div>
          </dl>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272A] rounded-xl p-5 space-y-3 transition-colors">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {t.guide.checklistTitle}
          </h3>
          <ul className="space-y-2 text-xs text-zinc-700 dark:text-[#D4D4D8] leading-relaxed">
            {t.guide.checklistItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
