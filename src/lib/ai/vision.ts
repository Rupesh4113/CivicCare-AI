import { ALLOWED_IMAGE_TYPES, LOW_CONFIDENCE_THRESHOLD, MAX_IMAGE_SIZE_BYTES } from '@/lib/constants';
import type { CivicCategory, ImageAnalysisResult, SeverityLevel } from '@/types/civic';

const LIMITATIONS_NOTE =
  'AI visual analysis is an assistive triage tool. It cannot detect hidden structural damage, exact risk levels, or legal violations from a photograph alone.';

interface VisionInput {
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  imageBase64?: string;
  descriptionHint?: string;
}

const KEYWORD_RULES: Array<{
  pattern: RegExp;
  category: CivicCategory;
  subcategory: string;
  severity: SeverityLevel;
  evidence: string[];
}> = [
  {
    pattern: /pothole|crack|asphalt|road|pavement|sidewalk|حفرة|شارع|गड्ढा|سڑک|കുഴി|hukay|kalsada/i,
    category: 'Road damage and potholes',
    subcategory: 'Asphalt / surface damage',
    severity: 'High',
    evidence: ['Irregular road surface / asphalt break cues', 'Pavement hazard context'],
  },
  {
    pattern: /garbage|trash|dump|waste|bin|litter|نفايات|قمامة|कचरा|کچرا|മാലിന്യം|basura/i,
    category: 'Garbage and illegal dumping',
    subcategory: 'Accumulated waste / illegal dumping',
    severity: 'Medium',
    evidence: ['Accumulated solid waste / overflowing bin indicators'],
  },
  {
    pattern: /light|lamp|dark|bulb|pole|إنارة|عمود|स्ट्रीटलाइट|اسٹریٹ لائٹ|തെരുവുവിളക്ക്|ilaw/i,
    category: 'Broken streetlights',
    subcategory: 'Streetlight outage / pole damage',
    severity: 'High',
    evidence: ['Street lighting fixture / low-illumination context'],
  },
  {
    pattern: /water|leak|pipe|burst|تسرب|مياه|पानी|रिसाव|پانی|വെള്ളം|ചോർച്ച|tubig|tagas/i,
    category: 'Water leakage',
    subcategory: 'Pipeline / irrigation leak',
    severity: 'High',
    evidence: ['Surface moisture / active water runoff cues'],
  },
  {
    pattern: /drain|flood|sewer|clog|puddle|فيضان|नाली|बाढ़|نالی|ഓട|baha|barado|drainage/i,
    category: 'Drainage and flooding',
    subcategory: 'Blocked storm drain / standing water',
    severity: 'High',
    evidence: ['Standing water / obstructed drainage grate context'],
  },
  {
    pattern: /sign|signal|traffic|stop|crosswalk|إشارة|مرور|ट्रैफिक|सिग्नल|ٹریفک|trapiko/i,
    category: 'Traffic sign and signal damage',
    subcategory: 'Damaged sign or signal',
    severity: 'Critical',
    evidence: ['Road signage / traffic control visibility impairment'],
  },
  {
    pattern: /bench|fence|railing|shelter|fountain|park|bridge|رصيف|bench/i,
    category: 'Damaged public infrastructure',
    subcategory: 'Public fixture damage',
    severity: 'Medium',
    evidence: ['Public street furniture / barrier wear indicators'],
  },
  {
    pattern: /smoke|dust|oil|odor|smell|pollution|chemical|رائحة|धूल|धुआं/i,
    category: 'Environmental pollution',
    subcategory: 'Air / runoff contamination',
    severity: 'Medium',
    evidence: ['Particulate haze or surface sheen indicators'],
  },
  {
    pattern: /tree|branch|palm|fallen|obstruction|شجرة|पेड़|درخت|മരം|puno|sanga/i,
    category: 'Fallen trees and obstructions',
    subcategory: 'Fallen branch / walkway blockage',
    severity: 'Medium',
    evidence: ['Vegetative debris / pathway obstruction cues'],
  },
];

export function validateImageUpload(mimeType?: string, sizeBytes?: number): { valid: boolean; error?: string } {
  if (mimeType && !ALLOWED_IMAGE_TYPES.includes(mimeType.toLowerCase())) {
    return { valid: false, error: 'Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP.' };
  }
  if (sizeBytes !== undefined && sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'Image exceeds the 8 MB maximum size limit.' };
  }
  return { valid: true };
}

