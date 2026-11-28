import React, { useState } from 'react';
import { LogIn, LogOut, Menu, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { BrandEmblem } from './BrandEmblem';
import { PageView, StudentSession } from '../types/uniresolve';

interface AppHeaderProps {
  currentPage: PageView;
  onNavigate: (page: PageView, ticketId?: string) => void;
  onOpenSecurityModal: () => void;
  onResetDemo: () => void;
  studentSession: StudentSession | null;
  onSignOut: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentPage,
  onNavigate,
  onOpenSecurityModal,
  onResetDemo,
  studentSession,
  onSignOut,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PageView; label: string }[] = [
    { id: 'new-report', label: 'Report Issue' },
    { id: 'track-my-reports', label: 'My Reports' },
    { id: 'staff-resolver-portal', label: 'Staff Desk' },
    { id: 'campus-transparency', label: 'Campus Stats' },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface-container-lowest/95 backdrop-blur-xl border-b border-outline-variant">
      <div className="h-16 max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => onNavigate('new-report')}
          className="flex items-center gap-2.5 text-left rounded-lg focus-visible:outline-2 focus-visible:outline-secondary shrink-0 cursor-pointer"
        >
          <BrandEmblem className="h-7 w-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-on-surface whitespace-nowrap">
            UniResolve
          </span>
        </button>

        {/* Zone 2: 4 Simple Single-Line Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 p-1 bg-surface-container-low rounded-xl border border-outline-variant/60"
        >
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`px-3.5 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Session / Sign In */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSecurityModal}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-error-container text-on-error-container hover:bg-error hover:text-on-error transition-colors text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Emergency: Ext. 4444</span>
          </button>

          {studentSession ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 pl-1.5 py-1 pr-3 bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 rounded-lg transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-md bg-primary text-on-primary font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                  {studentSession.name
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('') || 'ST'}
                </div>
                <span className="hidden sm:block text-xs text-on-surface font-semibold whitespace-nowrap max-w-[120px] truncate">
                  {studentSession.name}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant p-3 z-50">
                  <div className="pb-2 border-b border-outline-variant">
                    <p className="text-xs font-bold text-on-surface truncate">
                      {studentSession.name}
                    </p>
                    <p className="text-[11px] font-mono text-on-surface-variant mt-0.5">
                      Reg #{studentSession.registrationNumber}
                    </p>
                  </div>
                  <div className="pt-2 flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onResetDemo();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Sample Data</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignOut();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-error hover:bg-error-container flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg hover:bg-surface-container text-on-surface cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-t border-outline-variant px-4 py-3 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSecurityModal();
            }}
            className="w-full text-left px-3.5 py-2.5 rounded-lg bg-error-container text-on-error-container text-sm font-semibold flex items-center gap-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Emergency: Ext. 4444</span>
          </button>
        </div>
      )}
    </header>
  );
};
