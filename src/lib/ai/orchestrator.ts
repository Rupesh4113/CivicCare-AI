import { LOW_CONFIDENCE_THRESHOLD } from '@/lib/constants';
import { calculatePriorityScore, classifyTextToCategory } from '@/lib/ai/classifier';
import { detectDuplicateCandidates } from '@/lib/ai/duplicates';
import { detectLanguage, translateToNormalizedEnglish } from '@/lib/ai/language';
import { analyzeCivicImage } from '@/lib/ai/vision';
import { recommendAuthority } from '@/lib/db/authorities';
import type {
  AgentStepResult,
  CivicCategory,
  CivicReport,
  DuplicateCandidate,
  ImageAnalysisResult,
  PriorityBreakdown,
  RoutingRecommendation,
  SeverityLevel,
  SupportedLanguage,
} from '@/types/civic';

export interface WorkflowAnalysisPayload {
  description: string;
  language?: SupportedLanguage;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  imageBase64?: string;
  latitude: number;
  longitude: number;
  area: string;
  existingReports: CivicReport[];
}

export interface WorkflowAnalysisResponse {
  detectedLanguage: SupportedLanguage;
  translatedDescription: string;
  translationNeedsReview: boolean;
  translationReviewNotice?: string;
  vision: ImageAnalysisResult;
  category: CivicCategory;
  subcategory: string;
  severity: SeverityLevel;
  confidence: number;
  priority: PriorityBreakdown;
  duplicates: DuplicateCandidate[];
  routing: RoutingRecommendation;
  requiresHumanReview: boolean;
  steps: AgentStepResult[];
}

export async function runCivicAgentWorkflow(
  payload: WorkflowAnalysisPayload
): Promise<WorkflowAnalysisResponse> {
  const steps: AgentStepResult[] = [];

  // 1. Language Detection
  const langDetect = detectLanguage(payload.description);
  const effectiveLang = payload.language ?? langDetect.detectedLanguage;
  steps.push({
    agent: 'LanguageDetectionAgent',
    status: 'ok',
    confidence: langDetect.confidence,
    reasoning: `Detected ${langDetect.detectedLanguage} via ${langDetect.method}; active UI language: ${effectiveLang}.`,
    data: langDetect,
    errors: [],
  });

  // 2. Multilingual Text Normalization
  const translation = await translateToNormalizedEnglish(payload.description, effectiveLang);
  steps.push({
    agent: 'MultilingualNormalizationAgent',
    status: translation.needsReview ? 'review_required' : translation.mode === 'external_inference' ? 'ok' : 'fallback',
    confidence: translation.confidence,
    reasoning: translation.needsReview
      ? 'Translation marked for citizen review to avoid silent mistranslation.'
      : 'Normalized English representation ready for classification.',
    data: translation,
    errors: [],
  });

  // 3. Computer Vision Analysis (if image provided, or text-assisted vision gate)
  const vision = await analyzeCivicImage({
    fileName: payload.fileName,
    mimeType: payload.mimeType,
    sizeBytes: payload.sizeBytes,
    imageBase64: payload.imageBase64,
    descriptionHint: translation.translatedText,
  });
  steps.push({
    agent: 'ComputerVisionAgent',
    status: !vision.suitable || vision.requiresConfirmation ? 'review_required' : vision.mode === 'external_inference' ? 'ok' : 'fallback',
    confidence: vision.confidence,
    reasoning: vision.explanation,
    data: { category: vision.categoryPrediction, suitable: vision.suitable, evidence: vision.visibleEvidence },
    errors: vision.rejectionReason ? [vision.rejectionReason] : [],
  });

  // 4. Issue Classification (fuse vision + NLP)
  const textClass = classifyTextToCategory(translation.translatedText);
  const useVision = vision.suitable && vision.confidence >= textClass.confidence;
  const category = useVision ? vision.categoryPrediction : textClass.category;
  const subcategory = useVision ? vision.subcategory : textClass.subcategory;
  const severity = useVision ? vision.severity : textClass.severity;
  const confidence = Number(Math.max(vision.confidence, textClass.confidence).toFixed(3));

  steps.push({
    agent: 'IssueClassificationAgent',
    status: confidence < LOW_CONFIDENCE_THRESHOLD ? 'review_required' : 'ok',
    confidence,
    reasoning: `Fused vision (${vision.confidence}) and text (${textClass.confidence}) into ${category}.`,
    data: { category, subcategory, severity },
    errors: [],
  });

  // 5. Duplicate Detection
  const duplicates = detectDuplicateCandidates({
    category,
    description: translation.translatedText,
    latitude: payload.latitude,
    longitude: payload.longitude,
    existingReports: payload.existingReports,
  });
  steps.push({
    agent: 'DuplicateDetectionAgent',
    status: 'ok',
    confidence: duplicates.length > 0 ? duplicates[0].similarityScore : 0.9,
    reasoning:
      duplicates.length > 0
        ? `Found ${duplicates.length} potential nearby similar report(s) for citizen corroboration.`
        : 'No nearby duplicate candidates detected.',
    data: { count: duplicates.length },
    errors: [],
  });

  // 6. Severity & Priority Scoring (35/25/20/10/10)
  const corroborationCount = duplicates.length > 0 ? duplicates[0].corroborationCount + 1 : 1;
  const priority = calculatePriorityScore({
    category,
    severity,
    description: translation.translatedText,
    corroborationCount,
  });
  steps.push({
    agent: 'PrioritizationAgent',
    status: 'ok',
    confidence: 0.92,
    reasoning: `Priority ${priority.weightedTotal}/100 (${priority.level}) using 35/25/20/10/10 formula.`,
    data: priority,
    errors: [],
  });

  // 7. Jurisdiction & Official Service Routing
  const routing = recommendAuthority(category, severity, payload.area);
  steps.push({
    agent: 'ServiceRoutingAgent',
    status: 'ok',
    confidence: 0.95,
    reasoning: routing.reason,
    data: { authority: routing.primaryAuthority.authorityName, contact: routing.primaryAuthority.contactNumber },
    errors: [],
  });

  const requiresHumanReview =
    confidence < LOW_CONFIDENCE_THRESHOLD || severity === 'Critical' || !vision.suitable;

  return {
    detectedLanguage: langDetect.detectedLanguage,
    translatedDescription: translation.translatedText,
    translationNeedsReview: translation.needsReview,
    translationReviewNotice: translation.reviewNotice,
    vision,
    category,
    subcategory,
    severity,
    confidence,
    priority,
    duplicates,
    routing,
    requiresHumanReview,
    steps,
  };
}

