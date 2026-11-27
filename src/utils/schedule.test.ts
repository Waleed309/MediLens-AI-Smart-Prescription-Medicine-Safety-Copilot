import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFullPlanSummary,
  formatMedicineSummary,
  groupMedicinesByTimeOfDay,
  normalizeAnalysisResponse,
  normalizeMealInstruction,
  normalizeTiming,
  validateAnalyzeRequest,
} from './schedule';
import type { MedicineItem, PrescriptionAnalysis } from '../types/prescription';

test('groupMedicinesByTimeOfDay places medicines into Morning, Afternoon, and Night slots accurately', () => {
  const meds: MedicineItem[] = [
    {
      name: 'Risek 20mg',
      purpose: 'Reduces stomach acid',
      dosage: '1 Capsule',
      timing: 'Morning',
      meal_instruction: 'Before Meal',
      plain_instruction: 'Take 1 capsule before breakfast.',
    },
    {
      name: 'Vitamin D3',
      purpose: 'Bone health',
      dosage: '1 Tablet',
      timing: 'Afternoon',
      meal_instruction: 'After Meal',
      plain_instruction: 'Take 1 tablet after lunch.',
    },
    {
      name: 'Augmentin 625mg',
      purpose: 'Bacterial infection',
      dosage: '1 Tablet',
      timing: 'Morning & Night',
      meal_instruction: 'After Meal',
      plain_instruction: 'Take 1 tablet after breakfast and dinner.',
    },
    {
      name: 'Brufen 400mg',
      purpose: 'Pain & fever',
      dosage: '1 Tablet',
      timing: 'Morning, Afternoon & Night',
      meal_instruction: 'After Meal',
      plain_instruction: 'Take 1 tablet three times a day after food.',
    },
    {
      name: 'Melatonin 3mg',
      purpose: 'Sleep aid',
      dosage: '1 Tablet',
      timing: 'Night',
      meal_instruction: 'With Water Anytime',
      plain_instruction: 'Take before sleep.',
    },
  ];

  const schedule = groupMedicinesByTimeOfDay(meds);

  assert.deepEqual(
    schedule.morning.map((m) => m.name),
    ['Risek 20mg', 'Augmentin 625mg', 'Brufen 400mg']
  );
  assert.deepEqual(
    schedule.afternoon.map((m) => m.name),
    ['Vitamin D3', 'Brufen 400mg']
  );
  assert.deepEqual(
    schedule.night.map((m) => m.name),
    ['Augmentin 625mg', 'Brufen 400mg', 'Melatonin 3mg']
  );
});

test('normalizeTiming and normalizeMealInstruction handle canonical and variant strings', () => {
  assert.equal(normalizeTiming('Morning & Night'), 'Morning & Night');
  assert.equal(normalizeTiming('morning and bedtime'), 'Morning & Night');
  assert.equal(normalizeTiming('after lunch'), 'Afternoon');
  assert.equal(normalizeMealInstruction('Before Meal'), 'Before Meal');
  assert.equal(normalizeMealInstruction('Take with food'), 'After Meal');
  assert.equal(normalizeMealInstruction(undefined), 'With Water Anytime');
});

test('normalizeAnalysisResponse handles partial or unexpected payloads safely', () => {
  const normalized = normalizeAnalysisResponse({
    safety_status: 'red',
    safety_headline: 'High bleeding risk detected',
    interaction_warnings: ['Warfarin + Aspirin increases bleeding risk.', '  '],
    medicines: [
      {
        name: 'Warfarin 5mg',
        purpose: 'Blood thinner',
        dosage: '1 Tablet',
        timing: 'Night',
        meal_instruction: 'With Water Anytime',
        plain_instruction: 'Take at the same time each evening.',
      },
    ],
    voice_summary_script: 'Be very careful with this combination.',
  });

  assert.equal(normalized.safety_status, 'RED');
  assert.equal(normalized.interaction_warnings.length, 1);
  assert.equal(normalized.medicines.length, 1);
  assert.equal(normalized.medicines[0].name, 'Warfarin 5mg');
});

test('validateAnalyzeRequest rejects empty input and accepts image or text', () => {
  const emptyRes = validateAnalyzeRequest(false, '   ', 'en');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.error && emptyRes.error.includes('upload'));

  const emptyUr = validateAnalyzeRequest(false, '', 'ur');
  assert.equal(emptyUr.valid, false);
  assert.ok(emptyUr.error && emptyUr.error.length > 0);

  assert.equal(validateAnalyzeRequest(true, '', 'en').valid, true);
  assert.equal(validateAnalyzeRequest(false, 'Panadol 500mg twice daily', 'en').valid, true);
});

test('formatMedicineSummary and formatFullPlanSummary format readable copyable text', () => {
  const analysis: PrescriptionAnalysis = {
    safety_status: 'GREEN',
    safety_headline: 'Safe daily supplement schedule.',
    interaction_warnings: [],
    medicines: [
      {
        name: 'Vitamin D3',
        purpose: 'Bone support',
        dosage: '1 Softgel',
        timing: 'Afternoon',
        meal_instruction: 'After Meal',
        plain_instruction: 'Take after lunch.',
      },
    ],
    voice_summary_script: 'Take Vitamin D3 after lunch.',
  };

  const single = formatMedicineSummary(analysis.medicines[0], 'en');
  assert.ok(single.includes('Vitamin D3'));
  assert.ok(single.includes('After Meal'));

  const full = formatFullPlanSummary(analysis, 'en');
  assert.ok(full.includes('MediLens AI Safety Summary (GREEN)'));
  assert.ok(full.includes('1. Vitamin D3'));
});
