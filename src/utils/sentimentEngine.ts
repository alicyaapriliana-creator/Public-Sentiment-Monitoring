import {
  CleanedComment,
  CleaningSummary,
  RawCommentEntry,
  RecommendationItem,
  SentimentLabel,
  SentimentMetrics,
  TopicStat,
  TrendPoint,
} from '../types/sentiment';

const POSITIVE_PHRASES: Record<string, number> = {
  'sangat membantu': 2.5,
  'terima kasih': 2,
  'makasih': 1.5,
  'cepat tanggap': 2.5,
  'respon cepat': 2.5,
  'mudah diakses': 2,
  'mudah digunakan': 2,
  'pelayanan baik': 2.5,
  'pelayanan bagus': 2.5,
  'pelayanan ramah': 2.5,
  'sangat puas': 2.5,
  'cukup puas': 1.5,
  'lebih baik': 1.5,
  'sangat jelas': 2,
  'bermanfaat': 2,
  'apresiasi': 2,
  'terbantu': 2,
  'lancar': 1.8,
  'bagus': 1.8,
  'mantap': 1.8,
  'keren': 1.6,
  'ramah': 1.8,
  'informatif': 1.8,
  'transparan': 2,
  'solutif': 2,
  'efisien': 1.8,
  'praktis': 1.6,
  'memuaskan': 2.2,
  'rekomendasi': 1.5,
  'sukses': 1.5,
  'aman': 1.2,
  'nyaman': 1.8,
  'rapi': 1.4,
  'cepat': 1.4,
  'hebat': 1.8,
  'terbaik': 2.2,
  'oke': 1,
  'baik': 1.3,
};

const NEGATIVE_PHRASES: Record<string, number> = {
  'tidak bisa': -2.2,
  'nggak bisa': -2.2,
  'gak bisa': -2.2,
  'tidak jelas': -2.2,
  'kurang jelas': -1.8,
  'tidak ramah': -2.5,
  'kurang ramah': -2,
  'tidak responsif': -2.5,
  'tidak membantu': -2.5,
  'belum beres': -1.8,
  'masih error': -2.5,
  'sering error': -2.6,
  'selalu gagal': -2.5,
  'susah diakses': -2.3,
  'sulit diakses': -2.3,
  'antre lama': -2.2,
  'antrean panjang': -2,
  'lambat sekali': -2.5,
  'sangat lambat': -2.5,
  'sangat kecewa': -3,
  'mengecewakan': -2.6,
  'kecewa': -2.3,
  'parah': -2.4,
  'buruk': -2.4,
  'jelek': -2.2,
  'lemot': -2.2,
  'lambat': -2,
  'ribet': -2,
  'rumit': -1.8,
  'susah': -1.8,
  'sulit': -1.7,
  'gagal': -2.1,
  'error': -2.2,
  'bug': -1.8,
  'macet': -2,
  'rusak': -2.2,
  'mahal': -1.6,
  'bohong': -2.6,
  'menyesal': -2.2,
  'kacau': -2.5,
  'bikin emosi': -2.5,
  'merugikan': -2.5,
  'tolong perbaiki': -1.6,
  'perlu diperbaiki': -1.5,
  'kurang': -1.1,
  'keluhan': -1.5,
  'protes': -2,
  'lama': -1.3,
  'bingung': -1.2,
};

const NEGATION_WORDS = ['tidak', 'tak', 'bukan', 'belum', 'kurang', 'nggak', 'gak', 'enggak', 'jangan'];

const TOPIC_RULES: { topic: string; keywords: string[] }[] = [
  {
    topic: 'Sistem & Aplikasi Digital',
    keywords: ['aplikasi', 'sistem', 'web', 'website', 'server', 'login', 'akun', 'error', 'bug', 'akses', 'fitur', 'unduh', 'download', 'online', 'portal'],
  },
  {
    topic: 'Kecepatan & Kualitas Layanan',
    keywords: ['pelayanan', 'layanan', 'antre', 'antrean', 'petugas', 'cs', 'admin', 'respon', 'tanggapan', 'ramah', 'cepat', 'lambat', 'proses'],
  },
  {
    topic: 'Informasi & Sosialisasi Publik',
    keywords: ['informasi', 'info', 'pengumuman', 'sosialisasi', 'jadwal', 'syarat', 'prosedur', 'panduan', 'jelas', 'klarifikasi', 'berita', 'transparan'],
  },
  {
    topic: 'Biaya & Kebijakan',
    keywords: ['tarif', 'biaya', 'gratis', 'bayar', 'harga', 'aturan', 'kebijakan', 'regulasi', 'potongan', 'administrasi'],
  },
  {
    topic: 'Fasilitas & Operasional',
    keywords: ['lokasi', 'kantor', 'loket', 'jam', 'operasional', 'tempat', 'ruang', 'fasilitas', 'parkir', 'cabang'],
  },
];

