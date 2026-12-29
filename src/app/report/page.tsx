'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Sparkles,
  ThumbsUp,
  Upload,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { DubaiMap } from '@/components/DubaiMap';
import { upsertReportVector } from '@/lib/db/client-vector-store';
import {
  ALLOWED_IMAGE_TYPES,
  CIVIC_CATEGORIES,
  DUBAI_AREAS,
  DUBAI_CENTER,
  LANGUAGES,
  MAX_IMAGE_SIZE_BYTES,
  SEVERITY_LEVELS,
} from '@/lib/constants';
import type {
  CivicCategory,
  CivicReport,
  DuplicateCandidate,
  PriorityBreakdown,
  RoutingRecommendation,
  SeverityLevel,
  SupportedLanguage,
} from '@/types/civic';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function ReportPage() {
  const { language, setLanguage, languageMeta, t } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<{ name: string; type: string; size: number; base64: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 2 AI state
  const [translatedDesc, setTranslatedDesc] = useState('');
  const [translationNeedsReview, setTranslationNeedsReview] = useState(false);
  const [translationNotice, setTranslationNotice] = useState<string | undefined>();
  const [category, setCategory] = useState<CivicCategory>('Road damage and potholes');
  const [subcategory, setSubcategory] = useState('General');
  const [severity, setSeverity] = useState<SeverityLevel>('Medium');
  const [confidence, setConfidence] = useState(0.8);
  const [explanation, setExplanation] = useState('');
  const [visibleEvidence, setVisibleEvidence] = useState<string[]>([]);
  const [limitationsNote, setLimitationsNote] = useState('');
  const [visionSuitable, setVisionSuitable] = useState(true);
  const [visionRejection, setVisionRejection] = useState<string | undefined>();
  const [priority, setPriority] = useState<PriorityBreakdown | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);
  const [supportedExistingId, setSupportedExistingId] = useState<string | undefined>();

  // Step 3 Location & Submission
  const [area, setArea] = useState(DUBAI_AREAS[0].name);
  const [latitude, setLatitude] = useState(DUBAI_CENTER.lat);
  const [longitude, setLongitude] = useState(DUBAI_CENTER.lng);
  const [isAnonymous, setIsAnonymous] = useState(true);

  // Step 4 Result
  const [createdReport, setCreatedReport] = useState<CivicReport | null>(null);
  const [routing, setRouting] = useState<RoutingRecommendation | null>(null);
  const [copied, setCopied] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      setUploadError('Unsupported file format. Please upload JPG, JPEG, PNG, or WEBP.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setUploadError('File exceeds 8 MB maximum size.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageFile({
        name: file.name,
        type: file.type,
        size: file.size,
        base64: String(reader.result ?? ''),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = languageMeta.speechLang;
    recognition.interimResults = false;
    setRecording(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setRecording(false);
      setSpeechSupported(false);
    };
    recognition.onend = () => setRecording(false);
    recognition.start();
  };

  const runAnalysis = async () => {
    setErrorMsg(null);
    if (description.trim().length < 5) {
      setErrorMsg('Please enter at least 5 characters describing the civic issue.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await fetch('/api/ai/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          language,
          fileName: imageFile?.name,
          mimeType: imageFile?.type,
          sizeBytes: imageFile?.size,
          imageBase64: imageFile?.base64,
          latitude,
          longitude,
          area,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      setTranslatedDesc(data.translatedDescription);
      setTranslationNeedsReview(Boolean(data.translationNeedsReview));
      setTranslationNotice(data.translationReviewNotice);
      setCategory(data.category);
      setSubcategory(data.subcategory);
      setSeverity(data.severity);
      setConfidence(data.confidence);
      setExplanation(data.vision?.explanation ?? '');
      setVisibleEvidence(data.vision?.visibleEvidence ?? []);
      setLimitationsNote(data.vision?.limitationsNote ?? '');
      setVisionSuitable(data.vision?.suitable ?? true);
      setVisionRejection(data.vision?.rejectionReason);
      setPriority(data.priority);
      setDuplicates(data.duplicates ?? []);
      setRouting(data.routing);
      setStep(2);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze report');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
      },
      () => {
        setErrorMsg('Location permission declined. You can click on the Dubai map to select the location manually.');
      }
    );
  };

  const handleAreaChange = (newArea: string) => {
    setArea(newArea);
    const found = DUBAI_AREAS.find((a) => a.name === newArea);
    if (found) {
      setLatitude(found.lat);
      setLongitude(found.lng);
    }
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalDescription: description,
          translatedDescription: translatedDesc || description,
          originalLanguage: language,
          category,
          subcategory,
          severity,
          confidenceScore: confidence,
          latitude,
          longitude,
          area,
          imageUrl: imageFile?.base64 ?? null,
          isAnonymous,
          isDemo: false,
          supportExistingReportId: supportedExistingId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      if (data.report) {
        upsertReportVector(data.report);
      }
      setCreatedReport(data.report);
      if (data.routing) setRouting(data.routing);
      setStep(4);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  const buildReportSummaryText = () => {
    if (!createdReport) return '';
    return [
      `CivicCare AI Report Summary (${createdReport.reportNumber})`,
      `Language: ${language.toUpperCase()}`,
      `Category: ${createdReport.category} (${createdReport.subcategory})`,
      `Severity: ${createdReport.severity} | Priority: ${createdReport.priorityLevel} (${createdReport.priorityScore}/100)`,
      `Area: ${createdReport.area}, Dubai, UAE (${createdReport.latitude}, ${createdReport.longitude})`,
      `Original Description: ${createdReport.originalDescription}`,
      `English Summary: ${createdReport.translatedDescription}`,
      routing
        ? `Recommended Authority: ${routing.primaryAuthority.authorityName} (${routing.primaryAuthority.contactNumber})`
        : '',
      'Note: Generated by CivicCare AI for assisted official channel submission.',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopySummary = async () => {
    await navigator.clipboard.writeText(buildReportSummaryText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0B1F3A]">{t.nav.report}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Multilingual AI triage, explainable classification, and verified Dubai authority routing.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`rounded-full px-3 py-1 ${
                step === s
                  ? 'bg-[#0B1F3A] text-white'
                  : step > s
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-600'
              }`}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="civic-card space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-[#0B1F3A]">{t.reportFlow.step1Title}</h2>

          <div>
            <label className="block text-sm font-medium text-slate-700">Report Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm sm:w-64"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">{t.reportFlow.uploadPhoto}</label>
            <p className="mt-0.5 text-xs text-slate-500">{t.reportFlow.photoHint}</p>
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 transition hover:border-teal-500">
              <Upload className="h-7 w-7 text-teal-600" />
              <span className="mt-2 text-sm font-medium text-slate-700">
                {imageFile ? `${imageFile.name} (${Math.round(imageFile.size / 1024)} KB)` : 'Click to select JPG, PNG, or WEBP'}
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
            {uploadError && <p className="mt-2 text-xs text-red-600">{uploadError}</p>}
            {imageFile && (
              <img
                src={imageFile.base64}
                alt="Uploaded civic issue preview"
                className="mt-3 max-h-56 rounded-xl border border-slate-200 object-cover"
              />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-sm font-medium text-slate-700">{t.reportFlow.descriptionLabel}</label>
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  recording ? 'bg-red-600 text-white' : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                }`}
              >
                {recording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {recording ? t.reportFlow.voiceStop : t.reportFlow.voiceStart}
              </button>
            </div>
            {!speechSupported && (
              <p className="mt-1 text-xs text-amber-700">{t.reportFlow.voiceUnavailable}</p>
            )}
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.reportFlow.descriptionPlaceholder}
              className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={analyzing}
            onClick={runAnalysis}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13325c] disabled:opacity-60"
          >
            {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-emerald-400" />}
            {analyzing ? t.reportFlow.analyzing : t.reportFlow.analyzeBtn}
          </button>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="civic-card space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-[#0B1F3A]">{t.reportFlow.step2Title}</h2>

          {!visionSuitable && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <strong>Image Quality Notice:</strong> {visionRejection}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">{t.reportFlow.categoryLabel}</p>
              <p className="mt-1 font-semibold text-[#0B1F3A]">{category}</p>
              <p className="text-xs text-slate-600">{subcategory}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">{t.reportFlow.severityLabel}</p>
              <p className="mt-1 font-semibold text-[#0B1F3A]">{severity}</p>
              {priority && (
                <p className="text-xs text-slate-600">
                  Priority Score: {priority.weightedTotal}/100 ({priority.level})
                </p>
              )}
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">{t.reportFlow.confidenceLabel}</p>
              <p className="mt-1 font-semibold text-[#0B1F3A]">{Math.round(confidence * 100)}%</p>
              {confidence < 0.65 && (
                <p className="text-xs font-medium text-amber-700">Low confidence: confirmation required</p>
              )}
            </div>
          </div>

          {explanation && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-sm text-slate-800">
              <p className="font-semibold text-teal-900">AI Explanation &amp; Visible Evidence</p>
              <p className="mt-1">{explanation}</p>
              {visibleEvidence.length > 0 && (
                <ul className="mt-2 list-inside list-disc text-xs text-slate-700">
                  {visibleEvidence.map((ev) => (
                    <li key={ev}>{ev}</li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-xs text-slate-600">{limitationsNote}</p>
            </div>
          )}

          {translationNeedsReview && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold text-amber-900">{translationNotice}</p>
              <label className="mt-2 block text-xs font-medium text-slate-700">
                Normalized English Summary (Editable — Original text preserved separately)
              </label>
              <textarea
                rows={2}
                value={translatedDesc}
                onChange={(e) => setTranslatedDesc(e.target.value)}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white p-2 text-sm"
              />
            </div>
          )}

          {/* Manual Correction */}
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-[#0B1F3A]">{t.reportFlow.manualCorrection}</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CivicCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {CIVIC_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Severity</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {SEVERITY_LEVELS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Duplicate Detection */}
          {duplicates.length > 0 && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
              <p className="text-sm font-semibold text-indigo-950">{t.reportFlow.duplicateWarning}</p>
              <p className="mt-0.5 text-xs text-indigo-800">
                You may support an existing report instead of creating a duplicate, or continue submitting your own.
              </p>
              <div className="mt-3 space-y-2">
                {duplicates.map((d) => (
                  <div
                    key={d.similarReportId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-white p-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#0B1F3A]">{d.reportNumber}</span> · {d.area} (
                      {d.distanceMeters}m away · {Math.round(d.similarityScore * 100)}% match)
                      <p className="mt-0.5 text-slate-600">{d.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSupportedExistingId(
                          supportedExistingId === d.similarReportId ? undefined : d.similarReportId
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                        supportedExistingId === d.similarReportId
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-100 text-indigo-900 hover:bg-indigo-200'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {t.reportFlow.supportExisting}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-xl bg-[#0B1F3A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#13325c]"
            >
              Continue to Location
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="civic-card space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-[#0B1F3A]">{t.reportFlow.step3Title}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">{t.reportFlow.areaLabel}</label>
              <select
                value={area}
                onChange={(e) => handleAreaChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {DUBAI_AREAS.map((a) => (
                  <option key={a.name} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleUseGeolocation}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-teal-600 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-100"
              >
                <MapPin className="h-4 w-4" />
                {t.reportFlow.useMyLocation}
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-slate-600">
              {t.reportFlow.selectLocation} · Coordinates: {latitude.toFixed(5)}, {longitude.toFixed(5)}
            </p>
            <DubaiMap
              mode="picker"
              latitude={latitude}
              longitude={longitude}
              onSelectLocation={(lat, lng) => {
                setLatitude(lat);
                setLongitude(lng);
              }}
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-600"
            />
            {t.reportFlow.anonymousToggle}
          </label>

          <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
            <p className="font-semibold text-[#0B1F3A]">Report Preview</p>
            <p className="mt-1">
              <strong>Original ({language.toUpperCase()}):</strong> {description}
            </p>
            <p className="mt-1">
              <strong>Normalized English:</strong> {translatedDesc || description}
            </p>
          </div>

          <div className="flex justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
            >
              Back
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {submitting ? t.reportFlow.submitting : t.reportFlow.submitBtn}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Confirmation & Smart Service Routing */}
      {step === 4 && createdReport && (
        <div className="civic-card space-y-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-[#0B1F3A]">{t.reportFlow.successTitle}</h2>
              <p className="text-sm text-slate-600">
                Report ID: <strong className="text-teal-700">{createdReport.reportNumber}</strong> · Priority:{' '}
                <strong>{createdReport.priorityLevel}</strong> ({createdReport.priorityScore}/100)
              </p>
            </div>
          </div>

          {routing && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    Recommended Official Authority
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0B1F3A]">
                    {routing.primaryAuthority.authorityName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Contact: <strong>{routing.primaryAuthority.contactNumber}</strong> · Directory verified:{' '}
                    {routing.primaryAuthority.verifiedAt}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700">{routing.reason}</p>
              <p className="mt-2 text-xs text-slate-600">{routing.primaryAuthority.referralInstructions}</p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13325c]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? t.reportFlow.copied : t.reportFlow.copySummary}
                </button>
                <a
                  href={routing.primaryAuthority.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-600 bg-white px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t.reportFlow.openOfficialChannel}
                </a>
                <a
                  href={`tel:${routing.primaryAuthority.contactNumber.split('/')[0].trim()}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Call {routing.primaryAuthority.contactNumber}
                </a>
              </div>
              <p className="mt-3 text-[11px] text-slate-500">
                If the external portal shows a Cloudflare/firewall block (common with VPNs or outside the UAE), disable your VPN, use the official mobile app, or call{' '}
                <strong>{routing.primaryAuthority.contactNumber}</strong> directly with your copied summary.
              </p>
            </div>
          )}

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            {t.reportFlow.referralDisclaimer}
          </div>
        </div>
      )}
    </div>
  );
}
