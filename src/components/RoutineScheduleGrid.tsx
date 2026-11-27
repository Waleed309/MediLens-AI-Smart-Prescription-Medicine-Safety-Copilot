import { CloudSun, Droplets, Moon, Sun, Utensils } from 'lucide-react';
import type { Language, MealInstruction, MedicineItem, TimeOfDaySchedule } from '../types/prescription';
import type { Translations } from '../i18n/translations';

interface RoutineScheduleGridProps {
  schedule: TimeOfDaySchedule;
  language: Language;
  t: Translations;
}

function MealBadge({ instruction, label }: { instruction: MealInstruction; label: string }) {
  const isBefore = instruction === 'Before Meal';
  const isAfter = instruction === 'After Meal';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
        isBefore
          ? 'border-amber-500/35 bg-amber-500/12 text-amber-200'
          : isAfter
            ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-200'
            : 'border-cyan-500/35 bg-cyan-500/12 text-cyan-200'
      }`}
    >
      {isBefore || isAfter ? (
        <Utensils className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <Droplets className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}

interface SlotColumnProps {
  title: string;
  windowLabel: string;
  items: MedicineItem[];
  icon: 'morning' | 'afternoon' | 'night';
  t: Translations;
  isUrdu: boolean;
}

function SlotColumn({ title, windowLabel, items, icon, t, isUrdu }: SlotColumnProps) {
  const Icon = icon === 'morning' ? Sun : icon === 'afternoon' ? CloudSun : Moon;
  const iconStyle =
    icon === 'morning'
      ? 'text-amber-300 bg-amber-500/10 border-amber-500/25'
      : icon === 'afternoon'
        ? 'text-cyan-300 bg-cyan-500/10 border-cyan-500/25'
        : 'text-indigo-300 bg-indigo-500/10 border-indigo-500/25';

  return (
    <div className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#111827] overflow-hidden">
      <div className="flex items-center justify-between gap-2.5 border-b border-slate-800/80 px-4 py-3.5">
        <div className="min-w-0">
          <h3
            className={`text-base font-semibold text-slate-50 whitespace-nowrap ${
              isUrdu ? 'font-urdu' : ''
            }`}
          >
            {title}
          </h3>
          <p className={`text-xs text-slate-400 mt-0.5 truncate ${isUrdu ? 'font-urdu' : ''}`}>
            {windowLabel}
          </p>
        </div>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg border shrink-0 ${iconStyle}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 py-8 text-center">
          <p className={`text-sm text-slate-500 ${isUrdu ? 'font-urdu' : ''}`}>{t.noMedsInSlot}</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-800/80">
          {items.map((med, idx) => (
            <li key={`${med.name}-${idx}`} className="px-4 py-4 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="text-base font-semibold text-slate-50 leading-snug">
                  {med.name}
                </span>
                <span className="font-mono text-xs font-medium text-cyan-300 tabular-nums shrink-0">
                  {med.dosage}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <MealBadge
                  instruction={med.meal_instruction}
                  label={t.mealLabels[med.meal_instruction]}
                />
              </div>
              <p className={`text-sm text-slate-300 leading-relaxed ${isUrdu ? 'font-urdu' : ''}`}>
                {med.plain_instruction}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function RoutineScheduleGrid({ schedule, language, t }: RoutineScheduleGridProps) {
  const isUrdu = language === 'ur';

  return (
    <section aria-label={t.routineHeading} dir={isUrdu ? 'rtl' : 'ltr'} className="space-y-4">
      <h2 className={`text-xl font-bold text-slate-50 ${isUrdu ? 'font-urdu' : ''}`}>
        {t.routineHeading}
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SlotColumn
          title={t.morningTitle}
          windowLabel={t.morningWindow}
          items={schedule.morning}
          icon="morning"
          t={t}
          isUrdu={isUrdu}
        />
        <SlotColumn
          title={t.afternoonTitle}
          windowLabel={t.afternoonWindow}
          items={schedule.afternoon}
          icon="afternoon"
          t={t}
          isUrdu={isUrdu}
        />
        <SlotColumn
          title={t.nightTitle}
          windowLabel={t.nightWindow}
          items={schedule.night}
          icon="night"
          t={t}
          isUrdu={isUrdu}
        />
      </div>
    </section>
  );
}
