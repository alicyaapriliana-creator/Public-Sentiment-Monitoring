import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  CleanedComment,
  CleaningSummary,
  MonitoringStatus,
  RecommendationItem,
  SentimentMetrics,
  TopicStat,
  TrendPoint,
} from '../types/sentiment';

interface ReportViewProps {
  campaignName: string;
  metrics: SentimentMetrics;
  cleaningSummary: CleaningSummary | null;
  topics: TopicStat[];
  trend: TrendPoint[];
  recommendations: RecommendationItem[];
  comments: CleanedComment[];
  monitoringStatus: MonitoringStatus;
  endedAt: string | null;
  onContinueMonitoring: () => void;
  onEndProcess: () => void;
  onStartNewSession: () => void;
}

export function ReportView({
  campaignName,
  metrics,
  cleaningSummary,
  topics,
  trend,
  recommendations,
  comments,
  monitoringStatus,
  endedAt,
  onContinueMonitoring,
  onEndProcess,
  onStartNewSession,
}: ReportViewProps) {
  const formatPct = (val: number) => `${val.toFixed(1).replace('.', ',')}%`;
  const reportDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadTxtReport = () => {
    const lines: string[] = [
      'LAPORAN HASIL MONITORING SENTIMEN PUBLIK',
      '========================================',
      `Topik / Brand / Isu : ${campaignName}`,
      `Tanggal Laporan     : ${reportDate}`,
      `Status Pemantauan   : ${
        metrics.isNegativeAlert
          ? 'Peringatan: Sentimen negatif melebihi batas 30%. Tim Humas perlu melakukan tindak lanjut.'
          : 'Pemantauan Normal (Sentimen negatif 30% atau kurang)'
      }`,
      '',
      '1. RINGKASAN STATISTIK SENTIMEN',
      `   Total Komentar Bersih : ${metrics.total}`,
      `   Positif               : ${metrics.positif} (${formatPct(metrics.positifPct)})`,
      `   Netral                : ${metrics.netral} (${formatPct(metrics.netralPct)})`,
      `   Negatif               : ${metrics.negatif} (${formatPct(metrics.negatifPct)})`,
      '',
      ...(cleaningSummary
        ? [
            '2. RINGKASAN PEMBERSIHAN DATA',
            `   Data Mentah Masuk         : ${cleaningSummary.totalRaw}`,
            `   Komentar Kosong Dihapus   : ${cleaningSummary.emptyRemoved}`,
            `   Komentar Duplikat Dihapus : ${cleaningSummary.duplicateRemoved}`,
            `   Data Bersih Dianalisis    : ${cleaningSummary.cleanedTotal}`,
            '',
          ]
        : []),
      '3. TREN SENTIMEN HARIAN',
      ...trend.map(
        (t) =>
          `   ${t.date} -> Total: ${t.total} | Positif: ${t.positif} | Netral: ${t.netral} | Negatif: ${t.negatif}`
      ),
      '',
      '4. TOPIK DOMINAN MASYARAKAT',
      ...topics.map(
        (tp, idx) =>
          `   ${idx + 1}. ${tp.topic} (${tp.total} komentar · Dominan ${tp.dominantSentiment})`
      ),
      '',
      '5. REKOMENDASI TINDAK LANJUT TIM HUMAS',
      ...recommendations.map(
        (rec, idx) =>
          `   ${idx + 1}. [${rec.priority}] ${rec.title}\n      Penanggung Jawab: ${rec.actionOwner}\n      Keterangan: ${rec.description}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'laporan_monitoring_sentimen.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsvResults = () => {
    const header = 'no,tanggal,penulis,sumber,topik,sentimen,komentar';
    const rows = comments.map((c, idx) => {
      const safeText = `"${c.text.replace(/"/g, '""')}"`;
      const safeTopic = `"${c.topic.replace(/"/g, '""')}"`;
      const safeAuthor = `"${c.author.replace(/"/g, '""')}"`;
      return `${idx + 1},${c.date},${safeAuthor},${c.source},${safeTopic},${c.sentiment},${safeText}`;
    });

    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'hasil_klasifikasi_sentimen.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Ekspor */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Laporan Hasil Monitoring Humas
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ringkasan tren sentimen, topik dominan, status peringatan, dan rekomendasi tindak lanjut untuk pengambilan keputusan komunikasi publik.
          </p>
        </div>

        {metrics.total > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadCsvResults}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-600" />
              Unduh CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadTxtReport}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4 text-blue-600" />
              Unduh Laporan (.txt)
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak / PDF
            </button>
          </div>
        )}
      </div>

      {/* Status Sesi Diakhiri */}
      {monitoringStatus === 'ended' && (
        <div className="no-print bg-slate-900 text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base font-semibold">
                Proses Pemantauan Telah Diakhiri
              </h2>
              <p className="text-sm text-slate-300 mt-0.5">
                Laporan monitoring untuk periode ini ditutup pada {endedAt || reportDate}. Anda tetap dapat mengunduh laporan atau memulai sesi pemantauan baru.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onContinueMonitoring}
              className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Buka Kembali Pemantauan
            </button>
            <button
              type="button"
              onClick={onStartNewSession}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Mulai Pemantauan Baru
            </button>
          </div>
        </div>
      )}

      {metrics.total === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800">
            Laporan belum dapat disusun karena belum ada komentar yang dianalisis.
          </p>
          <button
            type="button"
            onClick={onContinueMonitoring}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Kembali untuk Input Data
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Dokumen Laporan */
        <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          {/* Kop Laporan */}
          <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-blue-700 tracking-wide">
                Public Sentiment Monitoring · Laporan Resmi Humas
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {campaignName}
              </h2>
              <p className="text-sm text-slate-500">
                Disusun pada {reportDate} · Total {metrics.total} komentar bersih teranalisis
              </p>
            </div>

            <div
              className={`px-4 py-2.5 rounded-lg border text-sm font-semibold inline-flex items-center gap-2 self-start shrink-0 ${
                metrics.isNegativeAlert
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
              }`}
            >
              {metrics.isNegativeAlert ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Peringatan: Sentimen negatif melebihi batas 30%</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Pemantauan Normal</span>
                </>
              )}
            </div>
          </div>

          {/* 1. Ringkasan Statistik & Pembersihan */}
          <section className="space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              1. Ringkasan Kuantitatif Sentimen &amp; Pembersihan Data
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Total Komentar Bersih</div>
                <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                  {metrics.total}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-blue-50/60 border border-blue-200">
                <div className="text-xs text-blue-800">Sentimen Positif</div>
                <div className="font-display text-2xl font-bold text-blue-700 tabular-nums mt-1">
                  {formatPct(metrics.positifPct)}
                </div>
                <div className="text-xs text-slate-600 tabular-nums">{metrics.positif} komentar</div>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-600">Sentimen Netral</div>
                <div className="font-display text-2xl font-bold text-slate-800 tabular-nums mt-1">
                  {formatPct(metrics.netralPct)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">{metrics.netral} komentar</div>
              </div>
              <div
                className={`p-4 rounded-lg border ${
                  metrics.isNegativeAlert
                    ? 'bg-red-50 border-red-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div
                  className={`text-xs ${
                    metrics.isNegativeAlert ? 'text-red-800 font-medium' : 'text-slate-600'
                  }`}
                >
                  Sentimen Negatif
                </div>
                <div
                  className={`font-display text-2xl font-bold tabular-nums mt-1 ${
                    metrics.isNegativeAlert ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {formatPct(metrics.negatifPct)}
                </div>
                <div className="text-xs text-slate-600 tabular-nums">{metrics.negatif} komentar</div>
              </div>
            </div>

            {cleaningSummary && (
              <p className="text-sm text-slate-600 tabular-nums">
                Tahap pembersihan data memproses{' '}
                <span className="font-semibold text-slate-900">{cleaningSummary.totalRaw}</span>{' '}
                komentar mentah, menghapus{' '}
                <span className="font-semibold text-slate-900">{cleaningSummary.emptyRemoved}</span>{' '}
                komentar kosong dan{' '}
                <span className="font-semibold text-slate-900">{cleaningSummary.duplicateRemoved}</span>{' '}
                komentar duplikat sebelum proses klasifikasi dijalankan.
              </p>
            )}
          </section>

          {/* 2. Tren Sentimen Harian */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              2. Tren Sentimen Berdasarkan Tanggal
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Tanggal</th>
                    <th className="py-2.5 px-4 text-right tabular-nums">Total</th>
                    <th className="py-2.5 px-4 text-right tabular-nums text-blue-700">Positif</th>
                    <th className="py-2.5 px-4 text-right tabular-nums text-slate-700">Netral</th>
                    <th className="py-2.5 px-4 text-right tabular-nums text-red-700">Negatif</th>
                    <th className="py-2.5 px-4 w-48 hidden sm:table-cell">Komposisi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {trend.map((pt) => {
                    const posW = pt.total ? (pt.positif / pt.total) * 100 : 0;
                    const neuW = pt.total ? (pt.netral / pt.total) * 100 : 0;
                    const negW = pt.total ? (pt.negatif / pt.total) * 100 : 0;
                    return (
                      <tr key={pt.date}>
                        <td className="py-2.5 px-4 font-medium text-slate-800">{pt.date}</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-slate-900">
                          {pt.total}
                        </td>
                        <td className="py-2.5 px-4 text-right text-blue-700">{pt.positif}</td>
                        <td className="py-2.5 px-4 text-right text-slate-600">{pt.netral}</td>
                        <td className="py-2.5 px-4 text-right text-red-700">{pt.negatif}</td>
                        <td className="py-2.5 px-4 hidden sm:table-cell">
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                            <div className="bg-blue-600 h-full" style={{ width: `${posW}%` }} />
                            <div className="bg-slate-400 h-full" style={{ width: `${neuW}%` }} />
                            <div className="bg-red-600 h-full" style={{ width: `${negW}%` }} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. Topik Dominan */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              3. Topik Dominan yang Dibahas Publik
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Topik</th>
                    <th className="py-2.5 px-4 text-right tabular-nums">Jumlah</th>
                    <th className="py-2.5 px-4 text-right tabular-nums">Porsi</th>
                    <th className="py-2.5 px-4">Sentimen Dominan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topics.map((tp) => (
                    <tr key={tp.topic}>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{tp.topic}</td>
                      <td className="py-2.5 px-4 text-right tabular-nums text-slate-700">
                        {tp.total}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums text-slate-600">
                        {formatPct(tp.sharePct)}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            tp.dominantSentiment === 'Negatif'
                              ? 'text-red-700'
                              : tp.dominantSentiment === 'Positif'
                              ? 'text-blue-700'
                              : 'text-slate-700'
                          }`}
                        >
                          {tp.dominantSentiment} (P:{tp.positif} / N:{tp.netral} / Neg:{tp.negatif})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Rekomendasi Tindak Lanjut */}
          <section className="space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              4. Rekomendasi Tindak Lanjut Tim Humas
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {rec.title}
                    </h4>
                    <span
                      className={`text-xs font-semibold ${
                        rec.priority === 'Tinggi'
                          ? 'text-red-700'
                          : rec.priority === 'Sedang'
                          ? 'text-blue-700'
                          : 'text-slate-600'
                      }`}
                    >
                      Prioritas {rec.priority} · {rec.actionOwner}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{rec.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Kontrol Alur Akhir: Lanjutkan Pemantauan vs Akhiri Proses */}
          {monitoringStatus === 'active' && (
            <div className="no-print pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Keputusan Alur Pemantauan
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih lanjutkan jika tim Humas masih akan menambah komentar baru, atau akhiri proses untuk menutup siklus monitoring ini.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onContinueMonitoring}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Lanjutkan Pemantauan
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onEndProcess}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Akhiri Proses
                </button>
              </div>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
