import { ShieldPlus } from 'lucide-react';
import type { Language } from '../types/prescription';
import type { Translations } from '../i18n/translations';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: Translations;
}

export function Header({ language, onLanguageChange, t }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090D16]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Brand Title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/12 border border-cyan-500/30 text-cyan-400">
            <ShieldPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            {t.appName}
          </span>
        </div>

        {/* Zone 2: Quiet Clinical Disclaimer (desktop) */}
        <p className="hidden md:block text-sm text-slate-400 truncate max-w-md text-center">
          {t.disclaimer}
        </p>

        {/* Zone 3: Language Switcher */}
        <div
          role="group"
          aria-label="Language switcher"
          className="inline-flex items-center rounded-lg border border-slate-800 bg-[#111827] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            aria-pressed={language === 'en'}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('ur')}
            aria-pressed={language === 'ur'}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              language === 'ur'
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            اردو Urdu
          </button>
        </div>
      </div>
    </header>
  );
}
