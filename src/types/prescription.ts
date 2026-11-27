export type Language = 'en' | 'ur';

export type SafetyStatus = 'GREEN' | 'AMBER' | 'RED';

export type TimingSlot =
  | 'Morning'
  | 'Afternoon'
  | 'Night'
  | 'Morning & Night'
  | 'Morning, Afternoon & Night';

export type MealInstruction =
  | 'Before Meal'
  | 'After Meal'
  | 'With Water Anytime';

export interface MedicineItem {
  name: string;
  purpose: string;
  dosage: string;
  timing: TimingSlot;
  meal_instruction: MealInstruction;
  plain_instruction: string;
}

export interface PrescriptionAnalysis {
  safety_status: SafetyStatus;
  safety_headline: string;
  interaction_warnings: string[];
  medicines: MedicineItem[];
  voice_summary_script: string;
}

export interface DemoPreset {
  id: 'antibiotic-combo' | 'dangerous-interaction' | 'simple-vitamins';
  expectedRisk: SafetyStatus;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  medicationsSummary: string;
  patientContext: Record<Language, string>;
  clinicalPrompt: string;
}

export interface TimeOfDaySchedule {
  morning: MedicineItem[];
  afternoon: MedicineItem[];
  night: MedicineItem[];
}
