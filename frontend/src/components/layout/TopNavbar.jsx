import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  Search,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Cpu,
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AIModelModal from '../common/AIModelModal';
import { checkAiServiceStatus } from '../../services/aiService';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/start-interview': 'Start Interview',
  '/interview-session': 'Interview Session',
  '/evaluation': 'Evaluation Report',
  '/history': 'Interview History',
  '/attempts': 'Interview History',
  '/performance': 'Performance Analytics',
  '/resources': 'Study Resources',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export default function TopNavbar({ onMenuToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiStatus, setAiStatus] = useState({ checked: false, success: false, state: 'UNAVAILABLE', model: '' });
  const dropdownRef = useRef(null);

  const updateAIStatus = async () => {
    try {
      const res = await checkAiServiceStatus();
      setAiStatus({
        checked: true,
        success: Boolean(res?.success),
        state: res?.state || (res?.success ? 'READY' : 'UNAVAILABLE'),
        model: res?.model || '',
      });
    } catch {
      setAiStatus({ checked: true, success: false, state: 'UNAVAILABLE', model: '' });
    }
  };

  useEffect(() => {
    updateAIStatus();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials =
    user?.avatarInitials || (user?.name ? user.name.slice(0, 2).toUpperCase() : 'IP');
  const currentTitle = PAGE_TITLES[location.pathname] || 'InterviewPrep AI';

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/history?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    setShowUserDropdown(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={onMenuToggle}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden focus:outline-none cursor-pointer shrink-0"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <span className="text-sm font-semibold text-slate-900 hidden sm:inline shrink-0 whitespace-nowrap">
            {currentTitle}
          </span>

          <form onSubmit={handleSearch} className="relative w-44 sm:w-56 md:w-64 ml-0 sm:ml-3 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search interview history..."
              aria-label="Search interview history"
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs sm:text-sm text-slate-800 placeholder-slate-400 border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-colors"
            />
          </form>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowAIModal(true)}
            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
            title="Check AI service status"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                !aiStatus.checked
                  ? 'bg-slate-300'
                  : aiStatus.state === 'READY'
                  ? 'bg-emerald-600'
                  : aiStatus.state === 'DEGRADED'
                  ? 'bg-amber-500'
                  : 'bg-rose-600'
              }`}
            />
            <span>
              {!aiStatus.checked
                ? 'Checking AI...'
                : aiStatus.state === 'READY'
                ? 'AI Service Ready'
                : aiStatus.state === 'DEGRADED'
                ? 'AI Service Degraded'
                : 'AI Service Unavailable'}
            </span>
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowUserDropdown((prev) => !prev)}
              className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              aria-expanded={showUserDropdown}
            >
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-semibold text-xs flex items-center justify-center">
                {initials}
              </div>
              <div className="hidden sm:flex items-center gap-1 text-xs sm:text-sm font-medium text-slate-800">
                <span className="max-w-[130px] truncate">{user?.name || 'Candidate'}</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </div>
            </button>

            {showUserDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 text-xs">
                <div className="px-3.5 py-2.5 border-b border-slate-100">
                  <div className="font-semibold text-slate-900 truncate">{user?.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                </div>

                <div className="py-1">
                  <Link
                    to="/profile"
                    onClick={() => setShowUserDropdown(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>Profile</span>
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setShowUserDropdown(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>Settings</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setShowAIModal(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                  >
                    <Cpu className="w-4 h-4 text-slate-400" />
                    <span>AI Service Status</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-rose-700 hover:bg-rose-50 font-medium text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-600" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <AIModelModal
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
        onConfigSaved={updateAIStatus}
      />
    </>
  );
}
