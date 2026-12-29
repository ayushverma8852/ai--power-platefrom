import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  PlayCircle,
  History,
  BarChart3,
  BookOpen,
  User,
  Settings,
  X,
  LogOut,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Start Interview', path: '/start-interview', icon: PlayCircle },
  { name: 'Interview History', path: '/history', icon: History },
  { name: 'Performance', path: '/performance', icon: BarChart3 },
  { name: 'Study Resources', path: '/resources', icon: BookOpen },
  { name: 'Profile', path: '/profile', icon: User },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [drawerSearch, setDrawerSearch] = useState('');
  const [selectedPath, setSelectedPath] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/60 backdrop-blur-[2px]"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        aria-hidden={!isOpen}
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#202A44] text-slate-200 flex flex-col justify-between border-r border-white/10 transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex-1 overflow-y-auto">
          <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
            <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
              <div className="w-8 h-8 rounded-lg bg-[#EFE3CE] flex items-center justify-center text-[#202A44] shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <span className="text-sm font-bold tracking-tight text-white block">
                  InterviewPrep AI
                </span>
                <span className="text-[11px] text-[#EFE3CE]/80 block">
                  Preparation Platform
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="text-slate-300 hover:text-[#EFE3CE] hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-3 py-4 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (drawerSearch.trim()) {
                  navigate(`/history?q=${encodeURIComponent(drawerSearch.trim())}`);
                  setDrawerSearch('');
                  if (onClose) onClose();
                }
              }}
              className="relative px-1"
            >
              <Search className="w-4 h-4 text-[#EFE3CE]/65 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={drawerSearch}
                onChange={(e) => setDrawerSearch(e.target.value)}
                placeholder="Search history..."
                aria-label="Search history from menu"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white/15 text-xs text-[#EFE3CE] placeholder-[#EFE3CE]/60 border border-[#EFE3CE]/20 focus:border-[#EFE3CE] focus:outline-none transition-colors"
              />
            </form>

            <div>
              <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#EFE3CE]/70">
                Menu
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedPath === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => {
                        setSelectedPath(item.path);
                        if (onClose) onClose();
                      }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                        isSelected
                          ? 'bg-[#EFE3CE] text-[#202A44] font-semibold shadow-sm'
                          : 'text-[#EFE3CE] hover:bg-white/10 active:bg-[#EFE3CE] active:text-[#202A44] font-medium'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-white/10 space-y-2">
          {user && (
            <div className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10">
              <div className="text-xs font-semibold text-white truncate">
                {user.name || user.fullName}
              </div>
              <div className="text-[11px] text-[#EFE3CE]/80 truncate">
                {user.targetRole || user.email}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#EFE3CE] hover:bg-white/10 active:bg-[#EFE3CE] active:text-[#202A44] font-medium text-sm transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
