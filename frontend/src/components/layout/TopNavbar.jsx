import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  Search,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Cpu,
  GraduationCap,
  BookOpen,
  BarChart3,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AIModelModal from '../common/AIModelModal';

const NAVBAR_LINKS = [
  { name: 'Prepare', path: '/start-interview', icon: BookOpen },
  { name: 'Performance', path: '/performance', icon: BarChart3 },
];

export default function TopNavbar({ isSidebarOpen = false, onMenuToggle }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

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
      <header className="sticky top-0 z-30 h-16 w-full bg-[#202A44] text-[#EFE3CE] border-b border-[#EFE3CE]/15 shadow-sm px-3 sm:px-6 lg:px-10">
        <div className="w-full h-full flex items-center justify-between xl:grid xl:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-4">
          {/* Leftmost: Brand Logo + Fixed Hamburger Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 xl:justify-self-start">
            <Link
              to="/"
              className="flex items-center gap-2 sm:gap-2.5 shrink-0 focus:outline-none"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EFE3CE] text-[#202A44] flex items-center justify-center shadow-sm">
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="hidden md:block leading-tight">
                <span className="text-sm lg:text-base font-bold tracking-tight text-[#EFE3CE] block whitespace-nowrap">
                  InterviewPrep AI
                </span>
              </div>
            </Link>

            <span className="hidden md:block h-5 w-px bg-[#EFE3CE]/20 shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={onMenuToggle}
              aria-expanded={isSidebarOpen}
              aria-label="Toggle navigation menu"
              className={`p-1.5 sm:p-2 rounded-xl border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFE3CE]/60 cursor-pointer shrink-0 transition-colors ${
                isSidebarOpen
                  ? 'bg-[#EFE3CE] text-[#202A44] border-[#EFE3CE]'
                  : 'text-[#EFE3CE] border-[#EFE3CE]/25 hover:bg-white/10 active:bg-[#EFE3CE] active:text-[#202A44]'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Center: Navigation Options (Prepare & Performance) */}
          <nav
            aria-label="Primary Navbar Options"
            className="flex items-center justify-center gap-1.5 sm:gap-3 shrink-0 xl:justify-self-center"
          >
            {NAVBAR_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm whitespace-nowrap border transition-colors ${
                      isActive
                        ? 'bg-[#EFE3CE] text-[#202A44] border-[#EFE3CE] font-semibold shadow-sm'
                        : 'text-[#EFE3CE] border-transparent hover:bg-white/10 active:bg-[#EFE3CE] active:text-[#202A44] font-medium'
                    }`
                  }
                >
                  <Icon className="hidden sm:inline-block w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Rightmost: Search Bar + User Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 xl:justify-self-end">
            <form onSubmit={handleSearch} className="hidden lg:block relative w-44 xl:w-64">
              <Search className="w-4 h-4 text-[#EFE3CE]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history..."
                aria-label="Search interview history"
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white/15 text-xs sm:text-sm text-[#EFE3CE] placeholder-[#EFE3CE]/60 border border-[#EFE3CE]/20 focus:border-[#EFE3CE] focus:ring-2 focus:ring-[#EFE3CE]/25 focus:outline-none transition-colors"
              />
            </form>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowUserDropdown((prev) => !prev)}
                className={`flex items-center gap-2 px-1.5 sm:px-2.5 py-1 rounded-xl border transition-colors cursor-pointer ${
                  showUserDropdown
                    ? 'bg-white/15 border-[#EFE3CE]/40'
                    : 'border-transparent hover:bg-white/10'
                }`}
                aria-expanded={showUserDropdown}
              >
                <div className="w-8 h-8 rounded-lg bg-[#EFE3CE] text-[#202A44] font-bold text-xs flex items-center justify-center shadow-sm">
                  {initials}
                </div>
                <div className="hidden sm:flex items-center gap-1 text-xs sm:text-sm font-medium text-[#EFE3CE]">
                  <span className="max-w-[96px] lg:max-w-[120px] truncate">{user?.name || 'Candidate'}</span>
                  <ChevronDown className="w-4 h-4 opacity-80" />
                </div>
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#202A44]/15 py-1.5 z-50 text-xs text-[#202A44]">
                  <div className="px-3.5 py-2.5 border-b border-slate-100">
                    <div className="font-semibold text-[#202A44] truncate">{user?.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-[#EFE3CE]/50 hover:text-[#202A44] font-medium transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>Profile</span>
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-[#EFE3CE]/50 hover:text-[#202A44] font-medium transition-colors"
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
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-[#EFE3CE]/50 hover:text-[#202A44] font-medium text-left cursor-pointer transition-colors"
                    >
                      <Cpu className="w-4 h-4 text-slate-400" />
                      <span>AI Service Status</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-rose-700 hover:bg-rose-50 font-medium text-left cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <AIModelModal
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
      />
    </>
  );
}
