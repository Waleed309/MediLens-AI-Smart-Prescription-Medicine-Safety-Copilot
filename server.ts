import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { DEMO_PRESETS } from './src/data/presets';
import { normalizeAnalysisResponse } from './src/utils/schedule';
import type { Language } from './src/types/prescription';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

const SYSTEM_INSTRUCTION = `You are a Senior Clinical Pharmacist at MediLens AI helping patients and elderly family members safely understand prescriptions and medicine packaging.

Your responsibilities:
1. Extract every medication visible in the prescription image and/or described in the text.
2. Evaluate clinical safety carefully, including drug-to-drug interactions, duplicate therapy, and patient conditions (such as high blood pressure, stomach acidity/ulcers, kidney risk, or bleeding risk).
3. Classify overall safety_status strictly as:
   - "RED": Severe or dangerous drug interaction (e.g., Warfarin + Aspirin + NSAID Ibuprofen bleeding risk, contraindicated combinations, or dangerous duplicate dosing).
   - "AMBER": Moderate caution needed (e.g., NSAIDs like Brufen/Ibuprofen for a patient with acidity/gastritis, antibiotics requiring strict spacing or food timing, or blood pressure cautions).
   - "GREEN": Safe routine with no clinically significant interactions (e.g., standard vitamins/supplements).
4. Keep enum fields ("safety_status", "timing", "meal_instruction") strictly in their exact English schema enum strings regardless of the output language.
5. Write all user-facing descriptive fields ("safety_headline", "interaction_warnings", "purpose", "dosage", "plain_instruction", "voice_summary_script") in warm, crystal-clear, elderly-friendly language in the requested target language (either English or Urdu script اردو).
6. For "voice_summary_script", write exactly 3 warm, clear, natural spoken sentences summarizing the daily routine and the most important safety reminder.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    safety_status: {
      type: Type.STRING,
      enum: ['GREEN', 'AMBER', 'RED'],
      description: 'Overall clinical safety status.',
    },
    safety_headline: {
      type: Type.STRING,
      description: 'Short 1-line safety verdict in the selected language.',
    },
    interaction_warnings: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Drug-to-drug, stomach, or blood pressure warnings in the selected language. Empty array if none.',
    },
    medicines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Medicine brand/generic name and strength.' },
          purpose: { type: Type.STRING, description: 'Plain-language reason in selected language.' },
          dosage: { type: Type.STRING, description: 'Clear single-dose amount, e.g. 1 Tablet.' },
          timing: {
            type: Type.STRING,
            enum: [
              'Morning',
              'Afternoon',
              'Night',
              'Morning & Night',
              'Morning, Afternoon & Night',
            ],
          },
          meal_instruction: {
            type: Type.STRING,
            enum: ['Before Meal', 'After Meal', 'With Water Anytime'],
          },
          plain_instruction: {
            type: Type.STRING,
            description: 'One simple sentence explaining how to take this medicine in the selected language.',
          },
        },
        required: ['name', 'purpose', 'dosage', 'timing', 'meal_instruction', 'plain_instruction'],
      },
    },
    voice_summary_script: {
      type: Type.STRING,
      description: 'Warm, clear 3-sentence spoken summary in the selected language explaining the daily routine.',
    },
  },
  required: [
    'safety_status',
    'safety_headline',
    'interaction_warnings',
    'medicines',
    'voice_summary_script',
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const { imageBase64, mimeType, patientContext, presetId, language } = req.body ?? {};
      const targetLang: Language = language === 'ur' ? 'ur' : 'en';
      const languageName = targetLang === 'ur' ? 'Urdu (written in clear natural Urdu script اردو)' : 'Simple English';

      const preset = typeof presetId === 'string'
        ? DEMO_PRESETS.find((p) => p.id === presetId)
        : undefined;

      const cleanContext = typeof patientContext === 'string' ? patientContext.trim() : '';
      const hasImage = typeof imageBase64 === 'string' && imageBase64.trim().length > 0;

      if (!preset && !hasImage && cleanContext.length < 3) {
        return res.status(400).json({
          error:
            targetLang === 'ur'
              ? 'براہ کرم نسخے کی تصویر اپ لوڈ کریں یا ادویات کی تفصیل درج کریں۔'
              : 'Please upload a prescription image or enter medication details.',
        });
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (hasImage) {
        const safeMime = typeof mimeType === 'string' ? mimeType.toLowerCase() : 'image/jpeg';
        if (!ALLOWED_MIME_TYPES.has(safeMime)) {
          return res.status(400).json({
            error: 'Unsupported image format. Please upload a PNG, JPG, or WEBP image.',
          });
        }
        const strippedBase64 = imageBase64.includes(',')
          ? imageBase64.split(',')[1]
          : imageBase64;
        parts.push({
          inlineData: {
            mimeType: safeMime === 'image/jpg' ? 'image/jpeg' : safeMime,
            data: strippedBase64,
          },
        });
      }

      const promptSegments: string[] = [
        `Target output language for all descriptive text: ${languageName}.`,
      ];

      if (preset) {
        promptSegments.push(`Sample Prescription Case (${preset.id}): ${preset.clinicalPrompt}`);
      }
      if (cleanContext) {
        promptSegments.push(`Patient Context / Typed Notes: ${cleanContext}`);
      }
      if (hasImage) {
        promptSegments.push('Please read all visible medicines, strengths, and instructions from the uploaded image carefully.');
      }

      parts.push({ text: promptSegments.join('\n\n') });

      const ai = getGeminiClient();

      let response;
      const maxAttempts = 3;
      let lastErr: unknown;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: { parts },
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              responseMimeType: 'application/json',
              responseSchema: RESPONSE_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          break;
        } catch (err: unknown) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isTransient =
            msg.includes('503') ||
            msg.includes('UNAVAILABLE') ||
            msg.includes('DEADLINE_EXCEEDED') ||
            msg.includes('high demand');
          if (!isTransient || attempt === maxAttempts) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
        }
      }

      if (!response) {
        throw lastErr ?? new Error('No response from clinical analysis model.');
      }

      const rawText = response.text;
      if (!rawText) {
        return res.status(502).json({
          error: 'The clinical analysis service returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(rawText);
      const analysis = normalizeAnalysisResponse(parsed);
      return res.json({ analysis });
    } catch (error: unknown) {
      console.error('Error in /api/analyze:', error);
      let message = error instanceof Error ? error.message : 'Unexpected server error';
      if (message.trim().startsWith('{')) {
        try {
          const parsedErr = JSON.parse(message) as { error?: { message?: string; code?: number } };
          if (parsedErr.error?.message) {
            message = parsedErr.error.message;
          }
        } catch {
          // Keep original message if not JSON
        }
      }
      const status =
        message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('403') || message.includes('PERMISSION_DENIED')
            ? 403
            : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
              ? 429
              : message.includes('503') || message.includes('high demand')
                ? 503
                : 500;

      return res.status(status).json({
        error:
          status === 429
            ? 'Analysis rate limit reached. Please wait a moment and try again.'
            : status === 503
              ? 'The clinical analysis service is temporarily busy. Please try again in a few seconds.'
              : message,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediLens AI server running at http://localhost:${PORT}`);
  });
}

startServer();
