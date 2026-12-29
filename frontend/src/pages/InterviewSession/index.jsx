import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Send,
  Check,
  FileCheck2,
  Play,
  Code2,
} from 'lucide-react';
import { useInterview } from '../../context/InterviewContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import ProgressBar from '../../components/common/ProgressBar';
import Modal from '../../components/common/Modal';
import AlertBanner from '../../components/common/AlertBanner';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function InterviewSession() {
  const navigate = useNavigate();
  const {
    config,
    activeSession,
    isSavingAnswer,
    saveError,
    retrySaveCurrentAnswer,
    saveAnswer,
    nextQuestion,
    prevQuestion,
    jumpToQuestion,
    completeInterview,
    resumeInterview,
  } = useInterview();

  const [sessionError, setSessionError] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  // Restore saved in-progress session on browser refresh if present
  useEffect(() => {
    if (!activeSession.isActive && (!activeSession.questions || activeSession.questions.length === 0)) {
      const savedInterviewId = sessionStorage.getItem('interviewprep_active_interview_id');
      if (savedInterviewId) {
        setIsRestoring(true);
        resumeInterview(savedInterviewId)
          .then((result) => {
            if (result?.status === 'COMPLETED') {
              navigate('/evaluation', { replace: true });
            }
          })
          .catch((err) => {
            sessionStorage.removeItem('interviewprep_active_interview_id');
            setSessionError(err.message || 'Failed to restore interview session.');
          })
          .finally(() => {
            setIsRestoring(false);
          });
      }
    }
  }, []);

  const questions = activeSession.questions || [];
  const currentIndex = activeSession.currentIndex || 0;
  const currentQuestion = questions[currentIndex] || questions[0];
  const currentAnswer = currentQuestion ? activeSession.answers[currentQuestion.id] || '' : '';

  const [seconds, setSeconds] = useState(() => activeSession.timeElapsed || 0);
  useEffect(() => {
    if (activeSession.timeElapsed && activeSession.timeElapsed > seconds) {
      setSeconds(activeSession.timeElapsed);
    }
  }, [activeSession.timeElapsed]);

  const [showHint, setShowHint] = useState(false);
  const [useCodeMode, setUseCodeMode] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [finishError, setFinishError] = useState('');
  const [isFinishRateLimit, setIsFinishRateLimit] = useState(false);
  const [finishRequiresQuotaReset, setFinishRequiresQuotaReset] = useState(false);
  const [finishRetryCooldown, setFinishRetryCooldown] = useState(0);
  const isEvaluatingRef = useRef(false);

  useEffect(() => {
    if (finishRetryCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setFinishRetryCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [finishRetryCooldown > 0]);

  const [uiPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem('interviewprep_ui_prefs');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore invalid JSON
    }
    return {
      showTimerByDefault: true,
      showHintsToggle: true,
      confirmBeforeSubmit: true,
    };
  });

  useEffect(() => {
    setShowHint(false);
  }, [currentIndex]);

  useEffect(() => {
    if (!currentQuestion) return;
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [Boolean(currentQuestion)]);

  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleAnswerChange = (e) => {
    if (currentQuestion) {
      saveAnswer(currentQuestion.id, e.target.value);
    }
  };

  const handleAnswerKeyDown = (e) => {
    if (useCodeMode && e.key === 'Tab' && currentQuestion) {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextVal = `${currentAnswer.slice(0, start)}  ${currentAnswer.slice(end)}`;
      saveAnswer(currentQuestion.id, nextVal);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handleFinish = async () => {
    if (isEvaluatingRef.current || isEvaluating) return;
    isEvaluatingRef.current = true;
    setIsEvaluating(true);
    setFinishError('');
    setIsFinishRateLimit(false);
    setFinishRequiresQuotaReset(false);

    try {
      await completeInterview();
      setIsEvaluating(false);
      setFinishRetryCooldown(0);
      setShowFinishModal(false);
      navigate('/evaluation');
    } catch (err) {
      const msg = err?.message || 'Evaluation failed. Please try again.';
      const rateLimited =
        err?.status === 429 ||
        err?.isRateLimit ||
        err?.code === 'ERR_RATE_LIMIT' ||
        /rate limit/i.test(msg);
      setIsEvaluating(false);
      setIsFinishRateLimit(rateLimited);
      setFinishError(msg);
      const needsReset = Boolean(
        err?.requiresQuotaReset ||
        err?.rateLimitScope === 'daily_quota' ||
        /daily|quota reset/i.test(msg)
      );
      setFinishRequiresQuotaReset(rateLimited && needsReset);
      if (rateLimited && !needsReset) {
        setFinishRetryCooldown(err?.retryAfterSeconds || 10);
      } else {
        setFinishRetryCooldown(0);
      }
    } finally {
      isEvaluatingRef.current = false;
    }
  };

  if (isRestoring) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner label="Restoring interview session..." />
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="max-w-lg mx-auto py-10 space-y-4">
        <AlertBanner variant="error" title="Session Error:" message={sessionError} />
        <div className="text-center">
          <Link to="/start-interview">
            <Button variant="primary" size="md">
              Go to Interview Setup
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="max-w-lg mx-auto py-10">
        <EmptyState
          icon={Play}
          title="No active interview session"
          description="Configure a new interview session or resume an in-progress round from your interview history."
          action={
            <div className="flex items-center gap-3">
              <Link to="/history">
                <Button variant="secondary" size="sm">
                  View History
                </Button>
              </Link>
              <Link to="/start-interview">
                <Button variant="primary" size="sm" icon={Play}>
                  Start Interview
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const answeredCount = Object.keys(activeSession.answers || {}).filter(
    (k) => (activeSession.answers[k] || '').trim().length > 0
  ).length;

  const totalQuestions = questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const words = currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).filter(Boolean).length : 0;
  const chars = currentAnswer.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  const handleFinishTrigger = () => {
    if (uiPrefs.confirmBeforeSubmit === false && answeredCount === totalQuestions) {
      setShowFinishModal(true);
      handleFinish();
      return;
    }
    setShowFinishModal(true);
  };

  return (
    <div className="space-y-5">
      {/* Top Session Bar */}
      <div className="bg-white/95 rounded-3xl border border-[#202A44]/[0.07] shadow-[0_10px_28px_-16px_rgba(32,42,68,0.14)] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="navy">{config.technology}</Badge>
          <Badge variant="slate">{config.difficulty}</Badge>
          <Badge variant="brand">{config.interviewType}</Badge>
          <span className="text-xs text-slate-500 ml-1 tabular-nums">
            {answeredCount} of {totalQuestions} answered
          </span>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3">
          {uiPrefs.showTimerByDefault !== false && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-600" />
              <span>{formatTimer(seconds)}</span>
            </div>
          )}

          <Button
            variant="navy"
            size="sm"
            disabled={isSavingAnswer || isEvaluating}
            onClick={handleFinishTrigger}
          >
            Finish Interview
          </Button>
        </div>
      </div>

      {/* Progress & Question Navigation */}
      <Card bodyClassName="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-medium text-slate-700">
          <span>
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span className="text-slate-500 tabular-nums">{progressPercent}% through session</span>
        </div>

        <ProgressBar value={progressPercent} max={100} color="brand" size="sm" showLabel={false} />

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {questions.map((q, idx) => {
            const isAnswered = (activeSession.answers[q.id] || '').trim().length > 0;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                disabled={isSavingAnswer || isEvaluating}
                onClick={() => jumpToQuestion(idx)}
                title={`Question ${idx + 1}${q.topic ? `: ${q.topic}` : ''}`}
                className={`w-8 h-8 rounded-xl text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 tabular-nums ${
                  isCurrent
                    ? 'bg-[#202A44] text-[#EFE3CE] shadow-sm'
                    : isAnswered
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                    : 'bg-[#EFE3CE]/60 text-[#202A44] hover:bg-[#EFE3CE]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Question & Answer Workspace */}
      <Card bodyClassName="p-5 sm:p-6 space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="brand" size="sm">
                Topic: {currentQuestion.topic}
              </Badge>
              {currentQuestion.difficulty && (
                <Badge variant="slate" size="sm">
                  {currentQuestion.difficulty}
                </Badge>
              )}
            </div>

            {uiPrefs.showHintsToggle !== false && currentQuestion.hint && (
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="text-xs font-semibold text-[#202A44] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </button>
            )}
          </div>

          <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
            {currentQuestion.question}
          </h2>

          {showHint && currentQuestion.hint && (
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <span className="font-semibold block mb-0.5">Preparation Hint</span>
              <p className="leading-relaxed">{currentQuestion.hint}</p>
            </div>
          )}
        </div>

        {/* Answer Input */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="candidate-answer" className="font-semibold text-[#202A44]">
              Your Answer
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setUseCodeMode((prev) => !prev)}
                aria-pressed={useCodeMode}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                  useCodeMode
                    ? 'bg-[#202A44] text-[#EFE3CE] border-[#202A44]'
                    : 'bg-[#EFE3CE]/50 text-[#202A44] border-[#202A44]/20 hover:bg-[#EFE3CE]'
                }`}
                title="Toggle monospace font and Tab indentation for code answers"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>{useCodeMode ? 'Code Mode On' : 'Code Mode'}</span>
              </button>
              <div className="flex items-center gap-2 text-slate-500 tabular-nums">
                <span>{words} words</span>
                <span>•</span>
                <span>{chars} characters</span>
              </div>
            </div>
          </div>

          <textarea
            id="candidate-answer"
            value={currentAnswer}
            onChange={handleAnswerChange}
            onKeyDown={handleAnswerKeyDown}
            rows={9}
            placeholder="Write a structured response covering core principles, trade-offs, and practical examples..."
            className={`w-full p-3.5 rounded-2xl border border-[#202A44]/20 text-sm text-[#202A44] placeholder-slate-400 focus:outline-none focus:border-[#202A44] focus:ring-2 focus:ring-[#202A44]/15 transition-colors resize-y leading-relaxed ${
              useCodeMode ? 'font-mono bg-[#FAF5EB]/60 text-[13px]' : 'bg-white'
            }`}
          />

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {isSavingAnswer
                  ? 'Saving answer to server...'
                  : 'Answers are saved automatically when switching questions or finishing.'}
              </span>
            </span>
          </div>

          {saveError && (
            <AlertBanner
              variant="error"
              message={saveError}
              action={
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isSavingAnswer}
                  onClick={retrySaveCurrentAnswer}
                >
                  {isSavingAnswer ? 'Retrying...' : 'Retry Save'}
                </Button>
              }
            />
          )}
        </div>

        {/* Navigation Controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="md"
            icon={ChevronLeft}
            onClick={prevQuestion}
            disabled={currentIndex === 0 || isSavingAnswer || isEvaluating}
            className="w-full sm:w-auto"
          >
            {isSavingAnswer ? 'Saving...' : 'Previous'}
          </Button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isLastQuestion ? (
              <Button
                variant="primary"
                size="md"
                iconRight={Send}
                disabled={isSavingAnswer || isEvaluating}
                onClick={handleFinishTrigger}
                className="w-full sm:w-auto"
              >
                Submit &amp; Finish Interview
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                iconRight={ChevronRight}
                disabled={isSavingAnswer || isEvaluating}
                onClick={nextQuestion}
                className="w-full sm:w-auto"
              >
                {isSavingAnswer ? 'Saving...' : 'Save & Next'}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Finish Interview Confirmation Modal */}
      <Modal
        isOpen={showFinishModal}
        onClose={() => !isEvaluating && setShowFinishModal(false)}
        title="Submit Interview for Evaluation"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            You have answered{' '}
            <strong className="text-slate-900 tabular-nums">{answeredCount}</strong> of{' '}
            <strong className="text-slate-900 tabular-nums">{totalQuestions}</strong> questions.
          </p>

          {answeredCount < totalQuestions && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block">Unanswered questions detected</span>
                <p className="mt-0.5 text-amber-800">
                  Questions left blank will receive a score of 0. You can return to answer them or submit now.
                </p>
              </div>
            </div>
          )}

          {isEvaluating && (
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 flex items-center gap-3 text-xs text-blue-900">
              <div className="w-4 h-4 border-2 border-blue-700 border-t-transparent rounded-full animate-spin shrink-0" />
              <span>
                Saving responses and evaluating answers with the AI service. This may take a few seconds...
              </span>
            </div>
          )}

          {finishError && (
            <AlertBanner
              variant={isFinishRateLimit ? 'warning' : 'error'}
              title={
                isFinishRateLimit
                  ? finishRequiresQuotaReset
                    ? 'AI Quota Reset Required:'
                    : 'AI Rate Limit Exceeded:'
                  : undefined
              }
              message={
                isFinishRateLimit
                  ? finishRequiresQuotaReset
                    ? `${finishError} (Wait for quota reset before retrying; your answers remain saved.)`
                    : finishRetryCooldown > 0
                    ? `${finishError} (Retry shortly — suggested wait: ${finishRetryCooldown}s; your answers remain saved.)`
                    : `${finishError} (You can retry evaluation now; your answers remain saved.)`
                  : finishError
              }
            />
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <Button
              variant="secondary"
              size="sm"
              disabled={isEvaluating}
              onClick={() => setShowFinishModal(false)}
            >
              Continue Answering
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isEvaluating}
              loading={isEvaluating}
              iconRight={!isEvaluating ? FileCheck2 : undefined}
              onClick={handleFinish}
            >
              {isEvaluating
                ? 'Evaluating...'
                : finishError
                ? 'Retry Evaluation'
                : 'Submit & View Report'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
