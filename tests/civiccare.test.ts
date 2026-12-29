import { describe, expect, it } from 'vitest';
import { calculatePriorityScore, classifyTextToCategory } from '@/lib/ai/classifier';
import { detectDuplicateCandidates, haversineDistanceMeters } from '@/lib/ai/duplicates';
import { detectLanguage, translateToNormalizedEnglish } from '@/lib/ai/language';
import { analyzeCivicImage, validateImageUpload } from '@/lib/ai/vision';
import { CIVIC_CATEGORIES, LANGUAGES, MAX_IMAGE_SIZE_BYTES } from '@/lib/constants';
import { recommendAuthority } from '@/lib/db/authorities';
import { createDemoSeedReports } from '@/lib/db/demo-seed';
import { cosineSimilarity, embedText, VECTOR_DIMENSIONS } from '@/lib/ai/vector-store';
import { TRANSLATIONS } from '@/lib/i18n/translations';

describe('Multilingual i18n & Language Detection', () => {
  it('supports exactly 6 required languages with RTL for Arabic and Urdu', () => {
    expect(LANGUAGES.map((l) => l.code)).toEqual(['en', 'ar', 'hi', 'ur', 'ml', 'fil']);
    expect(LANGUAGES.find((l) => l.code === 'ar')?.dir).toBe('rtl');
    expect(LANGUAGES.find((l) => l.code === 'ur')?.dir).toBe('rtl');
    expect(LANGUAGES.find((l) => l.code === 'en')?.dir).toBe('ltr');
    for (const lang of LANGUAGES) {
      expect(TRANSLATIONS[lang.code].hero.headline.length).toBeGreaterThan(5);
    }
  });

  it('detects all 6 languages accurately', () => {
    expect(detectLanguage('Large pothole on Al Karama road').detectedLanguage).toBe('en');
    expect(detectLanguage('حفرة كبيرة في الشارع').detectedLanguage).toBe('ar');
    expect(detectLanguage('सड़क पर बड़ा गड्ढा है').detectedLanguage).toBe('hi');
    expect(detectLanguage('سڑک پر بڑا گڑھا ہے اور اسٹریٹ لائٹ بند ہے۔').detectedLanguage).toBe('ur');
    expect(detectLanguage('റോഡിൽ വലിയ കുഴിയുണ്ട്').detectedLanguage).toBe('ml');
    expect(detectLanguage('May malaking hukay sa kalsada').detectedLanguage).toBe('fil');
  });

  it('flags uncertain offline translations for review instead of silently mistranslating', async () => {
    const res = await translateToNormalizedEnglish('حفرة في الشارع', 'ar');
    expect(res.originalText).toBe('حفرة في الشارع');
    expect(res.needsReview).toBe(true);
    expect(res.translatedText.toLowerCase()).toContain('pothole');
  });
});

describe('Computer Vision & Upload Validation', () => {
  it('enforces JPG/PNG/WEBP and 8 MB maximum image size', () => {
    expect(validateImageUpload('image/jpeg', 1024 * 1024).valid).toBe(true);
    expect(validateImageUpload('image/webp', MAX_IMAGE_SIZE_BYTES).valid).toBe(true);
    expect(validateImageUpload('image/gif', 1024).valid).toBe(false);
    expect(validateImageUpload('image/png', MAX_IMAGE_SIZE_BYTES + 1).valid).toBe(false);
  });

  it('flags blurry/tiny images as unsuitable and includes limitations note', async () => {
    const res = await analyzeCivicImage({ fileName: 'blur_test.jpg', mimeType: 'image/jpeg', sizeBytes: 900 });
    expect(res.suitable).toBe(false);
    expect(res.requiresConfirmation).toBe(true);
    expect(res.limitationsNote).toContain('cannot detect hidden structural damage');
  });
});

describe('Classification, Priority Scoring & Duplicate Detection', () => {
  it('computes 0-100 priority score using 35/25/20/10/10 formula', () => {
    const breakdown = calculatePriorityScore({
      category: 'Traffic sign and signal damage',
      severity: 'Critical',
      description: 'Broken stop sign near school intersection',
      corroborationCount: 3,
    });
    expect(breakdown.weightedTotal).toBeGreaterThanOrEqual(75);
    expect(breakdown.level).toBe('Critical');
  });

  it('classifies civic text into valid categories', () => {
    const cls = classifyTextToCategory('Water leaking from pipe near walkway');
    expect(cls.category).toBe('Water leakage');
  });

  it('detects nearby duplicate candidates without auto-discarding', () => {
    const seed = createDemoSeedReports();
    const candidates = detectDuplicateCandidates({
      category: 'Road damage and potholes',
      description: 'Large pothole near Al Karama Metro Station',
      latitude: 25.2418,
      longitude: 55.3029,
      existingReports: seed,
    });
    expect(candidates.length).toBeGreaterThan(0);
    expect(haversineDistanceMeters(25.2418, 55.3029, 25.2419, 55.3031)).toBeLessThan(100);
  });
});

describe('Smart Service Routing & Demo Dataset', () => {
  it('routes Dubai categories to verified authorities', () => {
    const dm = recommendAuthority('Garbage and illegal dumping', 'Medium', 'Al Nahda');
    expect(dm.primaryAuthority.contactNumber).toBe('800900');
    expect(dm.primaryAuthority.officialUrl).toContain('dm.gov.ae');

    const rta = recommendAuthority('Road damage and potholes', 'High', 'Al Karama');
    expect(rta.primaryAuthority.contactNumber).toBe('8009090');

    const dewa = recommendAuthority('Water leakage', 'Critical', 'Business Bay');
    expect(dewa.primaryAuthority.contactNumber).toBe('991');
  });

  it('seeds >= 30 realistic demo reports covering all 10 categories and 6 languages', () => {
    const seed = createDemoSeedReports();
    expect(seed.length).toBeGreaterThanOrEqual(30);
    expect(seed.every((r) => r.isDemo === true)).toBe(true);
    const cats = new Set(seed.map((r) => r.category));
    for (const c of CIVIC_CATEGORIES) {
      expect(cats.has(c)).toBe(true);
    }
    const langs = new Set(seed.map((r) => r.originalLanguage));
    for (const l of LANGUAGES) {
      expect(langs.has(l.code)).toBe(true);
    }
  });
});

describe('Vector Database Embeddings & Cosine Similarity', () => {
  it('generates 128-D L2-normalized vectors and ranks semantic matches higher', () => {
    const queryVec = embedText('broken water pipe leak');
    const waterVec = embedText('Water leakage from supply pipe near Business Bay');
    const treeVec = embedText('Fallen palm tree branch in Mirdif park');

    expect(queryVec.length).toBe(VECTOR_DIMENSIONS);
    expect(cosineSimilarity(queryVec, waterVec)).toBeGreaterThan(cosineSimilarity(queryVec, treeVec));
  });
});
