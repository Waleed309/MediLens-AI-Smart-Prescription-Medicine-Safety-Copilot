import { useState } from 'react';
import { Check, Copy, Pill } from 'lucide-react';
import type { Language, MedicineItem, PrescriptionAnalysis } from '../types/prescription';
import type { Translations } from '../i18n/translations';
import { formatFullPlanSummary, formatMedicineSummary } from '../utils/schedule';

interface MedicineBreakdownListProps {
  analysis: PrescriptionAnalysis;
  language: Language;
  t: Translations;
}

export function MedicineBreakdownList({ analysis, language, t }: MedicineBreakdownListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const isUrdu = language === 'ur';

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore gracefully
    }
  };

  return (
    <section aria-label={t.breakdownHeading} dir={isUrdu ? 'rtl' : 'ltr'} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`text-xl font-bold text-slate-50 ${isUrdu ? 'font-urdu' : ''}`}>
          {t.breakdownHeading}
        </h2>
        <button
          type="button"
          onClick={() => void copyText('full-plan', formatFullPlanSummary(analysis, language))}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-sm font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-200 transition-colors"
        >
          {copiedId === 'full-plan' ? (
            <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
          <span>{copiedId === 'full-plan' ? t.copied : t.copyFullPlan}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {analysis.medicines.map((med: MedicineItem, index: number) => {
          const cardId = `med-${index}`;
          const isCopied = copiedId === cardId;
          return (
            <article
              key={`${med.name}-${index}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#111827] p-5 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400 shrink-0">
                      <Pill className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-50">{med.name}</h3>
                      <p className={`text-sm font-medium text-cyan-300 mt-0.5 ${isUrdu ? 'font-urdu' : ''}`}>
                        {med.purpose}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyText(cardId, formatMedicineSummary(med, language))}
                    aria-label={`${t.copyMedicine} ${med.name}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 transition-colors shrink-0"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isCopied ? t.copied : t.copyMedicine}</span>
                  </button>
                </div>

                <p className={`text-base text-slate-200 leading-relaxed pt-1 ${isUrdu ? 'font-urdu' : ''}`}>
                  {med.plain_instruction}
                </p>
              </div>

              {/* Unboxed typographic metadata footer */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                <span className="font-mono text-slate-200 tabular-nums">{med.dosage}</span>
                <span aria-hidden="true">·</span>
                <span>{t.timingLabels[med.timing]}</span>
                <span aria-hidden="true">·</span>
                <span>{t.mealLabels[med.meal_instruction]}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