export function detectTopic(text: string): string {
  const normalized = text.toLowerCase();
  let bestTopic = 'Umum & Tanggapan Brand';
  let bestHits = 0;

  for (const rule of TOPIC_RULES) {
    let hits = 0;
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        hits += 1;
      }
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestTopic = rule.topic;
    }
  }

  return bestTopic;
}

export function classifyIndonesianSentiment(text: string): {
  sentiment: SentimentLabel;
  matchedSignals: string[];
  topic: string;
} {
  const normalized = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s#@]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let score = 0;
  const matchedSignals: string[] = [];
  const consumedPhrases: string[] = [];

  // 1. Cek frasa multi-kata terlebih dahulu agar tidak tertimpa kata tunggal
  const allPhrases = [
    ...Object.entries(NEGATIVE_PHRASES),
    ...Object.entries(POSITIVE_PHRASES),
  ].sort((a, b) => b[0].length - a[0].length);

  for (const [phrase, weight] of allPhrases) {
    if (!phrase.includes(' ')) continue;
    if (normalized.includes(phrase)) {
      score += weight;
      matchedSignals.push(phrase);
      consumedPhrases.push(phrase);
    }
  }

  // 2. Cek kata tunggal dengan memperhatikan negasi di kata sebelumnya
  const tokens = normalized.split(' ');
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const prevToken = i > 0 ? tokens[i - 1] : '';

    // Lewati jika sudah tercakup dalam frasa multi-kata
    const alreadyInPhrase = consumedPhrases.some((p) => p.includes(token));
    if (alreadyInPhrase) continue;

    const isNegated = NEGATION_WORDS.includes(prevToken);

    if (POSITIVE_PHRASES[token] !== undefined) {
      const base = POSITIVE_PHRASES[token];
      if (isNegated) {
        score -= base * 1.3;
        matchedSignals.push(`${prevToken} ${token}`);
      } else {
        score += base;
        matchedSignals.push(token);
      }
    } else if (NEGATIVE_PHRASES[token] !== undefined) {
      const base = NEGATIVE_PHRASES[token];
      if (isNegated) {
        // misalnya "tidak lambat", "tidak error" -> cenderung netral/sedikit positif
        score += Math.abs(base) * 0.6;
        matchedSignals.push(`${prevToken} ${token}`);
      } else {
        score += base;
        matchedSignals.push(token);
      }
    }
  }

  // Kalimat tanya murni tanpa kata emosional kuat cenderung Netral
  if (text.includes('?') && Math.abs(score) < 1.8) {
    score = 0;
  }

  let sentiment: SentimentLabel = 'Netral';
  if (score >= 1.0) {
    sentiment = 'Positif';
  } else if (score <= -1.0) {
    sentiment = 'Negatif';
  }

  return {
    sentiment,
    matchedSignals: Array.from(new Set(matchedSignals)).slice(0, 4),
    topic: detectTopic(text),
  };
}

export function cleanAndDeduplicateComments(
  rawEntries: RawCommentEntry[]
): {
  cleaned: CleanedComment[];
  summary: CleaningSummary;
} {
  const seen = new Set<string>();
  const cleaned: CleanedComment[] = [];
  const removedSamples: { reason: 'Kosong' | 'Duplikat'; text: string }[] = [];

  let emptyRemoved = 0;
  let duplicateRemoved = 0;

  for (const entry of rawEntries) {
    const trimmed = (entry.text ?? '').replace(/\s+/g, ' ').trim();
    const meaningfulContent = trimmed.replace(/[^\p{L}\p{N}]/gu, '');

    if (!trimmed || meaningfulContent.length === 0) {
      emptyRemoved += 1;
      removedSamples.push({
        reason: 'Kosong',
        text: entry.text ? `"${entry.text}"` : '(Baris komentar kosong)',
      });
      continue;
    }

    const dedupKey = trimmed.toLowerCase();
    if (seen.has(dedupKey)) {
      duplicateRemoved += 1;
      removedSamples.push({
        reason: 'Duplikat',
        text: trimmed,
      });
      continue;
    }

    seen.add(dedupKey);
    const analysis = classifyIndonesianSentiment(trimmed);

    cleaned.push({
      id: entry.id,
      text: trimmed,
      author: entry.author?.trim() || 'Warganet',
      source: entry.source?.trim() || 'Input Manual',
      date: entry.date || new Date().toISOString().slice(0, 10),
      sentiment: analysis.sentiment,
      topic: analysis.topic,
      matchedSignals: analysis.matchedSignals,
      isManualOverride: false,
    });
  }

  const now = new Date();
  const timeFormatted = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    cleaned,
    summary: {
      totalRaw: rawEntries.length,
      emptyRemoved,
      duplicateRemoved,
      cleanedTotal: cleaned.length,
      removedSamples,
      lastCleanedAt: timeFormatted,
    },
  };
}

