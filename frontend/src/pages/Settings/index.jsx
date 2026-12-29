import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cpu,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  Save,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { checkAiServiceStatus } from '../../services/aiService';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import AlertBanner from '../../components/common/AlertBanner';

const PREFS_STORAGE_KEY = 'interviewprep_ui_prefs';

function loadSavedPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore invalid local preference JSON
  }
  return {
    showTimerByDefault: true,
    showHintsToggle: true,
    confirmBeforeSubmit: true,
  };
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [isTesting, setIsTesting] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [prefs, setPrefs] = useState(loadSavedPrefs);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleCheckConnection = async () => {
    setIsTesting(true);
    const result = await checkAiServiceStatus();
    setIsTesting(false);
    setAiStatus(result);
  };

  useEffect(() => {
    handleCheckConnection();
  }, []);

  const handleSavePrefs = (e) => {
    e.preventDefault();
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & System Diagnostics"
        description="Inspect backend AI microservice health, manage workspace preferences, and review your session."
      />

      {savedNotice && (
        <AlertBanner variant="success" message="Workspace preferences saved in this browser." />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Backend & AI Microservice Diagnostics */}
          <Card
            title="Backend & AI Service Health"
            subtitle="Live status reported by the Spring Boot API (/api/health) and FastAPI AI microservice"
            action={
              aiStatus && (
                <Badge
                  variant={
                    aiStatus.state === 'READY'
                      ? 'emerald'
                      : aiStatus.state === 'DEGRADED'
                      ? 'amber'
                      : 'rose'
                  }
                  dot
                >
                  {aiStatus.state === 'READY'
                    ? 'Ready'
                    : aiStatus.state === 'DEGRADED'
                    ? 'Degraded'
                    : 'Unavailable'}
                </Badge>
              )
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#EFE3CE]/35 border border-[#202A44]/10">
                  <span className="text-slate-500 block">Connection State</span>
                  <span className="font-semibold text-slate-900 mt-0.5 inline-flex items-center gap-1.5">
                    {isTesting ? (
                      'Checking...'
                    ) : aiStatus?.state === 'READY' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        Ready (Provider Reachable)
                      </>
                    ) : aiStatus?.state === 'DEGRADED' ? (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        Degraded (Upstream Failed)
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-rose-700" />
                        Unavailable
                      </>
                    )}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#EFE3CE]/35 border border-[#202A44]/10">
                  <span className="text-slate-500 block">AI Provider</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block capitalize">
                    {aiStatus?.provider || 'Groq'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#EFE3CE]/35 border border-[#202A44]/10">
                  <span className="text-slate-500 block">Configured Model</span>
                  <span className="font-mono text-[11px] font-semibold text-slate-900 mt-0.5 block break-all">
                    {aiStatus?.model || 'Not reported'}
                  </span>
                </div>
              </div>

              {aiStatus && !aiStatus.success && (
                <AlertBanner
                  variant="error"
                  title="Diagnostic Error:"
                  message={aiStatus.error || 'Could not reach Spring Boot or FastAPI AI service.'}
                />
              )}

              <div className="p-3.5 rounded-lg border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  API keys and LLM configuration are managed exclusively on the backend in{' '}
                  <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-800">
                    ai-service/.env
                  </code>
                  . Credentials are never exposed to or stored in the browser.
                </p>
              </div>

              <div className="flex justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={isTesting ? RefreshCw : Cpu}
                  disabled={isTesting}
                  onClick={handleCheckConnection}
                >
                  {isTesting ? 'Checking Connection...' : 'Test Backend Connection'}
                </Button>
              </div>
            </div>
          </Card>

          {/* 2. Workspace Preferences */}
          <Card
            title="Workspace Preferences"
            subtitle="Client-side preferences stored in this browser"
          >
            <form onSubmit={handleSavePrefs} className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#202A44]/15 hover:bg-[#EFE3CE]/25 cursor-pointer transition-colors">
                <div>
                  <div className="font-semibold text-[#202A44]">Show Session Elapsed Timer</div>
                  <div className="text-slate-500 mt-0.5">
                    Display the elapsed session clock during active interviews.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.showTimerByDefault}
                  onChange={(e) =>
                    setPrefs({ ...prefs, showTimerByDefault: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#202A44] rounded border-slate-300 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#202A44]/15 hover:bg-[#EFE3CE]/25 cursor-pointer transition-colors">
                <div>
                  <div className="font-semibold text-[#202A44]">Allow Preparation Hints</div>
                  <div className="text-slate-500 mt-0.5">
                    Enable the hint toggle on interview questions when hints are available.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.showHintsToggle}
                  onChange={(e) =>
                    setPrefs({ ...prefs, showHintsToggle: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#202A44] rounded border-slate-300 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-2xl border border-[#202A44]/15 hover:bg-[#EFE3CE]/25 cursor-pointer transition-colors">
                <div>
                  <div className="font-semibold text-[#202A44]">Submission Confirmation Prompt</div>
                  <div className="text-slate-500 mt-0.5">
                    Review answered vs. unanswered question count before triggering evaluation.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.confirmBeforeSubmit}
                  onChange={(e) =>
                    setPrefs({ ...prefs, confirmBeforeSubmit: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#202A44] rounded border-slate-300 cursor-pointer"
                />
              </label>

              <div className="pt-2 flex justify-end">
                <Button type="submit" variant="primary" size="sm" icon={Save}>
                  Save Preferences
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* 3. Account & Authentication */}
        <div className="lg:col-span-4">
          <Card
            title="Account & Session"
            subtitle="Active JWT session and profile actions"
          >
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-semibold text-slate-900">
                  {user?.name || 'Candidate'}
                </div>
                <div className="text-slate-500 break-all">{user?.email}</div>
                <div className="text-[11px] text-slate-500 pt-1">
                  Authenticated via Spring Security JWT
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link to="/profile" className="w-full">
                  <Button variant="secondary" size="sm" icon={User} className="w-full">
                    Edit Profile
                  </Button>
                </Link>
                <Button
                  variant="danger"
                  size="sm"
                  icon={LogOut}
                  onClick={handleLogout}
                  className="w-full"
                >
                  Sign Out
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