export async function runChatAssistantTurn(params: {
  message: string;
  language: SupportedLanguage;
  area?: string;
  hasImage?: boolean;
  imageBase64?: string;
  existingReports: CivicReport[];
}): Promise<{
  reply: string;
  detectedLanguage: SupportedLanguage;
  recommendedCategory?: CivicCategory;
  priorityScore?: number;
  priorityLevel?: SeverityLevel;
  authorityName?: string;
  authorityContact?: string;
  authorityUrl?: string;
  nextSteps: string[];
}> {
  const { message, language, area = 'Dubai, UAE', hasImage, imageBase64, existingReports } = params;
  const langDetect = detectLanguage(message);
  const translation = await translateToNormalizedEnglish(message, language);
  const textClass = classifyTextToCategory(translation.translatedText);

  let category = textClass.category;
  let severity = textClass.severity;

  if (hasImage && imageBase64) {
    const vision = await analyzeCivicImage({
      imageBase64,
      descriptionHint: translation.translatedText,
    });
    if (vision.suitable && vision.confidence > textClass.confidence) {
      category = vision.categoryPrediction;
      severity = vision.severity;
    }
  }

  const priority = calculatePriorityScore({
    category,
    severity,
    description: translation.translatedText,
  });
  const routing = recommendAuthority(category, severity, area);

  const missingInfo: string[] = [];
  if (message.trim().length < 15) missingInfo.push('a brief description of the hazard');
  if (!hasImage) missingInfo.push('a clear photograph (if safe to take)');
  if (area === 'Dubai, UAE') missingInfo.push('the specific Dubai district or landmark');

  const greetingMap: Record<SupportedLanguage, string> = {
    en: `I analyzed your message as **${category}** (Severity: **${severity}**, Priority: **${priority.weightedTotal}/100**).`,
    ar: `قمت بتحليل رسالتك ضمن فئة **${category}** (الخطورة: **${severity}**، الأولوية: **${priority.weightedTotal}/100**).`,
    hi: `मैंने आपके संदेश का विश्लेषण **${category}** के रूप में किया है (गंभीरता: **${severity}**, प्राथमिकता: **${priority.weightedTotal}/100**)।`,
    ur: `میں نے آپ کے پیغام کا تجزیہ **${category}** کے طور پر کیا ہے (شدت: **${severity}**، ترجیح: **${priority.weightedTotal}/100**).`,
    ml: `നിങ്ങളുടെ സന്ദേശം **${category}** വിഭാഗത്തിൽ വിശകലനം ചെയ്തു (തീവ്രത: **${severity}**, മുൻഗണന: **${priority.weightedTotal}/100**).`,
    fil: `Sinuri ko ang iyong mensahe bilang **${category}** (Lala: **${severity}**, Prayoridad: **${priority.weightedTotal}/100**).`,
  };

  const nextSteps = [
    `Recommended Authority: ${routing.primaryAuthority.authorityName} (${routing.primaryAuthority.contactNumber})`,
    ...(missingInfo.length > 0 ? [`Helpful details to add: ${missingInfo.join(', ')}.`] : []),
    'You can submit this directly in the 3-step Report Issue form to generate a CivicCare tracking ID and copyable official summary.',
  ];

  const reply = `${greetingMap[language] ?? greetingMap.en}\n\n• **Recommended Channel:** ${routing.primaryAuthority.authorityName} (${routing.primaryAuthority.contactNumber})\n• **Official Portal:** ${routing.primaryAuthority.officialUrl}\n${missingInfo.length > 0 ? `• **To improve accuracy, please share:** ${missingInfo.join(', ')}.` : '• **Status:** Ready to create a CivicCare AI report and official referral.'}\n\n*Note: CivicCare AI provides assisted referral guidance, not automatic government submission.*`;

  void existingReports; // available for future conversational duplicate lookup

  return {
    reply,
    detectedLanguage: langDetect.detectedLanguage,
    recommendedCategory: category,
    priorityScore: priority.weightedTotal,
    priorityLevel: priority.level,
    authorityName: routing.primaryAuthority.authorityName,
    authorityContact: routing.primaryAuthority.contactNumber,
    authorityUrl: routing.primaryAuthority.officialUrl,
    nextSteps,
  };
}
