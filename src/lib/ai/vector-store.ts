/**
 * CivicCare AI Lightweight 128-Dimensional Vector Embedding & Cosine Similarity Engine.
 * Works deterministically in both Node.js and browser environments with zero external dependencies.
 */

export const VECTOR_DIMENSIONS = 128;

const CONCEPT_SYNONYMS: Record<string, string[]> = {
  pothole: ['road', 'asphalt', 'pavement', 'crack', 'hole', 'street', 'حفرة', 'गड्ढा', 'കുഴി', 'hukay'],
  garbage: ['trash', 'waste', 'dump', 'bin', 'litter', 'نفايات', 'कचरा', 'മാലിന്യം', 'basura'],
  water: ['leak', 'pipe', 'burst', 'drip', 'flood', 'drain', 'ماء', 'पानी', 'വെള്ളം', 'tubig'],
  light: ['streetlight', 'lamp', 'dark', 'pole', 'bulb', 'إنارة', 'स्ट्रीटलाइट', 'ilaw'],
  traffic: ['sign', 'signal', 'stop', 'crosswalk', 'intersection', 'إشارة', 'ट्रैफिक', 'trapiko'],
  tree: ['branch', 'palm', 'fallen', 'obstruction', 'شجرة', 'पेड़', 'മരം', 'puno'],
  pollution: ['smoke', 'dust', 'odor', 'smell', 'oil', 'رائحة', 'धूल'],
};

function fnv1aHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates an L2-normalized 128-D vector embedding from text using word tokens,
 * multilingual civic concept expansion, and character trigrams.
 */
export function embedText(text: string): number[] {
  const vec = new Array<number>(VECTOR_DIMENSIONS).fill(0);
  const normalized = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .trim();

  if (!normalized) return vec;

  const words = normalized.split(/\s+/).filter(Boolean);

  for (const word of words) {
    // 1. Word-level feature hashing
    const idx = fnv1aHash(word) % VECTOR_DIMENSIONS;
    vec[idx] += 2.0;

    // 2. Multilingual civic concept expansion for cross-lingual semantic recall
    for (const [concept, synonyms] of Object.entries(CONCEPT_SYNONYMS)) {
      if (word === concept || synonyms.some((s) => word.includes(s))) {
        const cIdx = fnv1aHash(`concept:${concept}`) % VECTOR_DIMENSIONS;
        vec[cIdx] += 2.5;
      }
    }

    // 3. Character trigram hashing for fuzzy matching
    if (word.length >= 3) {
      for (let i = 0; i <= word.length - 3; i++) {
        const tri = word.slice(i, i + 3);
        const tIdx = fnv1aHash(`tri:${tri}`) % VECTOR_DIMENSIONS;
        vec[tIdx] += 0.75;
      }
    }
  }

  // L2 normalize to unit vector
  let normSq = 0;
  for (let i = 0; i < VECTOR_DIMENSIONS; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm === 0) return vec;

  return vec.map((v) => Number((v / norm).toFixed(6)));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  return Number(Math.max(0, Math.min(1, dot / denom)).toFixed(4));
}
