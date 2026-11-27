import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  FileImage,
  Loader2,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { DemoPreset, Language, SafetyStatus } from '../types/prescription';
import type { Translations } from '../i18n/translations';

interface UploadedImage {
  previewUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
}

interface PrescriptionInputPanelProps {
  language: Language;
  t: Translations;
  presets: DemoPreset[];
  activePresetId: string | null;
  patientContext: string;
  onPatientContextChange: (value: string) => void;
  uploadedImage: UploadedImage | null;
  onImageSelect: (image: UploadedImage | null) => void;
  onAnalyzeSubmit: () => void;
  onPresetClick: (preset: DemoPreset) => void;
  isLoading: boolean;
  validationError: string | null;
}

function readFileAsImage(file: File): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Could not read selected image file.'));
        return;
      }
      resolve({
        previewUrl: result,
        base64: result,
        mimeType: file.type || 'image/jpeg',
        fileName: file.name,
      });
    };
    reader.onerror = () => reject(new Error('Failed to load image file.'));
    reader.readAsDataURL(file);
  });
}

function PresetRiskIndicator({ status }: { status: SafetyStatus }) {
  if (status === 'RED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>High Risk</span>
      </span>
    );
  }
  if (status === 'AMBER') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Caution</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Safe</span>
    </span>
  );
}

export function PrescriptionInputPanel({
  language,
  t,
  presets,
  activePresetId,
  patientContext,
  onPatientContextChange,
  uploadedImage,
  onImageSelect,
  onAnalyzeSubmit,
  onPresetClick,
  isLoading,
  validationError,
}: PrescriptionInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const isUrdu = language === 'ur';

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFileError(null);
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setFileError(
        isUrdu
          ? 'صرف PNG، JPG یا WEBP تصویر اپ لوڈ کریں۔'
          : 'Please choose a PNG, JPG, or WEBP image file.'
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFileError(
        isUrdu
          ? 'تصویر کا سائز 10 MB سے کم ہونا چاہیے۔'
          : 'Image size must be under 10 MB.'
      );
      return;
    }
    try {
      const img = await readFileAsImage(file);
      onImageSelect(img);
    } catch {
      setFileError('Could not read the selected image.');
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyzeSubmit();
  };

  return (
    <section
      aria-label={t.inputSectionTitle}
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="space-y-6"
    >
      {/* Main Input Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800/90 bg-[#111827] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className={`text-lg font-semibold text-slate-50 ${isUrdu ? 'font-urdu' : ''}`}>
            {t.inputSectionTitle}
          </h2>
        </div>

        {/* Image Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border border-dashed transition-colors ${
            isDragging
              ? 'border-cyan-400 bg-cyan-500/10'
              : 'border-slate-700 bg-[#090D16]/70 hover:border-slate-600'
          }`}
        >
          <input
            ref={fileInputRef}
            id="prescription-file-input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {uploadedImage ? (
            <div className="p-4 space-y-3">
              <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                <img
                  src={uploadedImage.previewUrl}
                  alt="Uploaded prescription preview"
                  referrerPolicy="no-referrer"
                  className="max-h-56 w-full object-contain mx-auto"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2 text-slate-300 truncate max-w-[220px]">
                  <FileImage className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{uploadedImage.fileName}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
                  >
                    {t.changePhoto}
                  </button>
                  <button
                    type="button"
                    onClick={() => onImageSelect(null)}
                    aria-label={t.removePhoto}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-red-500/40 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.removePhoto}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl px-5 py-8 text-center"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/12 border border-cyan-500/25 text-cyan-400">
                <Upload className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className={`text-base font-medium text-slate-100 ${isUrdu ? 'font-urdu' : ''}`}>
                {t.uploadTitle}
              </span>
              <span className={`mt-1.5 text-sm text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
                {t.uploadHint}
              </span>
              <span className="mt-2 text-xs text-slate-500">{t.uploadFormats}</span>
            </button>
          )}
        </div>

        {fileError && (
          <p role="alert" className="text-sm text-red-400">
            {fileError}
          </p>
        )}

        {/* Patient Context Textarea */}
        <div className="space-y-2">
          <label
            htmlFor="patient-context-input"
            className={`block text-sm font-medium text-slate-200 ${isUrdu ? 'font-urdu' : ''}`}
          >
            {t.contextLabel}
          </label>
          <textarea
            id="patient-context-input"
            rows={3}
            value={patientContext}
            onChange={(e) => onPatientContextChange(e.target.value)}
            placeholder={t.contextPlaceholder}
            className={`w-full rounded-xl border border-slate-700/90 bg-[#090D16] px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none transition-colors ${
              isUrdu ? 'font-urdu' : ''
            }`}
          />
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
          >
            {validationError}
          </div>
        )}

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isLoading}
          className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-cyan-500 px-6 py-3 text-base font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>{t.analyzingButton}</span>
            </>
          ) : (
            <>
              <ScanLine className="h-5 w-5" aria-hidden="true" />
              <span>{t.analyzeButton}</span>
            </>
          )}
        </button>
      </form>

      {/* One-Click Demo Presets */}
      <div className="space-y-3">
        <h3 className={`text-sm font-semibold text-slate-300 ${isUrdu ? 'font-urdu' : ''}`}>
          {t.presetsHeading}
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {presets.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isLoading}
                onClick={() => onPresetClick(preset)}
                className={`group w-full rounded-xl border p-4 text-start transition-colors min-h-[44px] disabled:opacity-60 ${
                  isSelected
                    ? 'border-cyan-500/60 bg-cyan-500/8'
                    : 'border-slate-800 bg-[#111827] hover:border-slate-700 hover:bg-[#151E30]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-base font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors ${
                          isUrdu ? 'font-urdu' : ''
                        }`}
                      >
                        {preset.title[language]}
                      </span>
                    </div>
                    <p className={`text-sm text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
                      {preset.subtitle[language]}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="rounded-md border border-cyan-500/35 bg-cyan-500/12 px-2.5 py-0.5 text-xs font-medium text-cyan-300 whitespace-nowrap">
                      {t.trySampleBadge}
                    </span>
                    <PresetRiskIndicator status={preset.expectedRisk} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
