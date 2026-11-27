import type { DemoPreset } from '../types/prescription';

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'antibiotic-combo',
    expectedRisk: 'AMBER',
    title: {
      en: 'Antibiotic + Painkiller Combo',
      ur: 'اینٹی بائیوٹک اور درد کش دوا کا مجموعہ',
    },
    subtitle: {
      en: 'Augmentin 625mg, Brufen 400mg & Risek 20mg for acidity patient',
      ur: 'تیزابیت کے مریض کے لیے آگمنٹن، بروفن اور رائزیک کا روزانہ شیڈول',
    },
    medicationsSummary: 'Augmentin 625mg · Brufen 400mg · Risek 20mg',
    patientContext: {
      en: 'Patient has stomach acidity. Prescription: Augmentin 625mg (1 tablet twice daily after meals), Brufen 400mg (1 tablet thrice daily), Risek 20mg (1 capsule before breakfast).',
      ur: 'مریض کو معدے کی تیزابیت ہے۔ نسخہ: آگمنٹن 625mg (کھانے کے بعد صبح و شام ایک گولی)، بروفن 400mg (دن میں تین بار ایک گولی)، رائزیک 20mg (ناشتے سے پہلے ایک کیپسول)۔',
    },
    clinicalPrompt:
      'Analyze this prescription for a patient who has stomach acidity: Augmentin 625mg (1 tablet twice daily after meals), Brufen 400mg (1 tablet three times daily), and Risek 20mg (1 capsule before breakfast). Check stomach irritation risk from Brufen (Ibuprofen) and reinforce taking Risek before breakfast and Brufen strictly after meals.',
  },
  {
    id: 'dangerous-interaction',
    expectedRisk: 'RED',
    title: {
      en: 'Dangerous Interaction Alert',
      ur: 'خطرناک ادویاتی تعامل کا انتباہ',
    },
    subtitle: {
      en: 'Aspirin 75mg, Ibuprofen 400mg & Warfarin blood thinner check',
      ur: 'اسپرین، بروفن اور وارفیرن کے شدید خطرے کی جانچ',
    },
    medicationsSummary: 'Aspirin 75mg · Ibuprofen 400mg · Warfarin 5mg',
    patientContext: {
      en: 'Prescription: Aspirin 75mg (1 tablet morning after breakfast), Ibuprofen 400mg (1 tablet morning, afternoon & night after meals), and Warfarin 5mg (1 tablet at night).',
      ur: 'نسخہ: اسپرین 75mg (ناشتے کے بعد ایک گولی)، آئبوپروفن 400mg (صبح، دوپہر، رات کھانے کے بعد)، اور وارفیرن 5mg (رات کو ایک گولی)۔',
    },
    clinicalPrompt:
      'Analyze this high-risk medication combination: Aspirin 75mg (1 tablet daily in the morning after meal), Ibuprofen 400mg (1 tablet morning, afternoon, and night after meals), and Warfarin 5mg (1 tablet at night). Highlight the severe RED bleeding and gastrointestinal hemorrhage interaction risk and advise immediate pharmacist/doctor review.',
  },
  {
    id: 'simple-vitamins',
    expectedRisk: 'GREEN',
    title: {
      en: 'Simple Daily Vitamins',
      ur: 'روزانہ کے سادہ وٹامنز',
    },
    subtitle: {
      en: 'Vitamin D3 + Calcium once daily after lunch routine',
      ur: 'دوپہر کے کھانے کے بعد وٹامن ڈی 3 اور کیلشیم کا محفوظ شیڈول',
    },
    medicationsSummary: 'Vitamin D3 2000 IU · Calcium 500mg',
    patientContext: {
      en: 'Supplement plan: Vitamin D3 2000 IU (1 softgel after lunch) and Calcium 500mg (1 tablet after lunch).',
      ur: 'سپلیمنٹ پلان: وٹامن ڈی 3 (دوپہر کے کھانے کے بعد ایک کیپسول) اور کیلشیم 500mg (دوپہر کے کھانے کے بعد ایک گولی)۔',
    },
    clinicalPrompt:
      'Analyze this simple supplement regimen: Vitamin D3 2000 IU (1 softgel once daily after lunch) and Calcium Carbonate 500mg (1 tablet once daily after lunch). Confirm GREEN safe status with zero dangerous interactions and clear afternoon meal instructions.',
  },
];
