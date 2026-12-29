import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Code2,
  Terminal,
  FileCode,
  Atom,
  Database,
  Users,
  Layers,
  Clock,
  ArrowRight,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { useInterview } from '../../context/InterviewContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';
import AIModelModal from '../../components/common/AIModelModal';
import { checkAiServiceStatus } from '../../services/aiService';

const TECHNOLOGIES = [
  {
    id: 'Java',
    name: 'Java',
    subtitle: 'OOP, Collections, JVM & Concurrency',
    icon: Terminal,
  },
  {
    id: 'Python',
    name: 'Python',
    subtitle: 'GIL, Decorators, Generators & Async',
    icon: Code2,
  },
  {
    id: 'JavaScript',
    name: 'JavaScript',
    subtitle: 'Event Loop, Closures & ES6+',
    icon: FileCode,
  },
  {
    id: 'React',
    name: 'React',
    subtitle: 'Virtual DOM, Hooks & State Architecture',
    icon: Atom,
  },
  {
    id: 'SQL',
    name: 'SQL',
    subtitle: 'Joins, Indexing, ACID & Query Tuning',
    icon: Database,
  },
];

const DIFFICULTIES = [
  {
    id: 'Beginner',
    label: 'Beginner',
    desc: 'Core syntax, definitions, and fundamental concepts.',
  },
  {
    id: 'Intermediate',
    label: 'Intermediate',
    desc: 'Internal mechanisms, trade-offs, and practical debugging.',
  },
  {
    id: 'Advanced',
    label: 'Advanced',
    desc: 'Concurrency, performance optimization, and architecture.',
  },
];

const QUESTION_COUNTS = [
  { count: 3, label: '3 Questions', duration: '~10 min' },
  { count: 5, label: '5 Questions', duration: '~15 min' },
  { count: 10, label: '10 Questions', duration: '~30 min' },
  { count: 15, label: '15 Questions', duration: '~45 min' },
];

const INTERVIEW_TYPES = [
  {
    id: 'Technical',
    title: 'Technical Round',
    desc: 'Concepts, code mechanics, and problem-solving.',
    icon: Code2,
  },
  {
    id: 'HR',
    title: 'HR & Behavioral',
    desc: 'Situational judgment, teamwork, and STAR responses.',
    icon: Users,
  },
  {
    id: 'Mixed',
    title: 'Mixed Round',
    desc: 'Balanced technical depth and behavioral prompts.',
    icon: Layers,
  },
];

