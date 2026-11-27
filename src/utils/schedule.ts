import type {
  Language,
  MealInstruction,
  MedicineItem,
  PrescriptionAnalysis,
  SafetyStatus,
  TimeOfDaySchedule,
  TimingSlot,
} from '../types/prescription';

const VALID_SAFETY_STATUSES: ReadonlySet<string> = new Set(['GREEN', 'AMBER', 'RED']);

const VALID_MEAL_INSTRUCTIONS: ReadonlySet<string> = new Set([
  'Before Meal',
  'After Meal',
  'With Water Anytime',
]);

const VALID_TIMINGS: ReadonlySet<string> = new Set([
  'Morning',
  'Afternoon',
  'Night',
  'Morning & Night',
  'Morning, Afternoon & Night',
]);

export function normalizeTiming(rawTiming: unknown): TimingSlot {
  if (typeof rawTiming === 'string') {
    const trimmed = rawTiming.trim();
    if (VALID_TIMINGS.has(trimmed)) {
      return trimmed as TimingSlot;
    }
    const lower = trimmed.toLowerCase();
    const hasMorning = lower.includes('morning') || lower.includes('breakfast');
    const hasAfternoon = lower.includes('afternoon') || lower.includes('lunch') || lower.includes('noon');
    const hasNight = lower.includes('night') || lower.includes('evening') || lower.includes('bedtime') || lower.includes('dinner');

    if (hasMorning && hasAfternoon && hasNight) return 'Morning, Afternoon & Night';
    if (hasMorning && hasNight) return 'Morning & Night';
    if (hasAfternoon && !hasMorning && !hasNight) return 'Afternoon';
    if (hasNight && !hasMorning && !hasAfternoon) return 'Night';
  }
  return 'Morning';
}

export function normalizeMealInstruction(rawMeal: unknown): MealInstruction {
  if (typeof rawMeal === 'string') {
    const trimmed = rawMeal.trim();
    if (VALID_MEAL_INSTRUCTIONS.has(trimmed)) {
      return trimmed as MealInstruction;
    }
    const lower = trimmed.toLowerCase();
    if (lower.includes('before')) return 'Before Meal';
    if (lower.includes('after') || lower.includes('with food') || lower.includes('with meal')) {
      return 'After Meal';
    }
  }
  return 'With Water Anytime';
}

export function normalizeSafetyStatus(rawStatus: unknown): SafetyStatus {
  if (typeof rawStatus === 'string') {
    const upper = rawStatus.trim().toUpperCase();
    if (VALID_SAFETY_STATUSES.has(upper)) {
      return upper as SafetyStatus;
    }
  }
  return 'AMBER';
}

export function normalizeAnalysisResponse(raw: unknown): PrescriptionAnalysis {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;

  const rawMeds = Array.isArray(data.medicines) ? data.medicines : [];
  const medicines: MedicineItem[] = rawMeds
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'Unnamed Medicine',
      purpose: typeof item.purpose === 'string' && item.purpose.trim() ? item.purpose.trim() : 'General prescribed medication',
      dosage: typeof item.dosage === 'string' && item.dosage.trim() ? item.dosage.trim() : '1 Dose',
      timing: normalizeTiming(item.timing),
      meal_instruction: normalizeMealInstruction(item.meal_instruction),
      plain_instruction:
        typeof item.plain_instruction === 'string' && item.plain_instruction.trim()
          ? item.plain_instruction.trim()
          : 'Take as directed by your doctor or pharmacist.',
    }));

  const interaction_warnings = Array.isArray(data.interaction_warnings)
    ? data.interaction_warnings.filter((w): w is string => typeof w === 'string' && w.trim().length > 0).map((w) => w.trim())
    : [];

  const safety_headline =
    typeof data.safety_headline === 'string' && data.safety_headline.trim()
      ? data.safety_headline.trim()
      : 'Prescription decoded. Please verify dosages with your pharmacist.';

  const voice_summary_script =
    typeof data.voice_summary_script === 'string' && data.voice_summary_script.trim()
      ? data.voice_summary_script.trim()
      : safety_headline;

  return {
    safety_status: normalizeSafetyStatus(data.safety_status),
    safety_headline,
    interaction_warnings,
    medicines,
    voice_summary_script,
  };
}

export function groupMedicinesByTimeOfDay(medicines: MedicineItem[]): TimeOfDaySchedule {
  const schedule: TimeOfDaySchedule = {
    morning: [],
    afternoon: [],
    night: [],
  };

  for (const med of medicines) {
    switch (med.timing) {
      case 'Morning':
        schedule.morning.push(med);
        break;
      case 'Afternoon':
        schedule.afternoon.push(med);
        break;
      case 'Night':
        schedule.night.push(med);
        break;
      case 'Morning & Night':
        schedule.morning.push(med);
        schedule.night.push(med);
        break;
      case 'Morning, Afternoon & Night':
        schedule.morning.push(med);
        schedule.afternoon.push(med);
        schedule.night.push(med);
        break;
    }
  }

  return schedule;
}

export function validateAnalyzeRequest(
  hasImage: boolean,
  patientContext: string,
  language: Language
): { valid: boolean; error?: string } {
  if (!hasImage && patientContext.trim().length < 3) {
    return {
      valid: false,
      error:
        language === 'ur'
          ? 'براہ کرم نسخے کی تصویر اپ لوڈ کریں یا نیچے ادویات کی تفصیل درج کریں۔'
          : 'Please upload a prescription photo or enter medication details before checking safety.',
    };
  }
  return { valid: true };
}

export function formatMedicineSummary(medicine: MedicineItem, language: Language): string {
  if (language === 'ur') {
    return `${medicine.name} (${medicine.dosage}) — مقصد: ${medicine.purpose} | وقت: ${medicine.timing} (${medicine.meal_instruction}) | ہدایت: ${medicine.plain_instruction}`;
  }
  return `${medicine.name} (${medicine.dosage}) — Purpose: ${medicine.purpose} | Timing: ${medicine.timing} (${medicine.meal_instruction}) | Guide: ${medicine.plain_instruction}`;
}

export function formatFullPlanSummary(analysis: PrescriptionAnalysis, language: Language): string {
  const header =
    language === 'ur'
      ? `میڈی لینز اے آئی حفاظت کا خلاصہ (${analysis.safety_status}): ${analysis.safety_headline}`
      : `MediLens AI Safety Summary (${analysis.safety_status}): ${analysis.safety_headline}`;

  const warningsSection =
    analysis.interaction_warnings.length > 0
      ? `\n${language === 'ur' ? 'انتباہات:' : 'Warnings:'}\n${analysis.interaction_warnings
          .map((w) => `- ${w}`)
          .join('\n')}`
      : '';

  const medsSection = analysis.medicines
    .map((m, idx) => `${idx + 1}. ${formatMedicineSummary(m, language)}`)
    .join('\n');

  return `${header}${warningsSection}\n\n${medsSection}`.trim();
}
