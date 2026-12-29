import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Download,
  ChevronDown,
  ChevronUp,
  Target,
  Check,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { useInterview } from '../../context/InterviewContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ProgressBar from '../../components/common/ProgressBar';
import EmptyState from '../../components/common/EmptyState';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function Evaluation() {
  const { id: routeEvaluationId } = useParams();
  const { latestEvaluation, fetchAndLoadEvaluation } = useInterview();
  const evaluation = latestEvaluation;

  const [expandedQuestions, setExpandedQuestions] = useState({ 0: true });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingRouteEval, setIsLoadingRouteEval] = useState(false);
  const [refreshError, setRefreshError] = useState('');

  useEffect(() => {
    if (!routeEvaluationId) return;
    const currentId = evaluation?.backendInterviewId || evaluation?.id;
    if (String(currentId) === String(routeEvaluationId)) return;

    let mounted = true;
    setIsLoadingRouteEval(true);
    setRefreshError('');
    fetchAndLoadEvaluation({ id: routeEvaluationId, backendInterviewId: routeEvaluationId })
      .catch((err) => {
        if (mounted) {
          setRefreshError(err.message || 'Failed to load evaluation report.');
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingRouteEval(false);
      });
    return () => {
      mounted = false;
    };
  }, [routeEvaluationId]);

  const toggleAccordion = (idx) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const setAllExpanded = (expanded) => {
    const next = {};
    (evaluation?.questionReviews || []).forEach((_, idx) => {
      next[idx] = expanded;
    });
    setExpandedQuestions(next);
  };

  const handleRefreshEvaluation = async () => {
    const interviewId = evaluation?.backendInterviewId || evaluation?.id;
    if (!interviewId) {
      setRefreshError('No interview ID found to refresh evaluation.');
      return;
    }

    setIsRefreshing(true);
    setRefreshError('');
    try {
      await fetchAndLoadEvaluation({ id: interviewId, backendInterviewId: interviewId });
    } catch (err) {
      setRefreshError(err.message || 'Failed to refresh evaluation from backend.');
    } finally {
      setIsRefreshing(false);
    }
  };

  if (isLoadingRouteEval) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner label="Loading evaluation report..." />
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="max-w-lg mx-auto py-10">
        <EmptyState
          icon={FileText}
          title="No evaluation report selected"
          description="Complete a mock interview session or select a completed session from Interview History to view its evaluation report."
          action={
            <div className="flex items-center gap-3">
              <Link to="/history">
                <Button variant="secondary" size="sm">
                  Interview History
                </Button>
              </Link>
              <Link to="/start-interview">
                <Button variant="primary" size="sm">
                  Start Interview
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const score = evaluation.overallScore || 0;
  const reviews = evaluation.questionReviews || [];
  const scoreColor =
    score >= 75 ? '#15803D' : score >= 50 ? '#202A44' : '#B45309';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interview Evaluation Report"
        description={`${evaluation.technology || 'Technical'} • ${
          evaluation.difficulty || 'Intermediate'
        } • ${evaluation.interviewType || 'Technical'} • ${evaluation.date || ''}`}
        badge={
          <Badge variant="emerald" dot>
            Completed Evaluation
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              loading={isRefreshing}
              onClick={handleRefreshEvaluation}
            >
              Refresh
            </Button>
            <Link to="/start-interview">
              <Button variant="secondary" size="sm" icon={RotateCcw}>
                Practice Again
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              icon={Download}
              onClick={() => window.print()}
            >
              Export / Print
            </Button>
          </div>
        }
      />

      {refreshError && <AlertBanner variant="error" message={refreshError} />}

      {/* Overall Scorecard */}
      <div className="bg-white/95 rounded-3xl border border-[#202A44]/[0.07] shadow-[0_10px_30px_-16px_rgba(32,42,68,0.14)] p-6 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#202A44]/25 hover:shadow-[0_18px_38px_-16px_rgba(32,42,68,0.24)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 flex flex-col items-center justify-center md:border-r border-slate-200 pb-6 md:pb-0 md:pr-6 border-b md:border-b-0">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="8"
                  strokeDasharray={`${(score / 100) * 251.2} 251.2`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900 tabular-nums">
                  {score}
                </span>
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  / 100
                </span>
              </div>
            </div>

            <div className="mt-3">
              <Badge
                variant={
                  score >= 85
                    ? 'emerald'
                    : score >= 70
                    ? 'brand'
                    : score >= 50
                    ? 'amber'
                    : 'rose'
                }
              >
                {evaluation.grade || 'Evaluated'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Evaluated by {evaluation.aiModelUsed || 'AI Service'}
            </p>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Evaluation Criteria Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Averaged across {reviews.length} evaluated question{reviews.length === 1 ? '' : 's'}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(evaluation.detailedMetrics || []).map((metric, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{metric.name}</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {metric.score}%
                    </span>
                  </div>
                  <ProgressBar
                    value={metric.score}
                    max={100}
                    color={metric.score >= 75 ? 'emerald' : metric.score >= 50 ? 'brand' : 'amber'}
                    size="sm"
                    showLabel={false}
                  />
                  <p className="text-[11px] text-slate-500">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Strengths & Areas for Improvement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          title="Key Strengths"
          subtitle="Concepts and explanations demonstrated well"
        >
          <ul className="space-y-2.5">
            {(evaluation.strengths || []).map((strength, idx) => (
              <li
                key={idx}
                className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-start gap-2.5 text-xs text-slate-800 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Areas for Improvement"
          subtitle="Missing concepts or depth to reinforce"
        >
          <ul className="space-y-2.5">
            {(evaluation.areasForImprovement || []).map((area, idx) => (
              <li
                key={idx}
                className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-slate-800 leading-relaxed"
              >
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Question-by-Question Analysis */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Question-by-Question Review ({reviews.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect your submitted response, concept coverage, and benchmark answer for each question.
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <Button variant="secondary" size="sm" onClick={() => setAllExpanded(true)}>
              Expand All
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setAllExpanded(false)}>
              Collapse All
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {reviews.map((rev, idx) => {
            const isExpanded = Boolean(expandedQuestions[idx]);
            return (
              <div
                key={idx}
                className="bg-white/95 rounded-3xl border border-[#202A44]/[0.07] shadow-[0_8px_24px_-14px_rgba(32,42,68,0.12)] overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#202A44]/25 hover:shadow-[0_18px_38px_-16px_rgba(32,42,68,0.24)]"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(idx)}
                  aria-expanded={isExpanded}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-[#EFE3CE]/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-[#202A44] text-[#EFE3CE] font-semibold text-xs flex items-center justify-center shrink-0 tabular-nums">
                      Q{rev.questionNumber || idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                        <span className="text-[#202A44] font-semibold">{rev.topic}</span>
                        <span>•</span>
                        <span>{rev.difficulty || evaluation.difficulty}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#202A44] mt-0.5 line-clamp-1">
                        {rev.questionText}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge
                      variant={
                        rev.score >= 75 ? 'emerald' : rev.score >= 50 ? 'brand' : 'amber'
                      }
                      className="tabular-nums"
                    >
                      {rev.score} / 100
                    </Badge>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-slate-100 space-y-4">
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-semibold text-slate-800 block mb-1">
                        Question
                      </span>
                      <p className="text-slate-700 leading-relaxed">{rev.questionText}</p>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-slate-800 block">
                        Your Submitted Answer
                      </span>
                      <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {rev.candidateAnswer || 'No answer submitted.'}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Correctness</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {rev.correctnessScore ?? 0} / 100
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Relevance</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {rev.relevanceScore ?? 0} / 100
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Completeness</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {rev.completenessScore ?? 0} / 100
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                        <span className="text-slate-500 block text-[11px]">Overall</span>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {rev.score ?? 0} / 100
                        </span>
                      </div>
                    </div>

                    {((rev.strengths && rev.strengths.length > 0) ||
                      (rev.weaknesses && rev.weaknesses.length > 0)) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {rev.strengths && rev.strengths.length > 0 && (
                          <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 space-y-1">
                            <span className="font-semibold text-emerald-900 block">
                              Strengths
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-emerald-900">
                              {rev.strengths.map((s, sIdx) => (
                                <li key={sIdx}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {rev.weaknesses && rev.weaknesses.length > 0 && (
                          <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 space-y-1">
                            <span className="font-semibold text-amber-900 block">
                              Weaknesses
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-amber-900">
                              {rev.weaknesses.map((w, wIdx) => (
                                <li key={wIdx}>{w}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {rev.improvements && rev.improvements.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-[#EFE3CE]/35 border border-[#202A44]/15 text-xs text-[#202A44]">
                        <span className="font-semibold flex items-center gap-1.5 text-[#202A44]">
                          <Target className="w-3.5 h-3.5 text-[#202A44]" />
                          Suggested Improvements
                        </span>
                        <ul className="list-disc pl-5 space-y-0.5 text-slate-700">
                          {rev.improvements.map((imp, iIdx) => (
                            <li key={iIdx}>{imp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {((rev.matchedKeywords && rev.matchedKeywords.length > 0) ||
                      (rev.missedKeywords && rev.missedKeywords.length > 0)) && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-slate-800 block">
                          Concept Coverage
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(rev.matchedKeywords || []).map((kw, kIdx) => (
                            <span
                              key={`m-${kIdx}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-emerald-50 text-emerald-800 border border-emerald-200"
                            >
                              <Check className="w-3 h-3 text-emerald-700" />
                              {kw}
                            </span>
                          ))}
                          {(rev.missedKeywords || []).map((kw, kIdx) => (
                            <span
                              key={`x-${kIdx}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-rose-50 text-rose-800 border border-rose-200"
                            >
                              <span>×</span>
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="p-3.5 rounded-2xl bg-[#EFE3CE]/55 border border-[#202A44]/15 text-xs text-[#202A44]">
                      <span className="font-semibold text-[#202A44] block mb-1">
                        Evaluator Feedback
                      </span>
                      <p className="leading-relaxed">{rev.feedback}</p>
                    </div>

                    {rev.sampleIdealAnswer && (
                      <div className="p-4 rounded-2xl bg-[#202A44] text-[#EFE3CE] space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#EFE3CE] flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" />
                            Benchmark Model Answer
                          </span>
                        </div>
                        <p className="text-xs text-[#EFE3CE]/90 leading-relaxed whitespace-pre-wrap">
                          {rev.sampleIdealAnswer}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="bg-white/95 rounded-3xl border border-[#202A44]/[0.07] shadow-[0_10px_28px_-16px_rgba(32,42,68,0.14)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Next Steps</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Review longitudinal score trends in Performance or revisit past sessions in History.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/history">
            <Button variant="secondary" size="sm">
              Interview History
            </Button>
          </Link>
          <Link to="/performance">
            <Button variant="primary" size="sm" iconRight={ArrowRight}>
              View Performance
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
