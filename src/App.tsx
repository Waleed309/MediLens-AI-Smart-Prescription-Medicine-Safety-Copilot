import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, RotateCcw, ShieldAlert } from 'lucide-react';
import { Header } from './components/Header';
import { MedicineBreakdownList } from './components/MedicineBreakdownList';
import { PrescriptionInputPanel } from './components/PrescriptionInputPanel';
import { RoutineScheduleGrid } from './components/RoutineScheduleGrid';
import { SafetyBanner } from './components/SafetyBanner';
import { DEMO_PRESETS } from './data/presets';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { TRANSLATIONS } from './i18n/translations';
import type { DemoPreset, Language, PrescriptionAnalysis } from './types/prescription';
import { groupMedicinesByTimeOfDay, validateAnalyzeRequest } from './utils/schedule';

interface UploadedImage {
  previewUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
}

interface LastAnalysisParams {
  imageBase64?: string;
  mimeType?: string;
  patientContext?: string;
  presetId?: string;
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [patientContext, setPatientContext] = useState('');
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<PrescriptionAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastParams, setLastParams] = useState<LastAnalysisParams | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const speech = useSpeechSynthesis();
  const t = TRANSLATIONS[language];
  const isUrdu = language === 'ur';

  const schedule = useMemo(
    () => (analysis ? groupMedicinesByTimeOfDay(analysis.medicines) : null),
    [analysis]
  );

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const runAnalysis = async (params: LastAnalysisParams, targetLang: Language) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    speech.stop();
    setValidationError(null);
    setApiError(null);
    setIsLoading(true);
    setLastParams(params);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          ...params,
          language: targetLang,
        }),
      });

      const payload = (await response.json()) as {
        analysis?: PrescriptionAnalysis;
        error?: string;
      };

      if (!response.ok || !payload.analysis) {
        throw new Error(payload.error || 'Unable to analyze prescription right now.');
      }

      setAnalysis(payload.analysis);
      window.requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Unable to connect to the safety analysis service.';
      setApiError(message);
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const handleAnalyzeSubmit = () => {
    const check = validateAnalyzeRequest(Boolean(uploadedImage), patientContext, language);
    if (!check.valid) {
      setValidationError(check.error ?? null);
      return;
    }

    setActivePresetId(null);
    void runAnalysis(
      {
        imageBase64: uploadedImage?.base64,
        mimeType: uploadedImage?.mimeType,
        patientContext: patientContext.trim(),
      },
      language
    );
  };

  const handlePresetClick = (preset: DemoPreset) => {
    setActivePresetId(preset.id);
    setUploadedImage(null);
    setPatientContext(preset.patientContext[language]);
    void runAnalysis(
      {
        presetId: preset.id,
      },
      language
    );
  };

  const handleLanguageChange = (nextLang: Language) => {
    if (nextLang === language) return;
    speech.stop();
    setLanguage(nextLang);
    setValidationError(null);

    if (activePresetId) {
      const preset = DEMO_PRESETS.find((p) => p.id === activePresetId);
      if (preset) {
        setPatientContext(preset.patientContext[nextLang]);
      }
    }

    if (lastParams && (analysis || isLoading)) {
      void runAnalysis(lastParams, nextLang);
    }
  };

  const handleToggleSpeak = () => {
    if (!analysis) return;
    if (speech.isSpeaking) {
      speech.stop();
    } else {
      speech.speak(analysis.voice_summary_script, language);
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    speech.stop();
    setAnalysis(null);
    setActivePresetId(null);
    setLastParams(null);
    setUploadedImage(null);
    setPatientContext('');
    setValidationError(null);
    setApiError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col">
      <Header language={language} onLanguageChange={handleLanguageChange} t={t} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Subtitle & Mobile Disclaimer */}
        <div
          dir={isUrdu ? 'rtl' : 'ltr'}
          className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-slate-800/70 pb-6"
        >
          <div className="space-y-1.5 max-w-2xl">
            <h1
              className={`text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 text-balance ${
                isUrdu ? 'font-urdu' : ''
              }`}
            >
              {t.subtitle}
            </h1>
            <p className="text-sm text-slate-400 md:hidden">{t.disclaimer}</p>
          </div>
          {(analysis || uploadedImage || patientContext) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] self-start sm:self-auto items-center gap-2 rounded-lg border border-slate-700/90 bg-[#111827] px-3.5 py-2 text-sm font-medium text-slate-200 hover:border-slate-600 hover:text-white transition-colors shrink-0"
            >
              <RotateCcw className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>{t.clearResults}</span>
            </button>
          )}
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Input + Demo Presets */}
          <div className="lg:col-span-5">
            <PrescriptionInputPanel
              language={language}
              t={t}
              presets={DEMO_PRESETS}
              activePresetId={activePresetId}
              patientContext={patientContext}
              onPatientContextChange={(val) => {
                setPatientContext(val);
                if (validationError) setValidationError(null);
              }}
              uploadedImage={uploadedImage}
              onImageSelect={(img) => {
                setUploadedImage(img);
                if (validationError) setValidationError(null);
              }}
              onAnalyzeSubmit={handleAnalyzeSubmit}
              onPresetClick={handlePresetClick}
              isLoading={isLoading}
              validationError={validationError}
            />
          </div>

          {/* Right Column: Results Dashboard */}
          <div ref={resultsRef} className="lg:col-span-7 space-y-6 scroll-mt-24" aria-live="polite">
            {apiError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-500/45 bg-red-950/35 p-5 text-red-100"
              >
                <ShieldAlert className="h-5 w-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold">Analysis Error</p>
                  <p className="text-sm text-red-200/90">{apiError}</p>
                </div>
              </div>
            )}

            {isLoading ? (
              <div
                aria-busy="true"
                dir={isUrdu ? 'rtl' : 'ltr'}
                className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2.5 text-cyan-400 text-sm font-semibold">
                    <span className="h-4 w-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                    <span>{t.loadingTitle}</span>
                  </div>
                  <p className={`text-sm text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
                    {t.loadingBody}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[0, 1, 2].map((slot) => (
                    <div
                      key={slot}
                      className="h-40 rounded-xl border border-slate-800/80 bg-[#090D16]/70 p-4 space-y-3 animate-pulse"
                    >
                      <div className="h-4 w-24 rounded bg-slate-800" />
                      <div className="h-3 w-full rounded bg-slate-800/80" />
                      <div className="h-3 w-4/5 rounded bg-slate-800/60" />
                    </div>
                  ))}
                </div>
              </div>
            ) : analysis && schedule ? (
              <div className="space-y-7">
                <SafetyBanner
                  analysis={analysis}
                  language={language}
                  t={t}
                  isSpeaking={speech.isSpeaking}
                  isSpeechSupported={speech.isSupported}
                  onToggleSpeak={handleToggleSpeak}
                />

                <RoutineScheduleGrid schedule={schedule} language={language} t={t} />

                <MedicineBreakdownList analysis={analysis} language={language} t={t} />
              </div>
            ) : (
              <div
                dir={isUrdu ? 'rtl' : 'ltr'}
                className="rounded-2xl border border-slate-800/90 bg-[#111827] p-8 sm:p-10 text-center space-y-4"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
                  <CalendarClock className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className={`text-xl font-semibold text-slate-100 ${isUrdu ? 'font-urdu' : ''}`}>
                  {t.resultsEmptyTitle}
                </h2>
                <p
                  className={`mx-auto max-w-lg text-base text-slate-400 leading-relaxed ${
                    isUrdu ? 'font-urdu' : ''
                  }`}
                >
                  {t.resultsEmptyBody}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
