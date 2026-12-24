import type { SupportedLanguage } from '@/types/civic';

export interface LanguageDetectionResult {
  detectedLanguage: SupportedLanguage;
  confidence: number;
  method: string;
}

/**
 * Automatically detects one of the 6 supported languages from Unicode script and lexical cues.
 */
export function detectLanguage(text: string): LanguageDetectionResult {
  const clean = text.trim();
  if (!clean) {
    return { detectedLanguage: 'en', confidence: 0.5, method: 'empty_default' };
  }

  // Malayalam Unicode block: U+0D00–U+0D7F
  if (/[\u0D00-\u0D7F]/.test(clean)) {
    return { detectedLanguage: 'ml', confidence: 0.98, method: 'unicode_malayalam' };
  }

  // Devanagari (Hindi) Unicode block: U+0900–U+097F
  if (/[\u0900-\u097F]/.test(clean)) {
    return { detectedLanguage: 'hi', confidence: 0.97, method: 'unicode_devanagari' };
  }

  // Arabic / Urdu script: U+0600–U+06FF
  if (/[\u0600-\u06FF]/.test(clean)) {
    // Urdu-specific Perso-Arabic letters: ٹ ڈ ڑ ے ں ہ ھ پ چ ژ گ
    if (/[\u0679\u0688\u0691\u06D2\u06BA\u06C1\u06BE\u067E\u0686\u0698\u06AF]/.test(clean)) {
      return { detectedLanguage: 'ur', confidence: 0.94, method: 'unicode_urdu_extended' };
    }
    return { detectedLanguage: 'ar', confidence: 0.92, method: 'unicode_arabic' };
  }

  // Filipino / Tagalog lexical cues
  const filipinoMarkers = /\b(ang|mga|sa|ng|may|malapit|kalsada|tubig|basura|ilaw|sira|barado|baha|puno)\b/i;
  if (filipinoMarkers.test(clean)) {
    return { detectedLanguage: 'fil', confidence: 0.85, method: 'lexical_filipino' };
  }

  return { detectedLanguage: 'en', confidence: 0.88, method: 'latin_default' };
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLanguage: SupportedLanguage;
  targetLanguage: 'en';
  confidence: number;
  needsReview: boolean;
  reviewNotice?: string;
  mode: 'external_inference' | 'local_fallback';
}

const CIVIC_LEXICON: Record<string, string> = {
  // Arabic
  'حفرة': 'pothole',
  'شارع': 'street',
  'الشارع': 'street',
  'مترو': 'metro',
  'نفايات': 'waste',
  'قمامة': 'garbage',
  'ماء': 'water',
  'مياه': 'water',
  'تسرب': 'leakage',
  'إشارة': 'traffic sign',
  'مرور': 'traffic',
  'إنارة': 'streetlight',
  'عمود': 'pole',
  'فيضان': 'flooding',
  'شجرة': 'tree',
  'رصيف': 'sidewalk',
  'مكسورة': 'broken',
  'مكسور': 'broken',
  'رائحة': 'odor',
  // Hindi
  'गड्ढा': 'pothole',
  'सड़क': 'road',
  'कचरा': 'garbage',
  'पानी': 'water',
  'रिसाव': 'leakage',
  'स्ट्रीटलाइट': 'streetlight',
  'बाढ़': 'flooding',
  'नाली': 'drain',
  'पेड़': 'tree',
  'ट्रैफिक': 'traffic',
  'सिग्नल': 'signal',
  'धूल': 'dust',
  'धुआं': 'smoke',
  // Urdu
  'گڑھا': 'pothole',
  'سڑک': 'road',
  'کچرا': 'garbage',
  'پانی': 'water',
  'اسٹریٹ لائٹ': 'streetlight',
  'نالی': 'drain',
  'درخت': 'tree',
  'ٹریفک': 'traffic',
  'بند': 'blocked/off',
  // Malayalam
  'കുഴി': 'pothole',
  'റോഡ്': 'road',
  'മാലിന്യം': 'waste',
  'വെള്ളം': 'water',
  'ചോർച്ച': 'leakage',
  'തെരുവുവിളക്ക്': 'streetlight',
  'മരം': 'tree',
  'ഓട': 'drain',
  // Filipino
  'hukay': 'pothole',
  'kalsada': 'road',
  'basura': 'garbage',
  'tubig': 'water',
  'tagas': 'leak',
  'ilaw': 'streetlight',
  'baha': 'flooding',
  'drainage': 'drainage',
  'barado': 'blocked',
  'puno': 'tree',
  'sanga': 'branch',
  'sira': 'broken',
  'sirang': 'broken',
  'trapiko': 'traffic',
  'bench': 'bench',
};

/**
 * Translates citizen text into normalized English for classification.
 * Uses external inference service when configured, otherwise a transparent lexicon fallback
 * that flags uncertain translations for citizen review instead of silently mistranslating.
 */
export async function translateToNormalizedEnglish(
  text: string,
  sourceLanguage?: SupportedLanguage
): Promise<TranslationResult> {
  const clean = text.trim();
  const detected = sourceLanguage ?? detectLanguage(clean).detectedLanguage;

  if (detected === 'en') {
    return {
      originalText: clean,
      translatedText: clean,
      sourceLanguage: 'en',
      targetLanguage: 'en',
      confidence: 0.99,
      needsReview: false,
      mode: 'local_fallback',
    };
  }

  const inferenceUrl = process.env.AI_INFERENCE_URL;
  const inferenceKey = process.env.AI_INFERENCE_API_KEY;
  if (inferenceUrl && !inferenceUrl.includes('localhost:8000')) {
    try {
      const res = await fetch(`${inferenceUrl.replace(/\/$/, '')}/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(inferenceKey ? { Authorization: `Bearer ${inferenceKey}` } : {}),
        },
        body: JSON.stringify({ text: clean, source_language: detected, target_language: 'en' }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = (await res.json()) as { translated_text?: string; confidence?: number };
        if (data.translated_text) {
          const conf = data.confidence ?? 0.85;
          return {
            originalText: clean,
            translatedText: data.translated_text,
            sourceLanguage: detected,
            targetLanguage: 'en',
            confidence: conf,
            needsReview: conf < 0.75,
            reviewNotice:
              conf < 0.75 ? 'Please review the normalized English translation before submitting.' : undefined,
            mode: 'external_inference',
          };
        }
      }
    } catch {
      // Fall back gracefully
    }
  }

  // Transparent lexicon-assisted normalization fallback
  const matchedTerms: string[] = [];
  for (const [term, enTerm] of Object.entries(CIVIC_LEXICON)) {
    if (clean.toLowerCase().includes(term.toLowerCase())) {
      matchedTerms.push(enTerm);
    }
  }

  const uniqueTerms = Array.from(new Set(matchedTerms));
  const confidence = uniqueTerms.length >= 2 ? 0.72 : uniqueTerms.length === 1 ? 0.58 : 0.42;
  const translatedText =
    uniqueTerms.length > 0
      ? `[Normalized from ${detected.toUpperCase()} · Key terms: ${uniqueTerms.join(', ')}] ${clean}`
      : `[Requires Review · Source ${detected.toUpperCase()}] ${clean}`;

  return {
    originalText: clean,
    translatedText,
    sourceLanguage: detected,
    targetLanguage: 'en',
    confidence,
    needsReview: true,
    reviewNotice:
      'Automatic offline translation is approximate. Please review or edit the English summary if needed; your original description is always preserved.',
    mode: 'local_fallback',
  };
}
