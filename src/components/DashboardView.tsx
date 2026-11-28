import {
  AlertTriangle,
  ArrowRight,
  Database,
  FileText,
  MessageSquareText,
  MinusCircle,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  AppView,
  CleanedComment,
  CleaningSummary,
  MonitoringStatus,
  RecommendationItem,
  SentimentLabel,
  SentimentMetrics,
  TopicStat,
  TrendPoint,
} from '../types/sentiment';
import {
  SentimentDistributionChart,
  SentimentTrendChart,
} from './SentimentCharts';

interface DashboardViewProps {
  campaignName: string;
  metrics: SentimentMetrics;
  cleaningSummary: CleaningSummary | null;
  topics: TopicStat[];
  trend: TrendPoint[];
  recommendations: RecommendationItem[];
  comments: CleanedComment[];
  monitoringStatus: MonitoringStatus;
  onNavigate: (view: AppView) => void;
  onFilterNegative: () => void;
}

export function DashboardView({
  campaignName,
  metrics,
  cleaningSummary,
  topics,
  trend,
  recommendations,
  comments,
  monitoringStatus,
  onNavigate,
  onFilterNegative,
}: DashboardViewProps) {
  const formatPct = (val: number) => `${val.toFixed(1).replace('.', ',')}%`;

  const sentimentBadgeStyle = (sentiment: SentimentLabel) => {
    if (sentiment === 'Positif') return 'text-blue-700 bg-blue-50';
    if (sentiment === 'Negatif') return 'text-red-700 bg-red-50';
    return 'text-slate-700 bg-slate-100';
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Analytics
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Objek pantau: <span className="font-semibold text-slate-900">{campaignName}</span>
            {monitoringStatus === 'ended' && (
              <>
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span className="text-slate-700 font-medium">Sesi Pemantauan Diakhiri</span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-blue-50/60 hover:text-blue-700 hover:border-blue-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="w-4 h-4 text-blue-600" />
            Kelola Data Komentar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Lihat Laporan
          </button>
        </div>
      </div>

      {/* Notifikasi Peringatan Sentimen Negatif (> 30%) atau Status Pemantauan Normal */}
      {metrics.total === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <MessageSquareText className="w-8 h-8 text-blue-600 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Belum Ada Komentar yang Dianalisis
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Masukkan komentar publik secara manual, unggah file CSV, atau muat data contoh pada menu Data Komentar untuk memulai analisis sentimen.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('input')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Buka Data Komentar
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : metrics.isNegativeAlert ? (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-red-900">
                Peringatan: Sentimen negatif melebihi batas 30%. Tim Humas perlu melakukan tindak lanjut.
              </h2>
              <p className="text-sm text-red-800 leading-relaxed tabular-nums">
                Persentase sentimen negatif saat ini mencapai{' '}
                <span className="font-semibold">{formatPct(metrics.negatifPct)}</span>{' '}
                ({metrics.negatif} dari {metrics.total} komentar yang berhasil dianalisis).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 lg:pl-4">
            <button
              type="button"
              onClick={onFilterNegative}
              className="px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-red-200 text-red-700 hover:bg-red-100/70 transition-colors whitespace-nowrap cursor-pointer"
            >
              Lihat Komentar Negatif
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="px-3.5 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Susun Laporan Tindak Lanjut
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-blue-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-blue-900">
                Pemantauan Normal
              </h2>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                Sentimen negatif tercatat sebesar{' '}
                <span className="font-semibold text-slate-900">
                  {formatPct(metrics.negatifPct)}
                </span>{' '}
                ({metrics.negatif} dari {metrics.total} komentar teranalisis, berada pada batas 30% atau kurang).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('classification')}
            className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            Lihat Analisis Sentimen &rarr;
          </button>
        </div>
      )}

      {/* 4 Kartu Metrik Utama */}
      {metrics.total > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Jumlah Komentar</span>
                <MessageSquareText className="w-4 h-4 text-blue-600" />
              </div>
              <div className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                {metrics.total}
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                {cleaningSummary
                  ? `${cleaningSummary.totalRaw} mentah · ${cleaningSummary.emptyRemoved + cleaningSummary.duplicateRemoved} dibersihkan`
                  : 'Seluruh komentar teranalisis'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Sentimen Positif</span>
                <ThumbsUp className="w-4 h-4 text-blue-600" />
              </div>
              <div className="font-display text-3xl font-bold text-blue-700 tabular-nums">
                {formatPct(metrics.positifPct)}
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                {metrics.positif} dari {metrics.total} komentar
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Sentimen Netral</span>
                <MinusCircle className="w-4 h-4 text-blue-400" />
              </div>
              <div className="font-display text-3xl font-bold text-slate-800 tabular-nums">
                {formatPct(metrics.netralPct)}
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                {metrics.netral} dari {metrics.total} komentar
              </p>
            </div>

            <div
              className={`rounded-xl p-5 space-y-2 border ${
                metrics.isNegativeAlert
                  ? 'bg-red-50/50 border-red-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-medium">Sentimen Negatif</span>
                <ThumbsDown
                  className={`w-4 h-4 ${
                    metrics.isNegativeAlert ? 'text-red-600' : 'text-slate-400'
                  }`}
                />
              </div>
              <div
                className={`font-display text-3xl font-bold tabular-nums ${
                  metrics.isNegativeAlert ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {formatPct(metrics.negatifPct)}
              </div>
              <p
                className={`text-xs tabular-nums ${
                  metrics.isNegativeAlert ? 'text-red-700 font-medium' : 'text-slate-500'
                }`}
              >
                {metrics.negatif} dari {metrics.total} komentar (batas 30%)
              </p>
            </div>
          </div>

          {/* Grafik Batang & Grafik Lingkaran */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Perkembangan Sentimen
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Grafik batang jumlah komentar Positif, Netral, dan Negatif berdasarkan tanggal
                </p>
              </div>
              <SentimentTrendChart trend={trend} />
            </section>

            <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Perbandingan Sentimen
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Grafik lingkaran proporsi sentimen dari seluruh komentar teranalisis
                </p>
              </div>
              <SentimentDistributionChart metrics={metrics} />
            </section>
          </div>

          {/* Ringkasan Topik Dominan & Rekomendasi */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Topik Dominan
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isu utama yang paling banyak dibahas pada komentar masyarakat
                </p>
              </div>

              <div className="divide-y divide-slate-100">
                {topics.slice(0, 4).map((topic) => (
                  <div key={topic.topic} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {topic.topic}
                      </span>
                      <div className="flex items-center gap-2 text-xs shrink-0 tabular-nums">
                        <span className="text-slate-600">{topic.total} komentar</span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span
                          className={`px-2 py-0.5 rounded font-medium ${sentimentBadgeStyle(
                            topic.dominantSentiment
                          )}`}
                        >
                          {topic.dominantSentiment}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Rekomendasi Tindak Lanjut
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Saran langkah prioritas bagi tim Humas
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {recommendations.slice(0, 2).map((rec, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {rec.title}
                        </h3>
                        <span
                          className={`text-xs font-medium shrink-0 ${
                            rec.priority === 'Tinggi'
                              ? 'text-red-700'
                              : rec.priority === 'Sedang'
                              ? 'text-blue-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {rec.priority}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {rec.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 tabular-nums">
                  {comments.length} komentar bersih tercatat
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap cursor-pointer"
                >
                  Buka Laporan Lengkap
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
