import type { Language, MealInstruction, SafetyStatus, TimingSlot } from '../types/prescription';

export interface Translations {
  appName: string;
  subtitle: string;
  disclaimer: string;
  languageEnglish: string;
  languageUrdu: string;
  inputSectionTitle: string;
  uploadTitle: string;
  uploadHint: string;
  uploadFormats: string;
  changePhoto: string;
  removePhoto: string;
  contextLabel: string;
  contextPlaceholder: string;
  analyzeButton: string;
  analyzingButton: string;
  presetsHeading: string;
  trySampleBadge: string;
  resultsEmptyTitle: string;
  resultsEmptyBody: string;
  loadingTitle: string;
  loadingBody: string;
  safetyLabels: Record<SafetyStatus, string>;
  warningsTitle: string;
  noWarningsText: string;
  listenEnglish: string;
  listenUrdu: string;
  stopListening: string;
  voiceNotSupported: string;
  routineHeading: string;
  morningTitle: string;
  morningWindow: string;
  afternoonTitle: string;
  afternoonWindow: string;
  nightTitle: string;
  nightWindow: string;
  noMedsInSlot: string;
  breakdownHeading: string;
  copyMedicine: string;
  copyFullPlan: string;
  copied: string;
  mealLabels: Record<MealInstruction, string>;
  timingLabels: Record<TimingSlot, string>;
  clearResults: string;
  voiceScriptLabel: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'MediLens AI',
    subtitle: 'Turn confusing prescriptions into a safe daily routine',
    disclaimer: 'For guidance only — verify with your pharmacist',
    languageEnglish: 'English',
    languageUrdu: 'Urdu',
    inputSectionTitle: 'Prescription & Context',
    uploadTitle: 'Upload prescription photo or medicine boxes',
    uploadHint: 'Drag and drop an image here, or click to browse from your device',
    uploadFormats: 'Supports PNG, JPG, WEBP up to 10 MB',
    changePhoto: 'Replace photo',
    removePhoto: 'Remove',
    contextLabel: 'Patient notes or typed medicines (optional)',
    contextPlaceholder: 'e.g., Age 62, has high blood pressure and acidity...',
    analyzeButton: 'Decode & Check Safety',
    analyzingButton: 'Checking prescription safety...',
    presetsHeading: 'Quick sample prescriptions',
    trySampleBadge: 'Try Sample',
    resultsEmptyTitle: 'Your daily medicine schedule will appear here',
    resultsEmptyBody:
      'Upload a photo of a handwritten prescription or select a sample case on the left to check drug interactions and generate a clear Morning, Afternoon, and Night plan.',
    loadingTitle: 'Reviewing medicines & checking interactions',
    loadingBody:
      'Our clinical safety check is extracting dosages, meal timing, and potential drug-to-drug cautions.',
    safetyLabels: {
      GREEN: 'Safe Routine',
      AMBER: 'Use Caution',
      RED: 'High-Risk Alert',
    },
    warningsTitle: 'Safety & Interaction Warnings',
    noWarningsText: 'No major drug-to-drug interactions detected for these medicines.',
    listenEnglish: 'Listen in English',
    listenUrdu: 'Listen in Urdu',
    stopListening: 'Stop Audio',
    voiceNotSupported: 'Voice playback is not supported in this browser.',
    routineHeading: 'Daily Routine Schedule',
    morningTitle: 'Morning ☀️',
    morningWindow: 'Breakfast / Early Day',
    afternoonTitle: 'Afternoon 🌤️',
    afternoonWindow: 'Lunch / Midday',
    nightTitle: 'Night 🌙',
    nightWindow: 'Dinner / Bedtime',
    noMedsInSlot: 'No medicines scheduled',
    breakdownHeading: 'Medicine Breakdown',
    copyMedicine: 'Copy',
    copyFullPlan: 'Copy full plan',
    copied: 'Copied',
    mealLabels: {
      'Before Meal': 'Before Meal',
      'After Meal': 'After Meal',
      'With Water Anytime': 'With Water Anytime',
    },
    timingLabels: {
      Morning: 'Morning',
      Afternoon: 'Afternoon',
      Night: 'Night',
      'Morning & Night': 'Morning & Night',
      'Morning, Afternoon & Night': 'Morning, Afternoon & Night',
    },
    clearResults: 'Reset',
    voiceScriptLabel: 'Spoken summary',
  },
  ur: {
    appName: 'MediLens AI',
    subtitle: 'مشکل نسخوں کو آسان اور محفوظ روزانہ شیڈول میں تبدیل کریں',
    disclaimer: 'صرف رہنمائی کے لیے — اپنے فارماسسٹ سے تصدیق ضرور کریں',
    languageEnglish: 'English',
    languageUrdu: 'اردو',
    inputSectionTitle: 'نسخہ اور مریض کی معلومات',
    uploadTitle: 'نسخے کی تصویر یا دوائیوں کے ڈبے اپ لوڈ کریں',
    uploadHint: 'تصویر یہاں چھوڑیں یا اپنے فون یا کمپیوٹر سے منتخب کریں',
    uploadFormats: 'PNG, JPG, WEBP تصاویر (زیادہ سے زیادہ 10 MB)',
    changePhoto: 'تصویر تبدیل کریں',
    removePhoto: 'ہٹائیں',
    contextLabel: 'مریض کی کیفیت یا ادویات کی تفصیل (اختیاری)',
    contextPlaceholder: 'مثال: عمر 62 سال، بلڈ پریشر اور معدے کی تیزابیت کا مسئلہ...',
    analyzeButton: 'نسخہ سمجھیں اور حفاظت چیک کریں',
    analyzingButton: 'ادویات اور حفاظت کا جائزہ لیا جا رہا ہے...',
    presetsHeading: 'نمونہ نسخے آزمائیں',
    trySampleBadge: 'نمونہ آزمائیں',
    resultsEmptyTitle: 'آپ کا روزانہ دوائیوں کا شیڈول یہاں نظر آئے گا',
    resultsEmptyBody:
      'نسخے کی تصویر اپ لوڈ کریں یا بائیں جانب موجود نمونہ نسخوں میں سے کسی ایک پر کلک کریں تاکہ صبح، دوپہر اور رات کا واضح شیڈول تیار ہو سکے۔',
    loadingTitle: 'ادویات اور ممکنہ خطرات کی جانچ جاری ہے',
    loadingBody: 'خوراک، کھانے کے اوقات اور ادویات کے باہمی اثرات کو چیک کیا جا رہا ہے۔',
    safetyLabels: {
      GREEN: 'محفوظ شیڈول',
      AMBER: 'احتیاط ضروری ہے',
      RED: 'شدید خطرہ — فوری توجہ دیں',
    },
    warningsTitle: 'حفاظتی انتباہات اور باہمی اثرات',
    noWarningsText: 'ان ادویات کے درمیان کوئی بڑا خطرناک تعامل نہیں پایا گیا۔',
    listenEnglish: 'انگریزی میں سنیں',
    listenUrdu: 'اردو میں سنیں',
    stopListening: 'آواز بند کریں',
    voiceNotSupported: 'اس براؤزر میں آواز سننے کی سہولت دستیاب نہیں ہے۔',
    routineHeading: 'روزانہ دوائیوں کا شیڈول',
    morningTitle: 'صبح ☀️',
    morningWindow: 'ناشتے کے وقت',
    afternoonTitle: 'دوپہر 🌤️',
    afternoonWindow: 'دوپہر کے کھانے کے وقت',
    nightTitle: 'رات 🌙',
    nightWindow: 'رات کے کھانے یا سونے سے پہلے',
    noMedsInSlot: 'اس وقت کوئی دوا نہیں',
    breakdownHeading: 'ہر دوا کی تفصیل',
    copyMedicine: 'کاپی کریں',
    copyFullPlan: 'مکمل شیڈول کاپی کریں',
    copied: 'کاپی ہو گیا',
    mealLabels: {
      'Before Meal': 'کھانے سے پہلے',
      'After Meal': 'کھانے کے بعد',
      'With Water Anytime': 'پانی کے ساتھ کسی بھی وقت',
    },
    timingLabels: {
      Morning: 'صبح',
      Afternoon: 'دوپہر',
      Night: 'رات',
      'Morning & Night': 'صبح و رات',
      'Morning, Afternoon & Night': 'صبح، دوپہر اور رات',
    },
    clearResults: 'صاف کریں',
    voiceScriptLabel: 'صوتی خلاصہ',
  },
};
