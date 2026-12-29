import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import FormInput from '../../components/common/FormInput';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';

export default function Login() {
  const navigate = useNavigate();
  const { login, loginAsDemo, authError, setAuthError, user, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setAuthError('Please enter your email or username and password.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        navigate('/');
      }
    } catch (err) {
      setAuthError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setIsLoading(true);
    try {
      const success = await loginAsDemo();
      if (success) {
        navigate('/');
      }
    } catch (err) {
      setAuthError(err.message || 'Demo sign in failed. Verify the backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const isDemoEnabled = import.meta.env.DEV;

  const fillDemoCredentials = () => {
    if (!isDemoEnabled) return;
    setEmail('demo@interviewprep.ai');
    setPassword('DemoPass123!');
    setAuthError('');
  };

  return (
    <div className="min-h-screen bg-[#EFE3CE] flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-[#202A44] text-white p-10 flex-col justify-between border-r border-white/10">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EFE3CE] flex items-center justify-center text-[#202A44]">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white block">
                InterviewPrep AI
              </span>
              <span className="text-xs text-slate-400">
                Technical Interview Preparation Platform
              </span>
            </div>
          </Link>

          <div className="mt-14 space-y-4 max-w-md">
            <h1 className="text-2xl font-bold tracking-tight leading-snug text-white">
              Structured technical interview practice with actionable feedback.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Configure targeted interview sessions by technology and difficulty, submit structured responses, and review per-question evaluations backed by detailed model answers.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Java, Python, JavaScript, React & SQL tracks</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Criterion-based scoring on correctness and depth</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Session history and topic-level analytics</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          InterviewPrep AI • Spring Boot, MySQL & FastAPI Architecture
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-12">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-lg bg-[#202A44] flex items-center justify-center text-[#EFE3CE]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-[#202A44]">InterviewPrep AI</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Sign in to your account
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter your credentials to access your interview workspace.
              </p>
            </div>

            {isAuthenticated && user && (
              <div className="mb-5 p-3 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-between text-xs text-blue-900">
                <span className="truncate">
                  Signed in as <strong>{user.name}</strong>
                </span>
                <Link to="/" className="text-blue-700 hover:underline font-semibold shrink-0 ml-2">
                  Go to Dashboard
                </Link>
              </div>
            )}

            {/* Demo Account Box (Development only) */}
            {isDemoEnabled && (
              <div className="mb-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">Demo Account</span>
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="text-blue-700 hover:underline font-medium cursor-pointer"
                  >
                    Fill credentials
                  </button>
                </div>
                <p className="text-slate-600 font-mono text-[11px]">
                  demo@interviewprep.ai / DemoPass123!
                </p>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleDemoAccess}
                  className="w-full py-2 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-medium text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4 text-blue-700" />
                  <span>Sign in with Demo Account</span>
                </button>
              </div>
            )}

            {authError && (
              <AlertBanner variant="error" message={authError} className="mb-5" />
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormInput
                label="Email or Username"
                type="text"
                icon={Mail}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="you@example.com"
                required
              />

              <FormInput
                label="Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Enter your password"
                required
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer flex items-center"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isLoading}
                iconRight={!isLoading ? ArrowRight : undefined}
                className="w-full"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-600">
                Don&apos;t have an account?{' '}
                <Link to="/signup" className="font-semibold text-blue-700 hover:underline">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
