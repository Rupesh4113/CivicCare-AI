import type { CivicCategory, CivicReport, DuplicateCandidate } from '@/types/civic';

/**
 * Haversine distance in meters between two lat/lng coordinates.
 */
export function haversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function tokenJaccard(a: string, b: string): number {
  const tokenize = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );
  const setA = tokenize(a);
  const setB = tokenize(b);
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Finds potential duplicate reports by comparing category, geographic proximity, and description similarity.
 * Never automatically discards a report.
 */
export function detectDuplicateCandidates(params: {
  category: CivicCategory;
  description: string;
  latitude: number;
  longitude: number;
  existingReports: CivicReport[];
  excludeReportId?: string;
}): DuplicateCandidate[] {
  const { category, description, latitude, longitude, existingReports, excludeReportId } = params;

  const candidates: DuplicateCandidate[] = [];

  for (const report of existingReports) {
    if (excludeReportId && report.id === excludeReportId) continue;
    if (report.status === 'Closed') continue;

    const distanceMeters = haversineDistanceMeters(latitude, longitude, report.latitude, report.longitude);
    const sameCategory = report.category === category;
    const textSim = tokenJaccard(description, report.translatedDescription || report.originalDescription);

    // Proximity score: 1.0 at 0m, decays to 0 at 1200m
    const proximityScore = Math.max(0, 1 - distanceMeters / 1200);
    const categoryScore = sameCategory ? 1 : 0.15;

    const similarityScore = Number(
      (categoryScore * 0.45 + proximityScore * 0.35 + textSim * 0.2).toFixed(3)
    );

    if (similarityScore >= 0.52 && distanceMeters <= 1500) {
      candidates.push({
        similarReportId: report.id,
        reportNumber: report.reportNumber,
        category: report.category,
        area: report.area,
        summary: report.translatedDescription || report.originalDescription,
        similarityScore,
        distanceMeters,
        status: report.status,
        corroborationCount: report.corroborationCount,
        reviewStatus: 'pending',
      });
    }
  }

  return candidates.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 5);
}