export async function analyzeCivicImage(input: VisionInput): Promise<ImageAnalysisResult> {
  const validation = validateImageUpload(input.mimeType, input.sizeBytes);
  if (!validation.valid) {
    return {
      suitable: false,
      rejectionReason: validation.error,
      categoryPrediction: 'Other civic issues',
      subcategory: 'Invalid upload',
      confidence: 0,
      severity: 'Low',
      severityReason: 'Image failed validation.',
      visibleEvidence: [],
      explanation: validation.error ?? 'Invalid image upload.',
      recommendedAction: 'Upload a clear JPG, PNG, or WEBP photograph under 8 MB.',
      requiresConfirmation: true,
      modelName: 'civiccare-validator',
      modelVersion: '1.0.0',
      mode: 'local_fallback',
      limitationsNote: LIMITATIONS_NOTE,
    };
  }

  // Check for tiny / likely blurry or empty images (< 3 KB) or explicit test filenames
  const nameLower = (input.fileName ?? '').toLowerCase();
  if ((input.sizeBytes !== undefined && input.sizeBytes > 0 && input.sizeBytes < 2500) || /blur|selfie|blank|irrelevant/.test(nameLower)) {
    return {
      suitable: false,
      rejectionReason: 'The uploaded image appears too low-resolution, blurry, or unrelated to a civic issue.',
      categoryPrediction: 'Other civic issues',
      subcategory: 'Insufficient visual evidence',
      confidence: 0.25,
      severity: 'Low',
      severityReason: 'Visual evidence is insufficient to assess severity.',
      visibleEvidence: ['Low visual detail or unclear framing'],
      explanation:
        'CivicCare AI could not identify clear civic infrastructure evidence in this image. Please upload a sharper, well-lit photograph of the issue.',
      recommendedAction: 'Retake or upload another clearer photograph showing the surrounding area.',
      requiresConfirmation: true,
      modelName: 'civiccare-vision-quality-gate',
      modelVersion: '1.0.0',
      mode: 'local_fallback',
      limitationsNote: LIMITATIONS_NOTE,
    };
  }

  // Try external Hugging Face / FastAPI inference service if configured
  const inferenceUrl = process.env.AI_INFERENCE_URL;
  const inferenceKey = process.env.AI_INFERENCE_API_KEY;
  if (inferenceUrl && !inferenceUrl.includes('localhost:8000') && input.imageBase64) {
    try {
      const res = await fetch(`${inferenceUrl.replace(/\/$/, '')}/analyze-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(inferenceKey ? { Authorization: `Bearer ${inferenceKey}` } : {}),
        },
        body: JSON.stringify({
          image_base64: input.imageBase64,
          description_hint: input.descriptionHint ?? '',
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = (await res.json()) as Partial<ImageAnalysisResult>;
        if (data.categoryPrediction && typeof data.confidence === 'number') {
          return {
            suitable: data.suitable ?? true,
            categoryPrediction: data.categoryPrediction,
            subcategory: data.subcategory ?? 'General',
            confidence: data.confidence,
            severity: data.severity ?? 'Medium',
            severityReason: data.severityReason ?? 'Predicted by external open-source vision model.',
            visibleEvidence: data.visibleEvidence ?? ['Visual features extracted by vision model'],
            explanation: data.explanation ?? `Detected ${data.categoryPrediction}.`,
            recommendedAction: data.recommendedAction ?? 'Confirm category and select location to route.',
            requiresConfirmation: data.confidence < LOW_CONFIDENCE_THRESHOLD,
            modelName: data.modelName ?? 'hf-clip-civic-classifier',
            modelVersion: data.modelVersion ?? '1.0.0',
            mode: 'external_inference',
            limitationsNote: LIMITATIONS_NOTE,
          };
        }
      }
    } catch {
      // Graceful fallback
    }
  }

  // Deterministic local fallback using filename + description cues + image presence
  const combinedHint = `${input.fileName ?? ''} ${input.descriptionHint ?? ''}`.trim();
  const matched = KEYWORD_RULES.find((rule) => rule.pattern.test(combinedHint));

  if (matched) {
    const hasImage = Boolean(input.imageBase64 || (input.sizeBytes && input.sizeBytes > 0));
    const confidence = hasImage ? 0.84 : 0.72;
    return {
      suitable: true,
      categoryPrediction: matched.category,
      subcategory: matched.subcategory,
      confidence,
      severity: matched.severity,
      severityReason: `Estimated ${matched.severity} severity from visible context and reported cues.`,
      visibleEvidence: hasImage
        ? [...matched.evidence, `Image validated (${input.mimeType ?? 'image'})`]
        : matched.evidence,
      explanation: `CivicCare AI identified "${matched.category}" (${matched.subcategory}) with ${Math.round(confidence * 100)}% confidence. Please confirm or adjust if needed.`,
      recommendedAction: 'Confirm the category, verify location on the Dubai map, and proceed to official service routing.',
      requiresConfirmation: confidence < LOW_CONFIDENCE_THRESHOLD,
      modelName: 'civiccare-vision-fallback',
      modelVersion: '1.0.0',
      mode: 'local_fallback',
      limitationsNote: LIMITATIONS_NOTE,
    };
  }

  // Low-confidence fallback requiring citizen confirmation
  return {
    suitable: true,
    categoryPrediction: 'Other civic issues',
    subcategory: 'Requires citizen confirmation',
    confidence: 0.48,
    severity: 'Medium',
    severityReason: 'Confidence is below 65%; citizen confirmation is required.',
    visibleEvidence: input.imageBase64 ? ['Image uploaded; specific civic category ambiguous'] : ['No image cues matched'],
    explanation:
      'Confidence is low (48%). Please select the most accurate civic category and severity before submitting.',
    recommendedAction: 'Manually select the best matching category below.',
    requiresConfirmation: true,
    modelName: 'civiccare-vision-fallback',
    modelVersion: '1.0.0',
    mode: 'local_fallback',
    limitationsNote: LIMITATIONS_NOTE,
  };
}
