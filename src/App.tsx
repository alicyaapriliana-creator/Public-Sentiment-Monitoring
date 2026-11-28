import { useMemo, useState } from 'react';
import { ClassificationView } from './components/ClassificationView';
import { DashboardView } from './components/DashboardView';
import { DataInputView } from './components/DataInputView';
import { ReportView } from './components/ReportView';
import { Sidebar } from './components/Sidebar';
import {
  AppView,
  CleanedComment,
  CleaningSummary,
  MonitoringStatus,
  RawCommentEntry,
  SentimentLabel,
} from './types/sentiment';
import {
  buildSentimentTrend,
  cleanAndDeduplicateComments,
  computeMetrics,
  extractDominantTopics,
  generateRecommendations,
  SAMPLE_DATASET_NORMAL,
} from './utils/sentimentEngine';

const INITIAL_CLEANED = cleanAndDeduplicateComments(SAMPLE_DATASET_NORMAL.entries);

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [campaignName, setCampaignName] = useState<string>(
    SAMPLE_DATASET_NORMAL.campaignName
  );
  const [rawQueue, setRawQueue] = useState<RawCommentEntry[]>([]);
  const [cleanedComments, setCleanedComments] = useState<CleanedComment[]>(
    INITIAL_CLEANED.cleaned
  );
  const [cleaningSummary, setCleaningSummary] = useState<CleaningSummary | null>(
    INITIAL_CLEANED.summary
  );
  const [classificationFilter, setClassificationFilter] = useState<
    'Semua' | SentimentLabel
  >('Semua');
  const [monitoringStatus, setMonitoringStatus] =
    useState<MonitoringStatus>('active');
  const [endedAt, setEndedAt] = useState<string | null>(null);

  const metrics = useMemo(() => computeMetrics(cleanedComments), [cleanedComments]);
  const topics = useMemo(
    () => extractDominantTopics(cleanedComments),
    [cleanedComments]
  );
  const trend = useMemo(
    () => buildSentimentTrend(cleanedComments),
    [cleanedComments]
  );
  const recommendations = useMemo(
    () => generateRecommendations(metrics, topics, campaignName),
    [metrics, topics, campaignName]
  );

  const handleApplyCleanedData = (
    entries: RawCommentEntry[],
    mode: 'replace' | 'append'
  ) => {
    if (mode === 'replace') {
      const result = cleanAndDeduplicateComments(entries);
      setCleanedComments(result.cleaned);
      setCleaningSummary(result.summary);
    } else {
      // Pertahankan koreksi manual yang sudah ada jika teksnya sama
      const manualOverrides = new Map<string, SentimentLabel>();
      for (const existing of cleanedComments) {
        if (existing.isManualOverride) {
          manualOverrides.set(existing.text.toLowerCase(), existing.sentiment);
        }
      }

      const existingAsRaw: RawCommentEntry[] = cleanedComments.map((c) => ({
        id: c.id,
        text: c.text,
        author: c.author,
        source: c.source,
        date: c.date,
      }));

      const combined = [...entries, ...existingAsRaw];
      const result = cleanAndDeduplicateComments(combined);

      const mergedWithOverrides = result.cleaned.map((item) => {
        const override = manualOverrides.get(item.text.toLowerCase());
        if (override) {
          return { ...item, sentiment: override, isManualOverride: true };
        }
        return item;
      });

      setCleanedComments(mergedWithOverrides);
      setCleaningSummary(result.summary);
    }

    setRawQueue([]);
    setMonitoringStatus('active');
    setEndedAt(null);
    setClassificationFilter('Semua');
    setActiveView('dashboard');
  };

  const handleUpdateSentiment = (id: string, sentiment: SentimentLabel) => {
    setCleanedComments((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, sentiment, isManualOverride: true }
          : item
      )
    );
  };

  const handleDeleteComment = (id: string) => {
    setCleanedComments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleFilterNegativeFromAlert = () => {
    setClassificationFilter('Negatif');
    setActiveView('classification');
  };

  const handleContinueMonitoring = () => {
    setMonitoringStatus('active');
    setEndedAt(null);
    setActiveView('input');
  };

  const handleEndProcess = () => {
    const timestamp = new Date().toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setMonitoringStatus('ended');
    setEndedAt(timestamp);
  };

  const handleStartNewSession = () => {
    setCampaignName('Topik Pemantauan Baru');
    setRawQueue([]);
    setCleanedComments([]);
    setCleaningSummary(null);
    setMonitoringStatus('active');
    setEndedAt(null);
    setClassificationFilter('Semua');
    setActiveView('input');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        campaignName={campaignName}
        metrics={metrics}
        monitoringStatus={monitoringStatus}
      />

      <main className="print-only-full flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeView === 'dashboard' && (
            <DashboardView
              campaignName={campaignName}
              metrics={metrics}
              cleaningSummary={cleaningSummary}
              topics={topics}
              trend={trend}
              recommendations={recommendations}
              comments={cleanedComments}
              monitoringStatus={monitoringStatus}
              onNavigate={setActiveView}
              onFilterNegative={handleFilterNegativeFromAlert}
            />
          )}

          {activeView === 'input' && (
            <DataInputView
              campaignName={campaignName}
              onChangeCampaignName={setCampaignName}
              rawQueue={rawQueue}
              onUpdateRawQueue={setRawQueue}
              onApplyCleanedData={handleApplyCleanedData}
              lastSummary={cleaningSummary}
            />
          )}

          {activeView === 'classification' && (
            <ClassificationView
              comments={cleanedComments}
              selectedFilter={classificationFilter}
              onChangeFilter={setClassificationFilter}
              onUpdateSentiment={handleUpdateSentiment}
              onDeleteComment={handleDeleteComment}
              onGoToInput={() => setActiveView('input')}
            />
          )}

          {activeView === 'report' && (
            <ReportView
              campaignName={campaignName}
              metrics={metrics}
              cleaningSummary={cleaningSummary}
              topics={topics}
              trend={trend}
              recommendations={recommendations}
              comments={cleanedComments}
              monitoringStatus={monitoringStatus}
              endedAt={endedAt}
              onContinueMonitoring={handleContinueMonitoring}
              onEndProcess={handleEndProcess}
              onStartNewSession={handleStartNewSession}
            />
          )}
        </div>
      </main>
    </div>
  );
}
