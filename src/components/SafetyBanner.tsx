import { AlertTriangle, ShieldAlert, ShieldCheck, Square, Volume2 } from 'lucide-react';
import type { Language, PrescriptionAnalysis, SafetyStatus } from '../types/prescription';
import type { Translations } from '../i18n/translations';

interface SafetyBannerProps {
  analysis: PrescriptionAnalysis;
  language: Language;
  t: Translations;
  isSpeaking: boolean;
  isSpeechSupported: boolean;
  onToggleSpeak: () => void;
}

const BANNER_STYLES: Record<
  SafetyStatus,
  {
    container: string;
    badge: string;
    iconColor: string;
  }
> = {
  RED: {
    container: 'border-red-500/45 bg-red-950/35',
    badge: 'border-red-500/40 bg-red-500/15 text-red-200',
    iconColor: 'text-red-400',
  },
  AMBER: {
    container: 'border-amber-500/45 bg-amber-950/30',
    badge: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
    iconColor: 'text-amber-400',
  },
  GREEN: {
    container: 'border-emerald-500/40 bg-emerald-950/30',
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
    iconColor: 'text-emerald-400',
  },
};

function SafetyStatusIcon({ status, className }: { status: SafetyStatus; className: string }) {
  if (status === 'RED') return <ShieldAlert className={className} aria-hidden="true" />;
  if (status === 'AMBER') return <AlertTriangle className={className} aria-hidden="true" />;
  return <ShieldCheck className={className} aria-hidden="true" />;
}

export function SafetyBanner({
  analysis,
  language,
  t,
  isSpeaking,
  isSpeechSupported,
  onToggleSpeak,
}: SafetyBannerProps) {
  const style = BANNER_STYLES[analysis.safety_status];
  const isUrdu = language === 'ur';
  const listenLabel = isSpeaking
    ? t.stopListening
    : isUrdu
      ? t.listenUrdu
      : t.listenEnglish;

  return (
    <section
      aria-label={t.warningsTitle}
      dir={isUrdu ? 'rtl' : 'ltr'}
      data-testid="safety-banner"
      data-safety-status={analysis.safety_status}
      className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${style.container}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 shrink-0">
            <SafetyStatusIcon status={analysis.safety_status} className={`h-7 w-7 ${style.iconColor}`} />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${style.badge}`}
              >
                {t.safetyLabels[analysis.safety_status]}
              </span>
            </div>
            <h2
              className={`text-xl font-bold text-slate-50 leading-snug ${
                isUrdu ? 'font-urdu' : ''
              }`}
            >
              {analysis.safety_headline}
            </h2>
          </div>
        </div>

        {/* Voice Read-Aloud Button */}
        <button
          type="button"
          onClick={onToggleSpeak}
          disabled={!isSpeechSupported}
          title={!isSpeechSupported ? t.voiceNotSupported : undefined}
          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
            isSpeaking
              ? 'border-cyan-400 bg-cyan-500 text-slate-950 hover:bg-cyan-400'
              : 'border-cyan-500/40 bg-cyan-500/12 text-cyan-200 hover:bg-cyan-500/20'
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {isSpeaking ? (
            <Square className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{listenLabel}</span>
        </button>
      </div>

      {/* Interaction Warnings */}
      {analysis.interaction_warnings.length > 0 ? (
        <div className="border-t border-slate-800/70 pt-3.5 space-y-2">
          <h3 className={`text-sm font-semibold text-slate-200 ${isUrdu ? 'font-urdu' : ''}`}>
            {t.warningsTitle}
          </h3>
          <ul className="space-y-2">
            {analysis.interaction_warnings.map((warning, idx) => (
              <li
                key={idx}
                className={`flex items-start gap-2.5 text-base text-slate-100 leading-relaxed ${
                  isUrdu ? 'font-urdu' : ''
                }`}
              >
                <span className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${
                  analysis.safety_status === 'RED' ? 'bg-red-400' : 'bg-amber-400'
                }`} aria-hidden="true" />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className={`border-t border-slate-800/70 pt-3 text-sm text-emerald-200/90 ${isUrdu ? 'font-urdu' : ''}`}>
          {t.noWarningsText}
        </p>
      )}

      {/* Voice summary preview */}
      <div className="border-t border-slate-800/70 pt-3">
        <p className={`text-sm text-slate-300 leading-relaxed ${isUrdu ? 'font-urdu' : ''}`}>
          <span className="font-semibold text-slate-200">{t.voiceScriptLabel}: </span>
          {analysis.voice_summary_script}
        </p>
      </div>
    </section>
  );
}
