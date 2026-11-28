import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { CleanedComment, SentimentLabel } from '../types/sentiment';

interface ClassificationViewProps {
  comments: CleanedComment[];
  selectedFilter: 'Semua' | SentimentLabel;
  onChangeFilter: (filter: 'Semua' | SentimentLabel) => void;
  onUpdateSentiment: (id: string, sentiment: SentimentLabel) => void;
  onDeleteComment: (id: string) => void;
  onGoToInput: () => void;
}

const FILTER_OPTIONS: ('Semua' | SentimentLabel)[] = [
  'Semua',
  'Positif',
  'Netral',
  'Negatif',
];

export function ClassificationView({
  comments,
  selectedFilter,
  onChangeFilter,
  onUpdateSentiment,
  onDeleteComment,
  onGoToInput,
}: ClassificationViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('Semua');

  const uniqueTopics = useMemo(() => {
    const set = new Set<string>(comments.map((c) => c.topic));
    return ['Semua', ...Array.from(set)];
  }, [comments]);

  const counts = useMemo(() => {
    return {
      Semua: comments.length,
      Positif: comments.filter((c) => c.sentiment === 'Positif').length,
      Netral: comments.filter((c) => c.sentiment === 'Netral').length,
      Negatif: comments.filter((c) => c.sentiment === 'Negatif').length,
    };
  }, [comments]);

  const filteredComments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return comments.filter((c) => {
      if (selectedFilter !== 'Semua' && c.sentiment !== selectedFilter) return false;
      if (selectedTopic !== 'Semua' && c.topic !== selectedTopic) return false;
      if (q) {
        const matchesText = c.text.toLowerCase().includes(q);
        const matchesAuthor = c.author.toLowerCase().includes(q);
        const matchesTopic = c.topic.toLowerCase().includes(q);
        return matchesText || matchesAuthor || matchesTopic;
      }
      return true;
    });
  }, [comments, selectedFilter, selectedTopic, searchQuery]);

  const selectToneClass = (sentiment: SentimentLabel) => {
    if (sentiment === 'Positif') {
      return 'bg-blue-50 text-blue-800 border-blue-200';
    }
    if (sentiment === 'Negatif') {
      return 'bg-red-50 text-red-800 border-red-200';
    }
    return 'bg-slate-100 text-slate-800 border-slate-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Klasifikasi Komentar Publik
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar komentar bersih yang telah diklasifikasikan ke kategori Positif, Netral, dan Negatif. Tim Humas dapat meninjau atau menyesuaikan kategori jika diperlukan.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToInput}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
        >
          Tambah Komentar Baru
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Segmented Sentiment Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {FILTER_OPTIONS.map((opt) => {
              const isActive = selectedFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChangeFilter(opt)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                    isActive
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt} ({counts[opt]})
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari isi komentar atau akun..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              aria-label="Filter berdasarkan topik"
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {uniqueTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic === 'Semua' ? 'Semua Topik' : topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tabel Data Komentar */}
      {comments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800">
            Belum ada komentar bersih untuk ditampilkan.
          </p>
          <p className="text-xs text-slate-500">
            Masukkan komentar pada menu Input &amp; Pembersihan Data terlebih dahulu.
          </p>
        </div>
      ) : filteredComments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800">
            Tidak ada komentar yang sesuai dengan filter pencarian.
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeFilter('Semua');
              setSelectedTopic('Semua');
              setSearchQuery('');
            }}
            className="text-sm font-medium text-blue-700 hover:underline cursor-pointer"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-12 tabular-nums">No</th>
                  <th className="py-3 px-4 min-w-[280px]">Komentar &amp; Sumber</th>
                  <th className="py-3 px-4 min-w-[180px]">Topik Terdeteksi</th>
                  <th className="py-3 px-4 min-w-[150px]">Sinyal Kata</th>
                  <th className="py-3 px-4 w-40">Sentimen</th>
                  <th className="py-3 px-4 w-14 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredComments.map((comment, idx) => (
                  <tr key={comment.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums align-top">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-4 align-top space-y-1">
                      <p className="text-slate-900 leading-relaxed">{comment.text}</p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span className="font-medium text-slate-600">{comment.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{comment.source}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{comment.date}</span>
                        {comment.isManualOverride && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-700 font-medium">Disesuaikan manual</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700 align-top">
                      {comment.topic}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 align-top">
                      {comment.matchedSignals.length > 0
                        ? comment.matchedSignals.join(', ')
                        : 'Konteks kalimat umum'}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <select
                        value={comment.sentiment}
                        onChange={(e) =>
                          onUpdateSentiment(comment.id, e.target.value as SentimentLabel)
                        }
                        aria-label={`Ubah sentimen komentar ${idx + 1}`}
                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${selectToneClass(
                          comment.sentiment
                        )}`}
                      >
                        <option value="Positif">Positif</option>
                        <option value="Netral">Netral</option>
                        <option value="Negatif">Negatif</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right align-top">
                      <button
                        type="button"
                        onClick={() => onDeleteComment(comment.id)}
                        aria-label="Hapus komentar ini"
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
