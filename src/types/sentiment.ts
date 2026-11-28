export type SentimentLabel = 'Positif' | 'Netral' | 'Negatif';

export type AppView = 'dashboard' | 'input' | 'classification' | 'report';

export type MonitoringStatus = 'active' | 'ended';

export interface RawCommentEntry {
  id: string;
  text: string;
  author?: string;
  source?: string;
  date: string;
}

export interface CleanedComment {
  id: string;
  text: string;
  author: string;
  source: string;
  date: string;
  sentiment: SentimentLabel;
  topic: string;
  matchedSignals: string[];
  isManualOverride?: boolean;
}

export interface CleaningSummary {
  totalRaw: number;
  emptyRemoved: number;
  duplicateRemoved: number;
  cleanedTotal: number;
  removedSamples: { reason: 'Kosong' | 'Duplikat'; text: string }[];
  lastCleanedAt: string;
}

export interface SentimentMetrics {
  total: number;
  positif: number;
  netral: number;
  negatif: number;
  positifPct: number;
  netralPct: number;
  negatifPct: number;
  isNegativeAlert: boolean; // true jika negatifPct > 30
}

export interface TopicStat {
  topic: string;
  total: number;
  positif: number;
  netral: number;
  negatif: number;
  dominantSentiment: SentimentLabel;
  sharePct: number;
}

export interface TrendPoint {
  date: string;
  label: string;
  positif: number;
  netral: number;
  negatif: number;
  total: number;
}

export interface RecommendationItem {
  priority: 'Tinggi' | 'Sedang' | 'Rendah';
  title: string;
  description: string;
  actionOwner: string;
}
