'use client';

import { cosineSimilarity, embedText, VECTOR_DIMENSIONS } from '@/lib/ai/vector-store';
import type { CivicReport } from '@/types/civic';

const STORAGE_KEY = 'civiccare_vector_db_v1';

export interface VectorRecord {
  id: string;
  reportNumber: string;
  embedding: number[];
  dimensions: number;
  indexedText: string;
  report: CivicReport;
  storedAt: string;
}

export interface VectorSearchResult {
  report: CivicReport;
  similarity: number;
  record: VectorRecord;
}

function buildIndexText(r: CivicReport): string {
  return [
    r.reportNumber,
    r.category,
    r.subcategory,
    r.area,
    r.priorityLevel,
    r.status,
    r.originalDescription,
    r.translatedDescription,
  ]
    .filter(Boolean)
    .join(' ');
}

function readStore(): Record<string, VectorRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, VectorRecord>;
  } catch {
    return {};
  }
}

function writeStore(records: Record<string, VectorRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertReportVector(report: CivicReport): VectorRecord {
  const store = readStore();
  const indexedText = buildIndexText(report);
  const record: VectorRecord = {
    id: report.id,
    reportNumber: report.reportNumber,
    embedding: embedText(indexedText),
    dimensions: VECTOR_DIMENSIONS,
    indexedText,
    report,
    storedAt: new Date().toISOString(),
  };
  store[report.reportNumber] = record;
  writeStore(store);
  return record;
}

export function syncReportsToVectorStore(reports: CivicReport[]): VectorRecord[] {
  const store = readStore();
  for (const r of reports) {
    const existing = store[r.reportNumber];
    // Preserve local user-submitted non-demo reports if server cold-started without them
    if (!existing || !existing.report.isDemo || r.updatedAt >= existing.report.updatedAt) {
      const indexedText = buildIndexText(r);
      store[r.reportNumber] = {
        id: r.id,
        reportNumber: r.reportNumber,
        embedding: embedText(indexedText),
        dimensions: VECTOR_DIMENSIONS,
        indexedText,
        report: r,
        storedAt: existing?.storedAt ?? new Date().toISOString(),
      };
    }
  }
  writeStore(store);
  return Object.values(store).sort(
    (a, b) => new Date(b.report.createdAt).getTime() - new Date(a.report.createdAt).getTime()
  );
}

export function listVectorRecords(): VectorRecord[] {
  return Object.values(readStore()).sort(
    (a, b) => new Date(b.report.createdAt).getTime() - new Date(a.report.createdAt).getTime()
  );
}

export function semanticVectorSearch(query: string, records: VectorRecord[]): VectorSearchResult[] {
  const q = query.trim();
  if (!q) {
    return records.map((record) => ({ report: record.report, similarity: 1, record }));
  }

  const queryVec = embedText(q);
  const qLower = q.toLowerCase();

  return records
    .map((record) => {
      const cos = cosineSimilarity(queryVec, record.embedding);
      const exactBoost =
        record.reportNumber.toLowerCase().includes(qLower) ||
        record.report.area.toLowerCase().includes(qLower) ||
        record.report.category.toLowerCase().includes(qLower)
          ? 0.35
          : 0;
      const score = Number(Math.min(1, cos + exactBoost).toFixed(4));
      return { report: record.report, similarity: score, record };
    })
    .filter((item) => item.similarity >= 0.12)
    .sort((a, b) => b.similarity - a.similarity);
}

export function clearLocalVectorStore(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
