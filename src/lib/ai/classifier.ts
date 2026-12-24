import { CIVIC_CATEGORIES, PRIORITY_WEIGHTS } from '@/lib/constants';
import type { CivicCategory, PriorityBreakdown, SeverityLevel } from '@/types/civic';

const SEVERITY_BASE_SCORE: Record<SeverityLevel, number> = {
  Low: 25,
  Medium: 50,
  High: 78,
  Critical: 95,
};

const CATEGORY_SAFETY_BASELINE: Record<CivicCategory, number> = {
  'Traffic sign and signal damage': 90,
  'Road damage and potholes': 80,
  'Broken streetlights': 75,
  'Water leakage': 70,
  'Drainage and flooding': 74,
  'Fallen trees and obstructions': 72,
  'Environmental pollution': 65,
  'Damaged public infrastructure': 55,
  'Garbage and illegal dumping': 48,
  'Other civic issues': 35,
};

const CATEGORY_TIME_SENSITIVITY: Record<CivicCategory, number> = {
  'Traffic sign and signal damage': 95,
  'Water leakage': 88,
  'Drainage and flooding': 85,
  'Broken streetlights': 75,
  'Fallen trees and obstructions': 78,
  'Road damage and potholes': 68,
  'Environmental pollution': 65,
  'Garbage and illegal dumping': 55,
  'Damaged public infrastructure': 45,
  'Other civic issues': 35,
};

export function classifyTextToCategory(translatedText: string): {
  category: CivicCategory;
  subcategory: string;
  confidence: number;
  severity: SeverityLevel;
} {
  const t = translatedText.toLowerCase();

  const rules: Array<{ re: RegExp; cat: CivicCategory; sub: string; sev: SeverityLevel; conf: number }> = [
    { re: /traffic|signal|stop sign|crosswalk|intersection/, cat: 'Traffic sign and signal damage', sub: 'Signal or signage damage', sev: 'Critical', conf: 0.89 },
    { re: /pothole|asphalt|road|pavement|sidewalk|crack/, cat: 'Road damage and potholes', sub: 'Road surface hazard', sev: 'High', conf: 0.87 },
    { re: /water|leak|pipe|burst|irrigation/, cat: 'Water leakage', sub: 'Water supply / pipe leak', sev: 'High', conf: 0.88 },
    { re: /drain|flood|standing water|clog|storm/, cat: 'Drainage and flooding', sub: 'Drainage obstruction', sev: 'High', conf: 0.86 },
    { re: /streetlight|lamp|dark|light pole|unlit/, cat: 'Broken streetlights', sub: 'Lighting outage', sev: 'High', conf: 0.85 },
    { re: /garbage|trash|waste|dump|bin|litter/, cat: 'Garbage and illegal dumping', sub: 'Waste accumulation', sev: 'Medium', conf: 0.88 },
    { re: /tree|branch|palm|obstruction|fallen/, cat: 'Fallen trees and obstructions', sub: 'Pathway obstruction', sev: 'Medium', conf: 0.85 },
    { re: /smoke|dust|odor|smell|oil|pollution/, cat: 'Environmental pollution', sub: 'Environmental hazard', sev: 'Medium', conf: 0.82 },
    { re: /bench|guardrail|fountain|shelter|kiosk|infrastructure/, cat: 'Damaged public infrastructure', sub: 'Public fixture damage', sev: 'Medium', conf: 0.81 },
  ];

  for (const r of rules) {
    if (r.re.test(t)) {
      return { category: r.cat, subcategory: r.sub, confidence: r.conf, severity: r.sev };
    }
  }

  return {
    category: CIVIC_CATEGORIES[9],
    subcategory: 'General civic issue',
    confidence: 0.55,
    severity: 'Low',
  };
}

/**
 * Configurable Priority Scoring Formula:
 * 35% severity + 25% public safety impact + 20% affected community impact + 10% time sensitivity + 10% corroboration
 */
export function calculatePriorityScore(params: {
  category: CivicCategory;
  severity: SeverityLevel;
  description: string;
  corroborationCount?: number;
}): PriorityBreakdown {
  const { category, severity, description, corroborationCount = 1 } = params;
  const descLower = description.toLowerCase();

  const severityScore = SEVERITY_BASE_SCORE[severity];

  // Boost public safety if urgent keywords appear
  const safetyBoost = /school|hospital|highway|elderly|child|spark|wire|live|accident|danger|urgent|خطر|طارئ/.test(descLower) ? 15 : 0;
  const publicSafetyImpact = Math.min(100, (CATEGORY_SAFETY_BASELINE[category] ?? 50) + safetyBoost);

  // Affected community impact based on area/corroboration/publicness
  const communityBoost = /metro|market|park|main street|mosque|mall|bus|station|محطة|حديقة/.test(descLower) ? 20 : 0;
  const affectedCommunityImpact = Math.min(100, 50 + communityBoost + Math.min(25, (corroborationCount - 1) * 8));

  const timeSensitivity = CATEGORY_TIME_SENSITIVITY[category] ?? 50;
  const corroborationScore = Math.min(100, corroborationCount * 20);

  const weightedTotal = Math.round(
    severityScore * PRIORITY_WEIGHTS.severity +
      publicSafetyImpact * PRIORITY_WEIGHTS.publicSafety +
      affectedCommunityImpact * PRIORITY_WEIGHTS.communityImpact +
      timeSensitivity * PRIORITY_WEIGHTS.timeSensitivity +
      corroborationScore * PRIORITY_WEIGHTS.corroboration
  );

  const clamped = Math.max(0, Math.min(100, weightedTotal));
  const level: SeverityLevel =
    clamped >= 75 ? 'Critical' : clamped >= 50 ? 'High' : clamped >= 30 ? 'Medium' : 'Low';

  return {
    severityScore,
    publicSafetyImpact,
    affectedCommunityImpact,
    timeSensitivity,
    corroborationScore,
    weightedTotal: clamped,
    level,
    weights: { ...PRIORITY_WEIGHTS },
    disclaimer: 'Configurable demonstration scoring rules (35/25/20/10/10), not official government standards.',
  };
}
