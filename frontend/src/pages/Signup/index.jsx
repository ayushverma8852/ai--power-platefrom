import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import FormInput from '../../components/common/FormInput';
import FormSelect from '../../components/common/FormSelect';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';

export default function Signup() {
  const navigate = useNavigate();
  const { signup, loginAsDemo, authError, setAuthError } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState('Fresher (0-1 yrs)');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setAuthError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setLocalError('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await signup({
        name,
        email,
        password,
        targetRole,
        experienceLevel,
      });
      if (success) {
        navigate('/');
      }
    } catch (err) {
      setLocalError(err.message || 'Registration failed.');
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
      setLocalError(err.message || 'Demo login failed.');
    } finally {
      setIsLoading(false);
    }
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
              Build interview readiness through structured practice.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Create your candidate profile to track interview scores over time, identify weak technical concepts, and review ideal benchmark answers.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Personalized sessions tailored to your target role</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Persistent interview history and evaluation reports</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Curated study resources organized by stack</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          InterviewPrep AI • Academic & Placement Preparation Suite
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-12">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-lg bg-blue-700 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-slate-900">InterviewPrep AI</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                Create your account
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Set up your candidate profile to start practicing.
              </p>
            </div>

            {import.meta.env.DEV && (
              <div className="mb-5 p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">Want to preview first?</span>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleDemoAccess}
                  className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Use Demo Account</span>
                </button>
              </div>
            )}

            {(localError || authError) && (
              <AlertBanner
                variant="error"
                message={localError || authError}
                className="mb-5"
              />
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <FormInput
                label="Full Name"
                type="text"
                icon={User}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Johnson"
                required
              />

              <FormInput
                label="Email Address"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@college.edu"
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormSelect
                  label="Target Role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  options={[
                    { value: 'Software Developer', label: 'Software Developer' },
                    { value: 'Frontend Developer', label: 'Frontend Developer' },
                    { value: 'Backend Developer', label: 'Backend Developer' },
                    { value: 'Full Stack Developer', label: 'Full Stack Developer' },
                    { value: 'Data Engineer', label: 'Data Engineer' },
                  ]}
                />

                <FormSelect
                  label="Experience Level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  options={[
                    { value: 'Fresher (0-1 yrs)', label: 'Fresher (0-1 yrs)' },
                    { value: 'Junior (1-2 yrs)', label: 'Junior (1-2 yrs)' },
                    { value: 'Mid-level (3+ yrs)', label: 'Mid-level (3+ yrs)' },
                  ]}
                />
              </div>

              <FormInput
                label="Password (minimum 6 characters)"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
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

              <FormInput
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                icon={Lock}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isLoading}
                iconRight={!isLoading ? ArrowRight : undefined}
                className="w-full mt-2"
              >
                {isLoading ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-600">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-blue-700 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