export function computeMetrics(comments: CleanedComment[]): SentimentMetrics {
  const total = comments.length;
  if (total === 0) {
    return {
      total: 0,
      positif: 0,
      netral: 0,
      negatif: 0,
      positifPct: 0,
      netralPct: 0,
      negatifPct: 0,
      isNegativeAlert: false,
    };
  }

  let positif = 0;
  let netral = 0;
  let negatif = 0;

  for (const item of comments) {
    if (item.sentiment === 'Positif') positif += 1;
    else if (item.sentiment === 'Netral') netral += 1;
    else negatif += 1;
  }

  const positifPct = (positif / total) * 100;
  const netralPct = (netral / total) * 100;
  const negatifPct = (negatif / total) * 100;

  // Batas ketat: lebih dari 30% (negatif / total > 0.30) tanpa galat floating-point
  const isNegativeAlert = negatif * 10 > total * 3;

  return {
    total,
    positif,
    netral,
    negatif,
    positifPct,
    netralPct,
    negatifPct,
    isNegativeAlert,
  };
}

export function extractDominantTopics(comments: CleanedComment[]): TopicStat[] {
  const map = new Map<
    string,
    { total: number; positif: number; netral: number; negatif: number }
  >();

  for (const c of comments) {
    const existing = map.get(c.topic) || {
      total: 0,
      positif: 0,
      netral: 0,
      negatif: 0,
    };
    existing.total += 1;
    if (c.sentiment === 'Positif') existing.positif += 1;
    else if (c.sentiment === 'Netral') existing.netral += 1;
    else existing.negatif += 1;
    map.set(c.topic, existing);
  }

  const totalComments = comments.length || 1;
  const stats: TopicStat[] = [];

  for (const [topic, counts] of map.entries()) {
    let dominantSentiment: SentimentLabel = 'Netral';
    if (counts.negatif >= counts.positif && counts.negatif >= counts.netral) {
      dominantSentiment = counts.negatif > 0 ? 'Negatif' : 'Netral';
    } else if (counts.positif >= counts.netral) {
      dominantSentiment = 'Positif';
    }

    stats.push({
      topic,
      total: counts.total,
      positif: counts.positif,
      netral: counts.netral,
      negatif: counts.negatif,
      dominantSentiment,
      sharePct: (counts.total / totalComments) * 100,
    });
  }

  return stats.sort((a, b) => b.total - a.total);
}

export function buildSentimentTrend(comments: CleanedComment[]): TrendPoint[] {
  const byDate = new Map<
    string,
    { positif: number; netral: number; negatif: number; total: number }
  >();

  for (const c of comments) {
    const dateKey = c.date || '2026-11-23';
    const current = byDate.get(dateKey) || {
      positif: 0,
      netral: 0,
      negatif: 0,
      total: 0,
    };
    current.total += 1;
    if (c.sentiment === 'Positif') current.positif += 1;
    else if (c.sentiment === 'Netral') current.netral += 1;
    else current.negatif += 1;
    byDate.set(dateKey, current);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, counts]) => {
      const parsed = new Date(date + 'T00:00:00');
      const label = Number.isNaN(parsed.getTime())
        ? date
        : parsed.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      return {
        date,
        label,
        ...counts,
      };
    });
}

