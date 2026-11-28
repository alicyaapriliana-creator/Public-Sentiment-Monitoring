import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Info,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CleaningSummary, RawCommentEntry } from '../types/sentiment';
import {
  cleanAndDeduplicateComments,
  CSV_TEMPLATE_CONTENT,
  parseCsvComments,
  SAMPLE_DATASET_ALERT,
  SAMPLE_DATASET_NORMAL,
} from '../utils/sentimentEngine';

interface DataInputViewProps {
  campaignName: string;
  onChangeCampaignName: (name: string) => void;
  rawQueue: RawCommentEntry[];
  onUpdateRawQueue: (entries: RawCommentEntry[]) => void;
  onApplyCleanedData: (entries: RawCommentEntry[], mode: 'replace' | 'append') => void;
  lastSummary: CleaningSummary | null;
}

type InputTab = 'manual' | 'csv' | 'sample';

export function DataInputView({
  campaignName,
  onChangeCampaignName,
  rawQueue,
  onUpdateRawQueue,
  onApplyCleanedData,
  lastSummary,
}: DataInputViewProps) {
  const [activeTab, setActiveTab] = useState<InputTab>('manual');
  const [singleText, setSingleText] = useState('');
  const [singleAuthor, setSingleAuthor] = useState('');
  const [singleDate, setSingleDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bulkText, setBulkText] = useState('');
  const [applyMode, setApplyMode] = useState<'replace' | 'append'>('replace');
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const [processFeedback, setProcessFeedback] = useState<string | null>(null);
  const [showRemovedDetails, setShowRemovedDetails] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Hitung pratinjau pembersihan langsung dari antrean mentah
  const queuePreview = useMemo(() => {
    return cleanAndDeduplicateComments(rawQueue);
  }, [rawQueue]);

  const handleAddSingle = (e: FormEvent) => {
    e.preventDefault();
    const newEntry: RawCommentEntry = {
      id: `man-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: singleText,
      author: singleAuthor.trim() || 'Warganet',
      source: 'Input Manual',
      date: singleDate || new Date().toISOString().slice(0, 10),
    };
    onUpdateRawQueue([newEntry, ...rawQueue]);
    setSingleText('');
    setSingleAuthor('');
    setProcessFeedback(null);
  };

  const handleAddBulk = () => {
    if (!bulkText.trim() && !bulkText.includes('\n')) return;
    const lines = bulkText.split('\n');
    const today = new Date().toISOString().slice(0, 10);
    const newEntries: RawCommentEntry[] = lines.map((line, idx) => ({
      id: `bulk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      text: line,
      author: `Warganet #${idx + 1}`,
      source: 'Input Massal',
      date: today,
    }));
    onUpdateRawQueue([...newEntries, ...rawQueue]);
    setBulkText('');
    setProcessFeedback(`Berhasil menambahkan ${newEntries.length} baris ke antrean pembersihan.`);
  };

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const parsed = parseCsvComments(content);
      if (parsed.length === 0) {
        setCsvFeedback('File CSV kosong atau tidak memiliki baris komentar yang terbaca.');
        return;
      }
      onUpdateRawQueue([...parsed, ...rawQueue]);
      setCsvFeedback(
        `File "${file.name}" terbaca: ${parsed.length} baris dimasukkan ke antrean pembersihan data.`
      );
      setProcessFeedback(null);
    };
    reader.onerror = () => {
      setCsvFeedback('Gagal membaca file CSV. Pastikan format file valid (.csv).');
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'contoh_komentar_humas.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLoadSampleToQueue = (type: 'normal' | 'alert') => {
    const dataset = type === 'normal' ? SAMPLE_DATASET_NORMAL : SAMPLE_DATASET_ALERT;
    onChangeCampaignName(dataset.campaignName);
    onUpdateRawQueue(dataset.entries);
    setApplyMode('replace');
    setProcessFeedback(
      `Data contoh prototipe (${dataset.entries.length} baris mentah) dimuat ke antrean. Klik "Bersihkan Data & Klasifikasikan" untuk memproses.`
    );
  };

  const handleRemoveRawItem = (id: string) => {
    onUpdateRawQueue(rawQueue.filter((item) => item.id !== id));
  };

  const handleRunCleaningAndAnalyze = () => {
    if (rawQueue.length === 0) return;
    onApplyCleanedData(rawQueue, applyMode);
    setProcessFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
          Input Komentar &amp; Pembersihan Data
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Masukkan komentar publik, bersihkan komentar kosong dan duplikat, lalu klasifikasikan sentimennya secara otomatis.
        </p>
      </div>

      {/* Catatan Transparansi Prototipe */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-700 leading-relaxed">
          <span className="font-semibold text-slate-900">Catatan Prototipe:</span> Analisis pada aplikasi ini menggunakan input manual, unggahan file CSV, atau data contoh simulasi untuk keperluan uji coba alur kerja Humas, bukan pengambilan data langsung dari API media sosial.
        </p>
      </div>

      {/* Pengaturan Topik / Brand / Isu */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
        <label
          htmlFor="campaign-name-input"
          className="block text-sm font-semibold text-slate-900"
        >
          Brand, Nama Organisasi, Hashtag, atau Topik yang Dipantau
        </label>
        <input
          id="campaign-name-input"
          type="text"
          value={campaignName}
          onChange={(e) => onChangeCampaignName(e.target.value)}
          placeholder="Contoh: Layanan Publik Digital #PelayananPrima"
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Sumber Input Komentar */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              1. Masukkan Data Komentar
            </h2>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'manual'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Input Manual
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('csv')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'csv'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Unggah CSV
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sample')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'sample'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Data Contoh
              </button>
            </div>
          </div>

          {activeTab === 'manual' && (
            <div className="space-y-6">
              <form onSubmit={handleAddSingle} className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Tambah Satu Komentar
                </h3>
                <div>
                  <label htmlFor="single-comment" className="block text-xs font-medium text-slate-600 mb-1">
                    Isi Komentar Publik
                  </label>
                  <textarea
                    id="single-comment"
                    rows={2}
                    value={singleText}
                    onChange={(e) => setSingleText(e.target.value)}
                    placeholder="Tulis komentar publik (bisa coba masukkan teks kosong atau duplikat untuk menguji fitur pembersihan)..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="single-author" className="block text-xs font-medium text-slate-600 mb-1">
                      Akun / Penulis (Opsional)
                    </label>
                    <input
                      id="single-author"
                      type="text"
                      value={singleAuthor}
                      onChange={(e) => setSingleAuthor(e.target.value)}
                      placeholder="Misal: @warga_bandung"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="single-date" className="block text-xs font-medium text-slate-600 mb-1">
                      Tanggal Komentar
                    </label>
                    <input
                      id="single-date"
                      type="date"
                      value={singleDate}
                      onChange={(e) => setSingleDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Masukkan ke Antrean
                </button>
              </form>

              <div className="pt-5 border-t border-slate-200 space-y-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Input Banyak Komentar Sekaligus (Satu Komentar per Baris)
                </h3>
                <textarea
                  rows={5}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`Tempel beberapa komentar sekaligus, misal:\nPelayanan sangat cepat dan petugas ramah.\nSistem masih sering error saat login.\nSistem masih sering error saat login.\n\nApakah hari Sabtu tetap buka?`}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleAddBulk}
                  disabled={!bulkText}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambahkan Semua Baris ke Antrean
                </button>
              </div>
            </div>
          )}

          {activeTab === 'csv' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center space-y-3 bg-slate-50/50">
                <FileSpreadsheet className="w-9 h-9 text-blue-600 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    Pilih File CSV Komentar Publik
                  </p>
                  <p className="text-xs text-slate-500">
                    Mendukung kolom header <code className="font-mono text-slate-700">komentar,penulis,kanal,tanggal</code> atau daftar komentar 1 kolom.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Unggah File CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCsvTemplate}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Template CSV
                  </button>
                </div>
              </div>

              {csvFeedback && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-900">
                  {csvFeedback}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sample' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Gunakan kumpulan data contoh simulasi di bawah ini untuk menguji dua kondisi utama pada sistem pemantauan Humas (masing-masing sudah menyertakan baris kosong dan duplikat untuk menguji pembersihan data).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/40">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Skenario Pemantauan Normal
                    </h3>
                    <p className="text-xs text-slate-600">
                      22 data mentah (2 kosong, 2 duplikat). Sentimen negatif di bawah 30% sehingga menampilkan status normal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLoadSampleToQueue('normal')}
                    className="w-full px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Muat Data Skenario Normal
                  </button>
                </div>

                <div className="border border-red-200 rounded-xl p-4 space-y-3 bg-red-50/30">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-red-900">
                      Skenario Peringatan (&gt;30% Negatif)
                    </h3>
                    <p className="text-xs text-red-800/80">
                      22 data mentah (2 kosong, 2 duplikat). Sentimen negatif melebihi 30% untuk menguji peringatan klarifikasi merah.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLoadSampleToQueue('alert')}
                    className="w-full px-3.5 py-2 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                  >
                    Muat Data Skenario Peringatan
                  </button>
                </div>
              </div>
            </div>
          )}

          {processFeedback && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-800">
              {processFeedback}
            </div>
          )}
        </section>

        {/* Kolom Kanan: Pembersihan Data & Eksekusi Klasifikasi */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              2. Pembersihan &amp; Klasifikasi
            </h2>
            {rawQueue.length > 0 && (
              <button
                type="button"
                onClick={() => onUpdateRawQueue([])}
                className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
              >
                Kosongkan Antrean
              </button>
            )}
          </div>

          {/* Ringkasan Pra-Pembersihan */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-xs text-slate-500">Data Mentah</div>
              <div className="font-display text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {queuePreview.summary.totalRaw}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-200/80">
              <div className="text-xs text-blue-700">Siap Dianalisis</div>
              <div className="font-display text-xl font-bold text-blue-800 tabular-nums mt-0.5">
                {queuePreview.summary.cleanedTotal}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-xs text-slate-500">Komentar Kosong</div>
              <div className="font-display text-lg font-semibold text-slate-800 tabular-nums mt-0.5">
                -{queuePreview.summary.emptyRemoved}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-xs text-slate-500">Duplikat Terdeteksi</div>
              <div className="font-display text-lg font-semibold text-slate-800 tabular-nums mt-0.5">
                -{queuePreview.summary.duplicateRemoved}
              </div>
            </div>
          </div>

          {/* Mode Penerapan */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-600">
              Mode Pembaruan Data Dashboard
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setApplyMode('replace')}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  applyMode === 'replace'
                    ? 'bg-blue-50 border-blue-300 text-blue-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Ganti Data Dashboard
              </button>
              <button
                type="button"
                onClick={() => setApplyMode('append')}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  applyMode === 'append'
                    ? 'bg-blue-50 border-blue-300 text-blue-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Tambahkan ke Data Ada
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={rawQueue.length === 0}
            onClick={handleRunCleaningAndAnalyze}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Bersihkan Data &amp; Klasifikasikan
          </button>

          {/* Daftar Antrean Singkat */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Daftar Antrean Komentar Mentah ({rawQueue.length})</span>
            </div>
            {rawQueue.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-lg">
                Antrean kosong. Tambahkan komentar baru atau muat data contoh di sebelah kiri.
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {rawQueue.map((item) => {
                  const isEmpty = !item.text || !item.text.replace(/[^\p{L}\p{N}]/gu, '');
                  return (
                    <div
                      key={item.id}
                      className="px-3 py-2 flex items-start justify-between gap-2 text-xs hover:bg-slate-50"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p
                          className={`truncate ${
                            isEmpty ? 'italic text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {isEmpty ? '(Komentar kosong — akan dihapus)' : item.text}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {item.author || 'Warganet'} · {item.date}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveRawItem(item.id)}
                        aria-label="Hapus komentar dari antrean"
                        className="text-slate-400 hover:text-red-600 p-1 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hasil Pembersihan Terakhir */}
          {lastSummary && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Ringkasan Pembersihan Terakhir ({lastSummary.lastCleanedAt})
                </span>
                {lastSummary.removedSamples.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowRemovedDetails((v) => !v)}
                    className="text-blue-700 hover:underline font-medium cursor-pointer"
                  >
                    {showRemovedDetails ? 'Sembunyikan' : 'Lihat yang Dihapus'}
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                {lastSummary.totalRaw} data diproses &rarr; {lastSummary.emptyRemoved} kosong dihapus,{' '}
                {lastSummary.duplicateRemoved} duplikat dihapus &rarr;{' '}
                <span className="font-semibold text-slate-900">
                  {lastSummary.cleanedTotal} komentar bersih
                </span>
                .
              </p>

              {showRemovedDetails && lastSummary.removedSamples.length > 0 && (
                <div className="max-h-36 overflow-y-auto bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-1.5 text-xs">
                  {lastSummary.removedSamples.map((sample, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-slate-600">
                      <span className="font-medium text-slate-800 shrink-0">
                        [{sample.reason}]
                      </span>
                      <span className="truncate">{sample.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
