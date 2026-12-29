import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  FileText,
  Trash2,
  ExternalLink,
  Play,
} from 'lucide-react';
import { useInterview } from '../../context/InterviewContext';
import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import AlertBanner from '../../components/common/AlertBanner';
import FormInput from '../../components/common/FormInput';
import FormSelect from '../../components/common/FormSelect';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function History() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    history,
    isHistoryLoading,
    historyError,
    deleteHistoryItem,
    clearAllHistory,
    fetchAndLoadEvaluation,
    resumeInterview,
  } = useInterview();

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '');
  const [techFilter, setTechFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  const [reportError, setReportError] = useState('');
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  const filteredHistory = history.filter((item) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      (item.roleTitle || '').toLowerCase().includes(q) ||
      (item.technology || '').toLowerCase().includes(q) ||
      (item.interviewType || '').toLowerCase().includes(q) ||
      (item.topicsCovered || []).some((t) => t.toLowerCase().includes(q));

    const matchesTech =
      techFilter === 'all' ||
      (item.technology || '').toLowerCase() === techFilter.toLowerCase();

    const matchesDiff =
      difficultyFilter === 'all' ||
      (item.difficulty || '').toLowerCase() === difficultyFilter.toLowerCase();

    const matchesStatus =
      statusFilter === 'all' ||
      (item.status || 'COMPLETED').toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesTech && matchesDiff && matchesStatus;
  });

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    techFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setSearchTerm('');
    setTechFilter('all');
    setDifficultyFilter('all');
    setStatusFilter('all');
  };

  const handleViewResults = async (item) => {
    setReportError('');
    try {
      if (item.status === 'IN_PROGRESS') {
        await resumeInterview(item.id);
        navigate('/interview-session');
        return;
      }
      await fetchAndLoadEvaluation(item);
      navigate(`/evaluation/${item.id}`);
    } catch (err) {
      setReportError(err.message || 'Failed to load evaluation report from backend.');
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsMutating(true);
    setReportError('');
    try {
      await deleteHistoryItem(itemToDelete.id);
      setItemToDelete(null);
    } catch (err) {
      setReportError(err.message || 'Failed to delete interview record.');
      setItemToDelete(null);
    } finally {
      setIsMutating(false);
    }
  };

  const handleClearAll = async () => {
    setIsMutating(true);
    setReportError('');
    try {
      await clearAllHistory();
      setShowClearAllModal(false);
    } catch (err) {
      setReportError(err.message || 'Failed to clear interview history.');
      setShowClearAllModal(false);
    } finally {
      setIsMutating(false);
    }
  };

  const renderScoreBadge = (item) => {
    if (item.status === 'IN_PROGRESS') {
      return (
        <Badge variant="amber" size="sm">
          In Progress
        </Badge>
      );
    }
    const score = item.score ?? item.overallScore ?? 0;
    const variant = score >= 75 ? 'emerald' : score >= 50 ? 'brand' : 'amber';
    return (
      <Badge variant={variant} size="sm" className="tabular-nums">
        {score} / 100
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Interview History"
        description="Search, filter, and review reports from your past interview sessions."
        actions={
          <>
            {history.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                icon={Trash2}
                onClick={() => setShowClearAllModal(true)}
                className="text-rose-700 hover:bg-rose-50 hover:border-rose-200"
              >
                Clear All
              </Button>
            )}
            <Link to="/start-interview">
              <Button variant="primary" size="sm" icon={Play}>
                New Interview
              </Button>
            </Link>
          </>
        }
      />

      {/* Search & Filters */}
      <Card bodyClassName="p-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <FormInput
            type="text"
            icon={Search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by technology, interview type, or topic..."
            aria-label="Search interview records"
            className="flex-1"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto lg:min-w-[520px] items-center">
            <FormSelect
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              aria-label="Filter by technology"
              options={[
                { value: 'all', label: 'All Technologies' },
                { value: 'java', label: 'Java' },
                { value: 'python', label: 'Python' },
                { value: 'javascript', label: 'JavaScript' },
                { value: 'react', label: 'React' },
                { value: 'sql', label: 'SQL' },
              ]}
            />

            <FormSelect
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              aria-label="Filter by difficulty"
              options={[
                { value: 'all', label: 'All Difficulties' },
                { value: 'beginner', label: 'Beginner' },
                { value: 'intermediate', label: 'Intermediate' },
                { value: 'advanced', label: 'Advanced' },
              ]}
            />

            <FormSelect
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'completed', label: 'Completed' },
                { value: 'in_progress', label: 'In Progress' },
              ]}
            />
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="shrink-0">
              Reset
            </Button>
          )}
        </div>
      </Card>

      {(reportError || historyError) && (
        <AlertBanner variant="error" message={reportError || historyError} />
      )}

      {/* Records Table / Empty State */}
      {isHistoryLoading && history.length === 0 ? (
        <Card bodyClassName="p-10">
          <LoadingSpinner label="Loading interview history..." />
        </Card>
      ) : filteredHistory.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No interview records found"
          description={
            hasActiveFilters
              ? 'No sessions match your current search or filter criteria.'
              : 'You have not started or completed any interviews yet.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={resetFilters}>
                Clear Filters
              </Button>
            ) : (
              <Link to="/start-interview">
                <Button variant="primary" size="sm" icon={Play}>
                  Start Your First Interview
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <Card bodyClassName="p-0">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#202A44]/10 bg-[#EFE3CE]/45 text-[11px] font-semibold uppercase tracking-wider text-[#202A44]/75">
                  <th className="py-3.5 px-5">Technology</th>
                  <th className="py-3.5 px-4">Interview Type</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                  <th className="py-3.5 px-4">Questions</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Score / Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-[#EFE3CE]/25 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                      {item.technology || 'Technical'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 text-xs whitespace-nowrap">
                      {item.interviewType || 'Technical'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge variant="slate" size="sm">
                        {item.difficulty || 'Intermediate'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs tabular-nums whitespace-nowrap">
                      {item.questionCount || 5}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs tabular-nums whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{renderScoreBadge(item)}</td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          iconRight={ExternalLink}
                          onClick={() => handleViewResults(item)}
                        >
                          {item.status === 'IN_PROGRESS' ? 'Resume' : 'View Report'}
                        </Button>
                        <button
                          type="button"
                          onClick={() => setItemToDelete(item)}
                          aria-label={`Delete ${item.technology} interview from ${item.date}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredHistory.map((item) => (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {item.technology} • {item.interviewType}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {item.difficulty} • {item.questionCount || 5} questions • {item.date}
                    </div>
                  </div>
                  {renderScoreBadge(item)}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setItemToDelete(item)}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-700 border border-slate-200 cursor-pointer"
                    aria-label="Delete interview"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Button
                    variant="primary"
                    size="sm"
                    iconRight={ExternalLink}
                    onClick={() => handleViewResults(item)}
                  >
                    {item.status === 'IN_PROGRESS' ? 'Resume Session' : 'View Report'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Delete Item Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Interview Record"
        message={
          <>
            Are you sure you want to delete the{' '}
            <strong className="text-slate-900">{itemToDelete?.technology}</strong> session from{' '}
            <strong className="text-slate-900">{itemToDelete?.date}</strong>?
          </>
        }
        detail="This permanently deletes the session and evaluation from your account."
        confirmLabel="Delete Record"
        loading={isMutating}
      />

      {/* Clear All Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showClearAllModal}
        onClose={() => setShowClearAllModal(false)}
        onConfirm={handleClearAll}
        title="Clear All Interview History"
        message={`This will permanently delete all ${history.length} interview record${
          history.length === 1 ? '' : 's'
        } from your account and database.`}
        confirmLabel="Delete All Records"
        loading={isMutating}
      />
    </div>
  );
}
