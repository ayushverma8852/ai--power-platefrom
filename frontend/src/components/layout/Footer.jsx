import React from 'react';
import { NavLink } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const footerLinks = [
  { name: 'Dashboard', path: '/' },
  { name: 'Prepare', path: '/start-interview' },
  { name: 'Performance', path: '/performance' },
  { name: 'Resources', path: '/resources' },
  { name: 'History', path: '/history' },
  { name: 'Settings', path: '/settings' },
];

export default function Footer() {
  return (
    <footer className="bg-[#202A44] text-slate-200 border-t border-[#EFE3CE]/15 mt-auto no-print w-full">
      <div className="w-full px-4 sm:px-6 lg:px-10 py-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EFE3CE] text-[#202A44] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                InterviewPrep AI
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Structured technical interview practice, study resources, and AI-evaluated feedback.
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"
          >
            {footerLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EFE3CE] text-[#202A44] font-semibold'
                      : 'text-[#EFE3CE]/85 hover:bg-white/10 active:bg-[#EFE3CE] active:text-[#202A44]'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
          <span>&copy; {new Date().getFullYear()} InterviewPrep AI. All rights reserved.</span>
          <span className="text-[#EFE3CE]/80">
            Focused preparation for technical &amp; behavioral interviews
          </span>
        </div>
      </div>
    </footer>
  );
}
