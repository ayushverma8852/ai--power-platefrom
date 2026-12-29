import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Play,
  FileQuestion,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useInterview } from '../../context/InterviewContext';
import { historyService } from '../../services/historyService';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';

export default function Performance() {
  const { history } = useInterview();
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadAnalytics() {
      setIsLoading(true);
      setAnalyticsError('');
      try {
        const res = await historyService.getPerformanceAnalytics();
        if (mounted) setAnalytics(res);
      } catch (err) {
        if (mounted) {
          setAnalyticsError(err.message || 'Failed to load performance analytics from backend.');
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadAnalytics();
    return () => {
      mounted = false;
    };
  }, [history.length]);

  const completedHistory = history.filter((h) => h.status === 'COMPLETED');
  const totalCompleted = completedHistory.length;
  const scores = completedHistory.map((h) => h.score ?? h.overallScore ?? 0);

  const avgScore =
    analytics?.overallAverageScore !== undefined && totalCompleted > 0
      ? Math.round(analytics.overallAverageScore)
      : totalCompleted > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / totalCompleted)
      : 0;

  const bestScore =
    analytics?.bestScore !== undefined && totalCompleted > 0
      ? analytics.bestScore
      : totalCompleted > 0
      ? Math.max(...scores)
      : 0;

  const totalQuestionsPracticed = completedHistory.reduce(
    (sum, item) => sum + (item.questionCount || 0),
    0
  );

  // Authoritative score trend from backend or completed history
  const trendData =
    analytics?.scoreTrend && analytics.scoreTrend.length > 0
      ? analytics.scoreTrend.map((pt, idx) => ({
          label: pt.date || `#${idx + 1}`,
          technology: pt.technology,
          score: pt.score ?? 0,
        }))
      : [...completedHistory].reverse().map((item, idx) => ({
          label: item.date || `#${idx + 1}`,
          technology: item.technology,
          score: item.score ?? item.overallScore ?? 0,
        }));

  // Authoritative technology-wise performance (only technologies actually attempted)
  const techPerformance =
    analytics?.technologyPerformance && analytics.technologyPerformance.length > 0
      ? analytics.technologyPerformance.map((t) => ({
          technology: t.technology,
          averageScore: Math.round(t.averageScore || 0),
          interviewsCount: t.interviewsCount || 0,
        }))
      : Object.values(
          completedHistory.reduce((acc, item) => {
            const tech = item.technology || 'Other';
            if (!acc[tech]) {
              acc[tech] = { technology: tech, total: 0, count: 0 };
            }
            acc[tech].total += item.score ?? item.overallScore ?? 0;
            acc[tech].count += 1;
            return acc;
          }, {})
        ).map((entry) => ({
          technology: entry.technology,
          averageScore: Math.round(entry.total / entry.count),
          interviewsCount: entry.count,
        }));

  const strongTopics = analytics?.strongTopics || [];
  const weakTopics = analytics?.weakTopics || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Performance Analytics"
        description="Track score progression, technology-level averages, and topic strengths based on your evaluated interviews."
        actions={
          <Link to="/start-interview">
            <Button variant="primary" size="sm" icon={Play}>
              Start Practice Session
            </Button>
          </Link>
        }
      />

      {analyticsError && <AlertBanner variant="error" message={analyticsError} />}

      {isLoading && !analytics && (
        <div className="text-xs text-slate-500">Loading analytics from backend...</div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Average Score"
          value={totalCompleted > 0 ? `${avgScore}%` : '—'}
          subtitle={
            totalCompleted > 0
              ? avgScore >= 75
                ? 'Above 75% readiness target'
                : 'Target benchmark: 75%+'
              : 'No completed interviews yet'
          }
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Best Performance"
          value={totalCompleted > 0 ? `${bestScore}%` : '—'}
          subtitle={
            totalCompleted > 0 ? 'Highest completed session score' : 'Complete a session to record'
          }
          icon={Trophy}
          color="amber"
        />
        <StatCard
          title="Completed Interviews"
          value={totalCompleted}
          subtitle="Evaluated mock rounds"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Questions Evaluated"
          value={totalQuestionsPracticed}
          subtitle="Across all completed sessions"
          icon={FileQuestion}
          color="navy"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card
          className="lg:col-span-7"
          title="Score History"
          subtitle="Chronological evaluation scores across completed interviews"
        >
          {trendData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/70 p-6">
              <TrendingUp className="w-6 h-6 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-800">No score history available</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Complete your first interview to populate your score trend chart.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="perfTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#202A44" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#202A44" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#202A44',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#EFE3CE',
                      fontSize: '12px',
                    }}
                    formatter={(val, _name, item) => [
                      `${val}%`,
                      item?.payload?.technology || 'Score',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#202A44"
                    strokeWidth={2.5}
                    fill="url(#perfTrendFill)"
                    dot={{ r: 3.5, fill: '#202A44', stroke: '#EFE3CE', strokeWidth: 2 }}
                    activeDot={{ r: 5.5, fill: '#202A44', stroke: '#EFE3CE', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          className="lg:col-span-5"
          title="Performance by Technology"
          subtitle="Average score per evaluated stack"
        >
          {techPerformance.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/70 p-6">
              <BarChart3 className="w-6 h-6 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-800">No technology breakdown yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Scores grouped by technology will appear after completing sessions.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={techPerformance}
                    margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="technology" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#202A44',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#EFE3CE',
                        fontSize: '12px',
                      }}
                      formatter={(val, _name, item) => [
                        `${val}% (${item?.payload?.interviewsCount || 0} sessions)`,
                        'Average',
                      ]}
                    />
                    <Bar dataKey="averageScore" fill="#202A44" radius={[6, 6, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                {techPerformance.map((item) => (
                  <div
                    key={item.technology}
                    className="flex items-center justify-between py-1"
                  >
                    <span className="font-medium text-slate-800">{item.technology}</span>
                    <span className="text-slate-500 tabular-nums">
                      {item.interviewsCount} session{item.interviewsCount === 1 ? '' : 's'} •{' '}
                      <strong className="text-slate-900">{item.averageScore}%</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Strengths, Weaknesses & Improvement Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          title="Strong Topics"
          subtitle="Topics averaging 75% or higher across evaluated answers"
        >
          {strongTopics.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/70">
              No topics have reached the 75% mastery threshold yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {strongTopics.map((topic, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/60 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="text-xs sm:text-sm font-medium text-slate-900 truncate">
                      {topic}
                    </span>
                  </div>
                  <Badge variant="emerald" size="sm">
                    75%+ Avg
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Focus Areas & Recommendations"
          subtitle="Topics averaging below 70% that benefit from targeted review"
        >
          {weakTopics.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg bg-slate-50/70">
              {totalCompleted === 0
                ? 'Complete mock interviews to identify topics needing additional review.'
                : 'No topics currently below the 70% threshold.'}
            </div>
          ) : (
            <div className="space-y-3">
              {weakTopics.map((topic, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/60 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      {topic}
                    </span>
                    <Badge variant="amber" size="sm">
                      Below 70%
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-700 flex items-start gap-1.5 leading-relaxed">
                    <Target className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <span>
                      Revisit past evaluation model answers for {topic} and schedule a focused practice round.
                    </span>
                  </p>
                </div>
              ))}

              <div className="pt-1 flex justify-end">
                <Link to="/resources">
                  <Button variant="secondary" size="sm">
                    Browse Study Resources
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