export function generateRecommendations(
  metrics: SentimentMetrics,
  topics: TopicStat[],
  campaignName: string
): RecommendationItem[] {
  if (metrics.total === 0) {
    return [
      {
        priority: 'Rendah',
        title: 'Masukkan Data Komentar untuk Memulai Analisis',
        description:
          'Belum ada komentar bersih yang dianalisis. Tambahkan komentar secara manual atau unggah file CSV untuk memperoleh rekomendasi komunikasi Humas.',
        actionOwner: 'Petugas Monitoring',
      },
    ];
  }

  const topTopic = topics[0]?.topic || 'Umum & Tanggapan Brand';
  const negativeTopic =
    [...topics].sort((a, b) => b.negatif - a.negatif)[0]?.topic || topTopic;

  const items: RecommendationItem[] = [];

  if (metrics.isNegativeAlert) {
    items.push({
      priority: 'Tinggi',
      title: 'Terbitkan Klarifikasi Resmi Segera (Sentimen Negatif > 30%)',
      description: `Sentimen negatif terhadap "${campaignName}" mencapai ${metrics.negatifPct.toFixed(1).replace('.', ',')}% (${metrics.negatif} dari ${metrics.total} komentar). Tim Humas perlu segera menyusun pernyataan klarifikasi resmi yang empatik, faktual, dan mudah dipahami publik.`,
      actionOwner: 'Kepala Tim Humas & Juru Bicara',
    });
    items.push({
      priority: 'Tinggi',
      title: `Prioritaskan Penanganan Isu pada Topik "${negativeTopic}"`,
      description: `Sebagian besar keluhan terkonsentrasi pada aspek ${negativeTopic}. Koordinasikan tim teknis atau layanan terkait untuk memastikan solusi nyata sebelum dipublikasikan ke kanal resmi.`,
      actionOwner: 'Admin Media Sosial & Unit Layanan',
    });
    items.push({
      priority: 'Sedang',
      title: 'Aktifkan Respons Proaktif di Kolom Komentar & FAQ',
      description:
        'Sematkan informasi panduan/status penanganan terkini di kanal komunikasi utama agar warganet mendapatkan kepastian dan tidak memicu disinformasi lanjutan.',
      actionOwner: 'Admin Media Sosial',
    });
  } else {
    items.push({
      priority: 'Rendah',
      title: 'Pertahankan Komunikasi Terbuka & Status Pemantauan Normal',
      description: `Sentimen negatif berada pada level ${metrics.negatifPct.toFixed(1).replace('.', ',')}% (di bawah ambang batas 30%). Persepsi publik terhadap "${campaignName}" relatif stabil dan kondusif.`,
      actionOwner: 'Tim Humas',
    });
    items.push({
      priority: 'Sedang',
      title: `Optimalkan Konten Edukasi pada Topik Dominan "${topTopic}"`,
      description: `Topik "${topTopic}" menjadi pembahasan utama masyarakat. Perkuat pesan informatif dan bagikan praktik baik untuk meningkatkan sentimen positif (${metrics.positifPct.toFixed(1).replace('.', ',')}%).`,
      actionOwner: 'Admin Media Sosial',
    });
    if (metrics.negatif > 0) {
      items.push({
        priority: 'Sedang',
        title: `Tindak Lanjuti ${metrics.negatif} Komentar Negatif Secara Personal`,
        description:
          'Meskipun berada dalam batas normal, berikan respons sopan dan solutif pada komentar negatif agar tidak berkembang menjadi keluhan berulang.',
        actionOwner: 'Petugas Monitoring Komunikasi',
      });
    }
  }

  return items;
}

