import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Save,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useInterview } from '../../context/InterviewContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import AlertBanner from '../../components/common/AlertBanner';
import FormInput from '../../components/common/FormInput';
import FormSelect from '../../components/common/FormSelect';

const AVAILABLE_TECHS = ['Java', 'Python', 'JavaScript', 'React', 'SQL'];

export default function Profile() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { history } = useInterview();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    targetRole: user?.targetRole || '',
    experienceLevel: user?.experienceLevel || 'Fresher (0-1 yrs)',
    college: user?.college || '',
    degree: user?.degree || '',
    graduationYear: user?.graduationYear || '',
    bio: user?.bio || '',
    preferredTech: user?.preferredTech || AVAILABLE_TECHS,
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.fullName || '',
        email: user.email || '',
        targetRole: user.targetRole || '',
        experienceLevel: user.experienceLevel || 'Fresher (0-1 yrs)',
        college: user.college || '',
        degree: user.degree || '',
        graduationYear: user.graduationYear || '',
        bio: user.bio || '',
        preferredTech: user.preferredTech || AVAILABLE_TECHS,
      });
    }
  }, [user]);

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const toggleTech = (tech) => {
    setFormData((prev) => {
      const exists = prev.preferredTech.includes(tech);
      return {
        ...prev,
        preferredTech: exists
          ? prev.preferredTech.filter((t) => t !== tech)
          : [...prev.preferredTech, tech],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      setSaveError('Full name and email address are required.');
      return;
    }

    setIsSaving(true);
    setSaveError('');
    setIsSaved(false);
    try {
      await updateProfile(formData);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      setSaveError(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const completedInterviews = history.filter((h) => h.status === 'COMPLETED');
  const completedCount = completedInterviews.length;
  const avgScore =
    completedCount > 0
      ? Math.round(
          completedInterviews.reduce((a, b) => a + (b.score ?? b.overallScore ?? 0), 0) /
            completedCount
        )
      : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Candidate Profile"
        description="Manage your account details, academic background, and target placement role."
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={LogOut}
            onClick={handleLogout}
            className="text-rose-700 hover:bg-rose-50 hover:border-rose-200"
          >
            Sign Out
          </Button>
        }
      />

      {isSaved && (
        <AlertBanner variant="success" message="Profile changes saved to your account." />
      )}
      {saveError && <AlertBanner variant="error" message={saveError} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Summary Cards */}
        <div className="lg:col-span-4 space-y-5">
          <Card>
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-xl bg-slate-900 text-white font-bold text-xl flex items-center justify-center">
                {user?.avatarInitials ||
                  (user?.name ? user.name.slice(0, 2).toUpperCase() : 'IP')}
              </div>

              <h2 className="mt-4 text-base font-bold text-slate-900">
                {formData.name || 'Candidate'}
              </h2>
              {formData.targetRole && (
                <p className="text-xs font-medium text-blue-700 mt-0.5">
                  {formData.targetRole}
                </p>
              )}

              <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{formData.email}</span>
              </div>

              {user?.username && (
                <div className="mt-1 text-[11px] text-slate-400">
                  Username: {user.username}
                </div>
              )}

              {formData.bio && (
                <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed text-left w-full">
                  {formData.bio}
                </p>
              )}
            </div>
          </Card>

          <Card
            title="Academic Background"
            subtitle="Institution and graduation details"
          >
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-slate-500">College / University</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {formData.college || 'Not specified'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Degree Program</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  {formData.degree || 'Not specified'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Graduation Year</dt>
                <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {formData.graduationYear || 'Not specified'}
                </dd>
              </div>
            </dl>
          </Card>

          <Card title="Preparation Summary">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] text-slate-500 block">Completed</span>
                <span className="text-lg font-bold text-slate-900 tabular-nums">
                  {completedCount}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                <span className="text-[11px] text-slate-500 block">Avg Score</span>
                <span className="text-lg font-bold text-blue-700 tabular-nums">
                  {completedCount > 0 ? `${avgScore}%` : '—'}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Edit Form */}
        <Card
          className="lg:col-span-8"
          title="Edit Profile Information"
          subtitle="Updates are persisted to your account in the backend database"
        >
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Full Name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <FormInput
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Target Role"
                type="text"
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                placeholder="e.g. Software Engineer"
              />

              <FormSelect
                label="Experience Level"
                value={formData.experienceLevel}
                onChange={(e) =>
                  setFormData({ ...formData, experienceLevel: e.target.value })
                }
                options={[
                  { value: 'Fresher (0-1 yrs)', label: 'Fresher (0-1 yrs)' },
                  { value: 'Entry Level (0-1 yrs)', label: 'Entry Level (0-1 yrs)' },
                  { value: 'Junior (1-2 yrs)', label: 'Junior (1-2 yrs)' },
                  { value: 'Mid-level (3-5 yrs)', label: 'Mid-level (3-5 yrs)' },
                  { value: 'Senior (5+ yrs)', label: 'Senior (5+ yrs)' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput
                label="College / Institute"
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                placeholder="University name"
              />

              <FormInput
                label="Degree Program"
                type="text"
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                placeholder="e.g. B.Tech CSE"
              />

              <FormInput
                label="Graduation Year"
                type="text"
                value={formData.graduationYear}
                onChange={(e) =>
                  setFormData({ ...formData, graduationYear: e.target.value })
                }
                placeholder="e.g. 2026"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Bio &amp; Preparation Goals
              </label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Briefly summarize your technical focus and interview preparation goals..."
                className="w-full p-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Preferred Practice Technologies (Local Focus)
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_TECHS.map((t) => {
                  const isChecked = formData.preferredTech.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTech(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Profile fields sync with your authenticated account.
              </span>
              <Button type="submit" variant="primary" size="md" loading={isSaving} icon={Save}>
                {isSaving ? 'Saving...' : 'Save Profile'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
