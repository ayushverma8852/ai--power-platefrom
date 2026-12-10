import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Play,
  CheckCircle2,
  Trophy,
  Layers,
  TrendingUp,
  ArrowRight,
  BookOpen,
  FileText,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useInterview } from '../../context/InterviewContext';
import { checkAiServiceStatus } from '../../services/aiService';
import { historyService } from '../../services/historyService';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';
import EmptyState from '../../components/common/EmptyState';
import FormSelect from '../../components/common/FormSelect';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const RESOURCE_SHORTCUTS = [
  {
    title: 'Java & Spring Boot',
    subtitle: 'JVM, OOP, Concurrency & Collections',
    category: 'Java',
  },
  {
    title: 'Python & Async',
    subtitle: 'GIL, Decorators, Data Structures',
    category: 'Python',
  },
  {
    title: 'React & JavaScript',
    subtitle: 'Hooks, Event Loop & State Patterns',
    category: 'React',
  },
  {
    title: 'SQL & System Design',
    subtitle: 'Indexing, Joins, ACID & Architecture',
    category: 'SQL',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { history, isHistoryLoading, startInterview, fetchAndLoadEvaluation, resumeInterview } =
    useInterview();

  const [summary, setSummary] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [actionError, setActionError] = useState('');

  // Quick Start Form state
  const [tech, setTech] = useState('Java');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [interviewType, setInterviewType] = useState('Technical');
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    let mounted = true;
    checkAiServiceStatus().then((res) => {
      if (mounted) setAiStatus(res);
    });
    historyService
      .getPerformanceSummary()
      .then((res) => {
        if (mounted && res) setSummary(res);
      })
      .catch(() => {
        // Fallback smoothly to InterviewContext history already synced from backend
      });
    return () => {
      mounted = false;
    };
  }, [history.length]);

  const completedHistory = history.filter((h) => h.status === 'COMPLETED');
  const inProgressSession = history.find((h) => h.status === 'IN_PROGRESS');

  const completedCount =
    summary?.completedInterviews !== undefined
      ? Number(summary.completedInterviews)
      : completedHistory.length;

  const totalSessions =
    summary?.totalInterviews !== undefined
      ? Number(summary.totalInterviews)
      : history.length;

  const avgScore =
    summary?.averageScore !== undefined && completedCount > 0
      ? Math.round(summary.averageScore)
      : completedHistory.length > 0
      ? Math.round(
          completedHistory.reduce((acc, h) => acc + (h.score ?? h.overallScore ?? 0), 0) /
            completedHistory.length
        )
      : 0;

  const bestScore =
    summary?.bestScore !== undefined && completedCount > 0
      ? summary.bestScore
      : completedHistory.length > 0
      ? Math.max(...completedHistory.map((h) => h.score ?? h.overallScore ?? 0))
      : 0;

  const technologiesCount = summary?.technologyAverageScores
    ? Object.keys(summary.technologyAverageScores).length
    : new Set(completedHistory.map((h) => h.technology).filter(Boolean)).size;

  // Chronological score trend from actual completed sessions (up to last 8)
  const trendData = [...completedHistory]
    .reverse()
    .slice(-8)
    .map((item, idx) => ({
      session: `#${idx + 1}`,
      date: item.date,
      technology: item.technology,
      score: item.score ?? item.overallScore ?? 0,
    }));

  const recentRecords = history.slice(0, 5);

  const handleStartInterview = async (e) => {
    e.preventDefault();
    const count = Number(questionCount);
    if (!tech || !difficulty || !interviewType || count < 1 || count > 15) {
      setActionError('Please select valid interview configuration options.');
      return;
    }

    setIsStarting(true);
    setActionError('');
    try {
      await startInterview({
        technology: tech,
        difficulty,
        questionCount: count,
        interviewType,
      });
      navigate('/interview-session');
    } catch (err) {
      setActionError(err.message || 'Failed to start interview session.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleOpenRecord = async (item) => {
    setActionError('');
    try {
      if (item.status === 'IN_PROGRESS') {
        await resumeInterview(item.id);
        navigate('/interview-session');
        return;
      }
      await fetchAndLoadEvaluation(item);
      navigate('/evaluation');
    } catch (err) {
      setActionError(err.message || 'Failed to open interview record.');
    }
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'Candidate';

  return (
    <div className="space-y-6">
      {/* Compact Personalized Welcome Header */}
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {user?.targetRole
              ? `Preparing for ${user.targetRole}${user?.experienceLevel ? ` • ${user.experienceLevel}` : ''}`
              : 'Track your interview progress, start a practice session, and review evaluations.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {inProgressSession && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleOpenRecord(inProgressSession)}
            >
              Resume {inProgressSession.technology} Session
            </Button>
          )}
          <Link to="/start-interview">
            <Button variant="primary" size="sm" icon={Play}>
              Start New Interview
            </Button>
          </Link>
        </div>
      </div>

      {/* AI Configuration / Action Error Alerts */}
      {aiStatus && !aiStatus.success && (
        <AlertBanner
          variant="warning"
          title="AI Service Attention:"
          message={aiStatus.error}
          action={
            <Link
              to="/settings"
              className="text-xs font-semibold text-amber-900 underline whitespace-nowrap"
            >
              Check Diagnostics
            </Link>
          }
        />
      )}

      {actionError && <AlertBanner variant="error" message={actionError} />}

      {/* 4 KPI Stat Cards (100% Backend Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Interviews Completed"
          value={completedCount}
          subtitle={
            totalSessions > completedCount
              ? `${totalSessions} total (${totalSessions - completedCount} in progress)`
              : 'Evaluated sessions'
          }
          icon={CheckCircle2}
          color="blue"
        />
        <StatCard
          title="Average Score"
          value={completedCount > 0 ? `${avgScore}%` : '—'}
          subtitle={
            completedCount > 0
              ? 'Mean score across completed rounds'
              : 'Complete a session to calculate'
          }
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          title="Best Performance"
          value={completedCount > 0 ? `${bestScore}%` : '—'}
          subtitle={
            completedCount > 0
              ? 'Highest recorded session score'
              : 'No completed sessions yet'
          }
          icon={Trophy}
          color="amber"
        />
        <StatCard
          title="Technologies Practiced"
          value={technologiesCount}
          subtitle={
            technologiesCount > 0
              ? 'Distinct stacks evaluated'
              : '5 technology tracks available'
          }
          icon={Layers}
          color="navy"
        />
      </div>

      {/* Middle Row: Quick Start Form (Left) & Performance Trend Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Quick Start Interview Panel */}
        <Card
          className="lg:col-span-5 flex flex-col"
          title="Quick Start Interview"
          subtitle="Configure and launch a practice session"
          action={
            <Link
              to="/start-interview"
              className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Full setup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <form onSubmit={handleStartInterview} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormSelect
                label="Technology"
                value={tech}
                onChange={(e) => setTech(e.target.value)}
                options={[
                  { value: 'Java', label: 'Java' },
                  { value: 'Python', label: 'Python' },
                  { value: 'JavaScript', label: 'JavaScript' },
                  { value: 'React', label: 'React' },
                  { value: 'SQL', label: 'SQL' },
                ]}
              />

              <FormSelect
                label="Difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                options={[
                  { value: 'Beginner', label: 'Beginner' },
                  { value: 'Intermediate', label: 'Intermediate' },
                  { value: 'Advanced', label: 'Advanced' },
                ]}
              />

              <FormSelect
                label="Questions"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                options={[
                  { value: 3, label: '3 Questions (~10 min)' },
                  { value: 5, label: '5 Questions (~15 min)' },
                  { value: 10, label: '10 Questions (~30 min)' },
                  { value: 15, label: '15 Questions (~45 min)' },
                ]}
              />

              <FormSelect
                label="Interview Type"
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                options={[
                  { value: 'Technical', label: 'Technical Round' },
                  { value: 'HR', label: 'HR / Behavioral' },
                  { value: 'Mixed', label: 'Mixed (Tech + HR)' },
                ]}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={isStarting}
              icon={Play}
              className="w-full"
            >
              {isStarting ? 'Generating Questions...' : 'Start Interview'}
            </Button>
          </form>
        </Card>

        {/* Performance Trend Chart */}
        <Card
          className="lg:col-span-7 flex flex-col"
          title="Performance Trend"
          subtitle="Score history across your completed interviews"
          action={
            <Link
              to="/performance"
              className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Full analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          {trendData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/70 p-6">
              <TrendingUp className="w-6 h-6 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-800">
                No completed interviews yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Complete your first session to visualize your score trend over time.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashScoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(value, _name, props) => [
                      `${value}%`,
                      props?.payload?.technology || 'Score',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#1D4ED8"
                    strokeWidth={2}
                    fill="url(#dashScoreFill)"
                    dot={{ r: 3.5, fill: '#1D4ED8', stroke: '#fff', strokeWidth: 2 }}
                    activeDot={{ r: 5, fill: '#1E3A8A' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Bottom Row: Recent Interview Activity Table & Study Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card
          className="lg:col-span-7"
          title="Recent Interview Activity"
          subtitle="Latest recorded interview sessions"
          bodyClassName="p-0"
          action={
            <Link
              to="/history"
              className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          {isHistoryLoading && recentRecords.length === 0 ? (
            <div className="p-8">
              <LoadingSpinner label="Loading recent sessions..." />
            </div>
          ) : recentRecords.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileText}
                title="No interview activity yet"
                description="Your completed and in-progress sessions will appear here."
                className="border-0 p-4"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-5">Technology</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {recentRecords.map((item) => {
                    const isCompleted = item.status === 'COMPLETED';
                    const scoreVal = item.score ?? item.overallScore ?? 0;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-5 font-medium text-slate-900">
                          <div>{item.technology}</div>
                          <div className="text-[11px] text-slate-500 font-normal">
                            {item.difficulty}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-xs">
                          {item.interviewType}
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-xs tabular-nums">
                          {item.date}
                        </td>
                        <td className="py-3 px-4">
                          {isCompleted ? (
                            <Badge
                              variant={
                                scoreVal >= 75
                                  ? 'emerald'
                                  : scoreVal >= 50
                                  ? 'brand'
                                  : 'amber'
                              }
                              size="sm"
                              className="tabular-nums"
                            >
                              {scoreVal}%
                            </Badge>
                          ) : (
                            <Badge variant="amber" size="sm">
                              In Progress
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenRecord(item)}
                            className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
                          >
                            {isCompleted ? 'View Report' : 'Resume'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Preparation Resources */}
        <Card
          className="lg:col-span-5"
          title="Preparation Resources"
          subtitle="Official documentation and topic guides"
          action={
            <Link
              to="/resources"
              className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
            >
              <span>All resources</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="space-y-2.5">
            {RESOURCE_SHORTCUTS.map((res) => (
              <Link
                key={res.category}
                to={`/resources?category=${encodeURIComponent(res.category)}`}
                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-slate-50 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 flex items-center justify-center shrink-0">
                    {res.category === 'SQL' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <BookOpen className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {res.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {res.subtitle}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