export function parseCsvComments(csvText: string): RawCommentEntry[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  const parseRow = (row: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      if (char === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if ((char === ',' || char === ';') && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const nonEmptyRawLines = lines;
  if (nonEmptyRawLines.length === 0) return [];

  // Deteksi header baris pertama
  const firstCols = parseRow(nonEmptyRawLines[0]).map((c) => c.toLowerCase());
  const hasHeader = firstCols.some((c) =>
    ['komentar', 'comment', 'teks', 'text', 'isi', 'pesan'].includes(c)
  );

  let commentColIdx = 0;
  let authorColIdx = -1;
  let dateColIdx = -1;
  let sourceColIdx = -1;
  let startIdx = 0;

  if (hasHeader) {
    startIdx = 1;
    commentColIdx = firstCols.findIndex((c) =>
      ['komentar', 'comment', 'teks', 'text', 'isi', 'pesan'].includes(c)
    );
    if (commentColIdx < 0) commentColIdx = 0;
    authorColIdx = firstCols.findIndex((c) =>
      ['penulis', 'author', 'akun', 'nama', 'user'].includes(c)
    );
    dateColIdx = firstCols.findIndex((c) =>
      ['tanggal', 'date', 'waktu', 'tgl'].includes(c)
    );
    sourceColIdx = firstCols.findIndex((c) =>
      ['kanal', 'sumber', 'source', 'platform'].includes(c)
    );
  }

  const entries: RawCommentEntry[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (let i = startIdx; i < nonEmptyRawLines.length; i++) {
    const rawLine = nonEmptyRawLines[i];
    if (rawLine === '' && i === nonEmptyRawLines.length - 1) continue;

    const cols = parseRow(rawLine);
    const text = cols[commentColIdx] ?? '';

    entries.push({
      id: `csv-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      author: authorColIdx >= 0 && cols[authorColIdx] ? cols[authorColIdx] : 'Warganet (CSV)',
      source: sourceColIdx >= 0 && cols[sourceColIdx] ? cols[sourceColIdx] : 'Unggah CSV',
      date: dateColIdx >= 0 && cols[dateColIdx] ? cols[dateColIdx] : today,
    });
  }

  return entries;
}

export const SAMPLE_DATASET_NORMAL: {
  campaignName: string;
  entries: RawCommentEntry[];
} = {
  campaignName: 'Kampanye Layanan Publik Digital (#LayananMudah2026)',
  entries: [
    { id: 'n-1', text: 'Aplikasi layanan sekarang jauh lebih cepat dan mudah digunakan, sangat membantu warga.', author: '@ratna_w', source: 'Contoh Prototipe', date: '2026-11-18' },
    { id: 'n-2', text: 'Terima kasih tim layanan, pengurusan dokumen selesai tanpa harus antre lama.', author: '@budi_santoso', source: 'Contoh Prototipe', date: '2026-11-18' },
    { id: 'n-3', text: 'Apakah jam operasional loket hari Sabtu tetap buka sampai siang?', author: '@dina_putri', source: 'Contoh Prototipe', date: '2026-11-18' },
    { id: 'n-4', text: '   ', author: '@anon', source: 'Contoh Prototipe', date: '2026-11-18' },
    { id: 'n-5', text: 'Informasi syarat dan prosedur di website sudah sangat jelas dan informatif.', author: '@hendrawan', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'n-6', text: 'Petugas pelayanan ramah dan respon cepat saat dihubungi lewat kanal resmi.', author: '@sari_lestari', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'n-7', text: 'Aplikasi layanan sekarang jauh lebih cepat dan mudah digunakan, sangat membantu warga.', author: '@ratna_w', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'n-8', text: 'Kemarin sempat error waktu login akun, tolong perbaiki stabilitas servernya.', author: '@rizky_akbar', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'n-9', text: 'Mohon info jadwal sosialisasi layanan terbaru di wilayah kecamatan timur.', author: '@kantor_rw04', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'n-10', text: 'Pelayanan bagus, proses administrasi transparan dan bebas biaya tambahan.', author: '@fajar_nugroho', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'n-11', text: 'Antrean di cabang pusat masih agak lambat pada jam istirahat siang.', author: '@melati_id', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'n-12', text: 'Sangat puas dengan pembaruan fitur pelacakan berkas online ini, praktis sekali.', author: '@andi_pratama', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'n-13', text: 'Panduan pengisian formulir sudah dibagikan melalui pengumuman resmi minggu ini.', author: '@humas_info', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'n-14', text: 'Kurang jelas keterangan syarat unggah dokumen pada menu pendaftaran.', author: '@yusuf_h', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'n-15', text: '', author: '@kosong', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'n-16', text: 'Apresiasi untuk admin media sosial yang selalu cepat tanggap menjawab pertanyaan.', author: '@nina_kusuma', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'n-17', text: 'Lokasi ruang tunggu nyaman dan alur antrean di kantor cukup rapi.', author: '@galih_p', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'n-18', text: 'Apakah layanan pengaduan warga juga tersedia lewat formulir portal web?', author: '@tiara_m', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'n-19', text: 'Kemarin sempat error waktu login akun, tolong perbaiki stabilitas servernya.', author: '@rizky_akbar', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'n-20', text: 'Sistemnya sulit diakses dari ponsel saat jam sibuk pagi hari, cukup kecewa.', author: '@bagas_w', source: 'Contoh Prototipe', date: '2026-11-23' },
    { id: 'n-21', text: 'Secara keseluruhan layanan semakin baik dan transparan dibanding tahun lalu.', author: '@dewi_anggraini', source: 'Contoh Prototipe', date: '2026-11-23' },
    { id: 'n-22', text: 'Terima kasih atas informasi jadwal layanan kelilingnya, sangat terbantu.', author: '@warga_sejahtera', source: 'Contoh Prototipe', date: '2026-11-23' },
  ],
};

export const SAMPLE_DATASET_ALERT: {
  campaignName: string;
  entries: RawCommentEntry[];
} = {
  campaignName: 'Isu Gangguan Sistem & Antrean (#SuaraWarga2026)',
  entries: [
    { id: 'a-1', text: 'Sistem aplikasi sering error sejak pagi dan tidak bisa login sama sekali.', author: '@rendy_k', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'a-2', text: 'Sangat kecewa dengan pelayanan hari ini, antrean panjang tanpa kejelasan petugas.', author: '@linda_s', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'a-3', text: 'Kapan gangguan server aplikasi ini selesai diperbaiki? Mohon info resmi.', author: '@warga_kota', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'a-4', text: '   ', author: '@anon', source: 'Contoh Prototipe', date: '2026-11-19' },
    { id: 'a-5', text: 'Website sulit diakses dan proses verifikasi berkas lambat sekali.', author: '@arief_m', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'a-6', text: 'Admin tidak responsif membalas keluhan warga terkait pemotongan biaya administrasi.', author: '@tania_r', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'a-7', text: 'Sistem aplikasi sering error sejak pagi dan tidak bisa login sama sekali.', author: '@rendy_k', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'a-8', text: 'Pengumuman jadwal pemeliharaan sistem baru dirilis setelah warga protes.', author: '@farhan_d', source: 'Contoh Prototipe', date: '2026-11-20' },
    { id: 'a-9', text: 'Petugas di loket 2 sangat ramah dan membantu menjelaskan prosedur yang benar.', author: '@maya_p', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'a-10', text: 'Formulir pendaftaran masih error dan gagal unggah dokumen berkali-kali.', author: '@eko_p', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'a-11', text: 'Informasi prosedur pengembalian biaya kurang jelas dan bikin bingung pengguna.', author: '@sinta_w', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'a-12', text: 'Apakah layanan tatap muka di kantor cabang tetap buka selama pemeliharaan web?', author: '@bima_s', source: 'Contoh Prototipe', date: '2026-11-21' },
    { id: 'a-13', text: 'Layanan online lemot parah, sudah dua hari belum beres juga.', author: '@dian_k', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'a-14', text: 'Terima kasih klarifikasi awalnya, semoga sistem segera normal kembali.', author: '@reza_f', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'a-15', text: '', author: '@kosong2', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'a-16', text: 'Mengecewakan, antre lama di kantor lalu diminta daftar lewat aplikasi yang rusak.', author: '@putri_a', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'a-17', text: 'Biaya administrasi terasa mahal kalau kualitas layanan masih sering macet.', author: '@hendra_t', source: 'Contoh Prototipe', date: '2026-11-22' },
    { id: 'a-18', text: 'Layanan online lemot parah, sudah dua hari belum beres juga.', author: '@dian_k', source: 'Contoh Prototipe', date: '2026-11-23' },
    { id: 'a-19', text: 'Panduan alternatif pengajuan manual sudah tersedia di papan informasi kantor.', author: '@admin_loket', source: 'Contoh Prototipe', date: '2026-11-23' },
    { id: 'a-20', text: 'Respon cepat dari petugas posko bantuan di lokasi cukup menenangkan antrean.', author: '@agus_b', source: 'Contoh Prototipe', date: '2026-11-23' },
    { id: 'a-21', text: 'Tolong perbaiki sistem notifikasi karena banyak warga gagal mendapat jadwal.', author: '@citra_n', source: 'Contoh Prototipe', date: '2026-11-23' },
    { id: 'a-22', text: 'Penjelasan petugas soal syarat baru sangat jelas dan solutif.', author: '@ilham_z', source: 'Contoh Prototipe', date: '2026-11-23' },
  ],
};

export const CSV_TEMPLATE_CONTENT = [
  'komentar,penulis,kanal,tanggal',
  '"Pelayanan aplikasi semakin cepat dan sangat membantu urusan warga.",@warga_01,Input CSV,2026-11-23',
  '"Apakah loket pelayanan hari Sabtu tetap beroperasi seperti biasa?",@warga_02,Input CSV,2026-11-23',
  '"Sistem sering error saat mengunggah berkas dan respon masih lambat.",@warga_03,Input CSV,2026-11-23',
  '"",@baris_kosong,Input CSV,2026-11-23',
  '"Sistem sering error saat mengunggah berkas dan respon masih lambat.",@warga_03_duplikat,Input CSV,2026-11-23',
].join('\n');