export default function StartInterview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { config, startInterview } = useInterview();

  const initialTechParam = searchParams.get('tech');
  const validInitialTech = TECHNOLOGIES.some((t) => t.id === initialTechParam)
    ? initialTechParam
    : config.technology || 'Java';

  const [selectedTech, setSelectedTech] = useState(validInitialTech);
  const [selectedDifficulty, setSelectedDifficulty] = useState(
    config.difficulty || 'Intermediate'
  );
  const [selectedCount, setSelectedCount] = useState(config.questionCount || 5);
  const [selectedType, setSelectedType] = useState(config.interviewType || 'Technical');

  const [showAIModal, setShowAIModal] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [isStarting, setIsStarting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [launchError, setLaunchError] = useState('');
  const [isRateLimitError, setIsRateLimitError] = useState(false);
  const [requiresQuotaReset, setRequiresQuotaReset] = useState(false);
  const [retryCooldown, setRetryCooldown] = useState(0);
  const isSubmittingRef = useRef(false);

  const updateAIStatus = () => {
    checkAiServiceStatus().then((res) => {
      setAiStatus(res);
    });
  };

  useEffect(() => {
    updateAIStatus();
  }, []);

  useEffect(() => {
    if (retryCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setRetryCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [retryCooldown > 0]);

  const handleLaunch = async (e) => {
    if (e) e.preventDefault();
    if (isSubmittingRef.current || isStarting) return;

    setValidationError('');
    setLaunchError('');
    setIsRateLimitError(false);
    setRequiresQuotaReset(false);

    if (!selectedTech) {
      setValidationError('Please select a technology track.');
      return;
    }
    if (!selectedDifficulty) {
      setValidationError('Please select a difficulty level.');
      return;
    }
    if (!selectedCount || selectedCount < 1 || selectedCount > 15) {
      setValidationError('Question count must be between 1 and 15.');
      return;
    }
    if (!selectedType) {
      setValidationError('Please select an interview format.');
      return;
    }

    isSubmittingRef.current = true;
    setIsStarting(true);
    try {
      await startInterview({
        technology: selectedTech,
        difficulty: selectedDifficulty,
        questionCount: Number(selectedCount),
        interviewType: selectedType,
      });
      setRetryCooldown(0);
      navigate('/interview-session');
    } catch (err) {
      const msg =
        err?.message || 'Failed to create interview session. Verify backend services are running.';
      const rateLimited =
        err?.status === 429 ||
        err?.isRateLimit ||
        err?.code === 'ERR_RATE_LIMIT' ||
        /rate limit/i.test(msg);
      setIsRateLimitError(rateLimited);
      setLaunchError(msg);
      const needsReset = Boolean(
        err?.requiresQuotaReset ||
        err?.rateLimitScope === 'daily_quota' ||
        /daily|quota reset/i.test(msg)
      );
      setRequiresQuotaReset(rateLimited && needsReset);
      if (rateLimited && !needsReset) {
        setRetryCooldown(err?.retryAfterSeconds || 10);
      } else {
        setRetryCooldown(0);
      }
    } finally {
      isSubmittingRef.current = false;
      setIsStarting(false);
    }
  };

  const currentCountObj =
    QUESTION_COUNTS.find((q) => q.count === Number(selectedCount)) || QUESTION_COUNTS[1];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configure Interview Session"
        description="Choose your target technology, difficulty level, question count, and interview format."
      />

      {aiStatus && !aiStatus.success && (
        <AlertBanner
          variant="warning"
          title={aiStatus.state === 'DEGRADED' ? 'AI Provider Degraded:' : 'AI Service Unavailable:'}
          message={aiStatus.error}
          action={
            <button
              type="button"
              onClick={() => setShowAIModal(true)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Inspect Status
            </button>
          }
        />
      )}

      {(validationError || launchError) && (
        <AlertBanner
          variant={isRateLimitError ? 'warning' : 'error'}
          title={
            isRateLimitError
              ? requiresQuotaReset
                ? 'AI Quota Reset Required:'
                : 'AI Rate Limit Exceeded:'
              : undefined
          }
          message={
            validationError ||
            (isRateLimitError
              ? requiresQuotaReset
                ? `${launchError} (Wait for daily quota reset before retrying.)`
                : retryCooldown > 0
                ? `${launchError} (Retry shortly — suggested wait: ${retryCooldown}s)`
                : `${launchError} (You can retry shortly.)`
              : launchError)
          }
          action={
            launchError && !validationError ? (
              <Button
                variant={isRateLimitError ? 'secondary' : 'danger'}
                size="sm"
                disabled={isStarting}
                onClick={() => handleLaunch()}
              >
                {isStarting ? 'Retrying...' : 'Retry Generate'}
              </Button>
            ) : undefined
          }
        />
      )}

      <form onSubmit={handleLaunch} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Configuration Form */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Technology */}
          <Card title="1. Technology Stack" subtitle="Select the primary domain for question generation">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {TECHNOLOGIES.map((tech) => {
                const Icon = tech.icon;
                const isSelected = selectedTech === tech.id;
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => setSelectedTech(tech.id)}
                    aria-pressed={isSelected}
                    className={`relative overflow-hidden p-4 rounded-3xl text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#202A44] text-[#EFE3CE] shadow-[0_14px_28px_-10px_rgba(32,42,68,0.45)]'
                        : 'bg-gradient-to-br from-[#FAF5EB]/95 via-[#F6ECDA]/85 to-[#EFE3CE]/70 text-[#202A44] shadow-[inset_0_0_20px_8px_#EFE3CE,0_6px_18px_-10px_rgba(32,42,68,0.14)] hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#EFE3CE] text-[#202A44]'
                              : 'bg-[#202A44]/10 text-[#202A44]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-sm font-semibold ${
                            isSelected ? 'text-[#EFE3CE]' : 'text-[#202A44]'
                          }`}
                        >
                          {tech.name}
                        </span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#EFE3CE] shrink-0" />}
                    </div>
                    <p
                      className={`text-xs leading-snug ${
                        isSelected ? 'text-[#EFE3CE]/80' : 'text-[#202A44]/70'
                      }`}
                    >
                      {tech.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* 2. Difficulty */}
          <Card title="2. Difficulty Level" subtitle="Match the complexity to your preparation stage">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {DIFFICULTIES.map((diff) => {
                const isSelected = selectedDifficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff.id)}
                    aria-pressed={isSelected}
                    className={`relative overflow-hidden p-4 rounded-3xl text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#202A44] text-[#EFE3CE] shadow-[0_14px_28px_-10px_rgba(32,42,68,0.45)]'
                        : 'bg-gradient-to-br from-[#FAF5EB]/95 via-[#F6ECDA]/85 to-[#EFE3CE]/70 text-[#202A44] shadow-[inset_0_0_20px_8px_#EFE3CE,0_6px_18px_-10px_rgba(32,42,68,0.14)] hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-sm font-semibold ${
                          isSelected ? 'text-[#EFE3CE]' : 'text-[#202A44]'
                        }`}
                      >
                        {diff.label}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#EFE3CE]" />}
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        isSelected ? 'text-[#EFE3CE]/80' : 'text-[#202A44]/70'
                      }`}
                    >
                      {diff.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* 3. Question Count & 4. Interview Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="3. Number of Questions" subtitle="Choose session length (1 to 15)">
              <div className="space-y-2.5">
                {QUESTION_COUNTS.map((opt) => {
                  const isSelected = Number(selectedCount) === opt.count;
                  return (
                    <button
                      key={opt.count}
                      type="button"
                      onClick={() => setSelectedCount(opt.count)}
                      aria-pressed={isSelected}
                      className={`w-full px-4 py-3 rounded-2xl text-left flex items-center justify-between transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#202A44] text-[#EFE3CE] shadow-md'
                          : 'bg-gradient-to-r from-[#FAF5EB]/95 via-[#F6ECDA]/85 to-[#EFE3CE]/70 text-[#202A44] shadow-[inset_0_0_14px_5px_#EFE3CE,0_4px_12px_-8px_rgba(32,42,68,0.14)] hover:shadow-[inset_0_0_10px_4px_#EFE3CE,0_6px_16px_-8px_rgba(32,42,68,0.2)]'
                      }`}
                    >
                      <span
                        className={`text-xs sm:text-sm font-semibold ${
                          isSelected ? 'text-[#EFE3CE]' : 'text-[#202A44]'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span
                        className={`text-xs ${
                          isSelected ? 'text-[#EFE3CE]/80' : 'text-[#202A44]/70'
                        }`}
                      >
                        {opt.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card title="4. Interview Type" subtitle="Select question style and evaluation focus">
              <div className="space-y-2.5">
                {INTERVIEW_TYPES.map((type) => {
                  const Icon = type.icon;
                  const isSelected = selectedType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedType(type.id)}
                      aria-pressed={isSelected}
                      className={`w-full px-4 py-3 rounded-2xl text-left flex items-start gap-3 transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#202A44] text-[#EFE3CE] shadow-md'
                          : 'bg-gradient-to-r from-[#FAF5EB]/95 via-[#F6ECDA]/85 to-[#EFE3CE]/70 text-[#202A44] shadow-[inset_0_0_14px_5px_#EFE3CE,0_4px_12px_-8px_rgba(32,42,68,0.14)] hover:shadow-[inset_0_0_10px_4px_#EFE3CE,0_6px_16px_-8px_rgba(32,42,68,0.2)]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isSelected ? 'text-[#EFE3CE]' : 'text-[#202A44]/75'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs sm:text-sm font-semibold ${
                            isSelected ? 'text-[#EFE3CE]' : 'text-[#202A44]'
                          }`}
                        >
                          {type.title}
                        </div>
                        <div
                          className={`text-[11px] ${
                            isSelected ? 'text-[#EFE3CE]/80' : 'text-[#202A44]/70'
                          }`}
                        >
                          {type.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>

        {/* Right Column: Summary & Launch */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white/95 rounded-3xl border border-[#202A44]/[0.07] shadow-[0_12px_34px_-16px_rgba(32,42,68,0.16)] p-6 space-y-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#202A44]/25 hover:shadow-[0_18px_38px_-16px_rgba(32,42,68,0.24)]">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-semibold text-[#202A44]">Session Summary</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review your parameters before generating questions.
              </p>
            </div>

            <dl className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Technology</dt>
                <dd className="font-semibold text-[#202A44]">{selectedTech}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Difficulty</dt>
                <dd className="font-semibold text-[#202A44]">{selectedDifficulty}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Questions</dt>
                <dd className="font-semibold text-[#202A44] tabular-nums">
                  {selectedCount} Questions
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Format</dt>
                <dd className="font-semibold text-[#202A44]">{selectedType}</dd>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <dt className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Estimated Time
                </dt>
                <dd className="font-semibold text-[#202A44]">{currentCountObj.duration}</dd>
              </div>
            </dl>

            <div className="p-3.5 rounded-2xl bg-[#EFE3CE]/45 border border-[#202A44]/10 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#202A44] flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-[#202A44]" />
                  <span>AI Evaluation Engine</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowAIModal(true)}
                  className="text-[#202A44] hover:underline font-semibold cursor-pointer"
                >
                  Status
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {aiStatus?.success
                  ? `Connected to ${aiStatus.provider || 'Groq'} (${aiStatus.model || 'active'}).`
                  : 'Questions and evaluations run through Spring Boot & FastAPI.'}
              </p>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isStarting}
              loading={isStarting}
              iconRight={ArrowRight}
              className="w-full"
            >
              {isStarting
                ? 'Generating Questions...'
                : launchError
                ? 'Retry Start Interview'
                : 'Start Interview'}
            </Button>
          </div>
        </div>
      </form>

      <AIModelModal
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
        onConfigSaved={updateAIStatus}
      />
    </div>
  );
}
