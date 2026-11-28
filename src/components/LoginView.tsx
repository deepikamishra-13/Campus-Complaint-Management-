import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  User,
} from 'lucide-react';
import { IMAGES } from '../data/initialData';
import { PageView, StudentSession } from '../types/uniresolve';
import { BrandEmblem } from './BrandEmblem';
import { SafeImage } from './SafeImage';

interface LoginViewProps {
  onLogin: (session: StudentSession, remember: boolean) => void;
  onNavigatePublic: (page: PageView) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, onNavigatePublic }) => {
  const [name, setName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [umsPassword, setUmsPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedReg = registrationNumber.trim().toUpperCase();

    if (!trimmedReg || trimmedReg.length < 4) {
      setErrorMessage('Please enter a valid registration number (e.g. 2023-CS-0841).');
      return;
    }
    if (!trimmedName) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!umsPassword || umsPassword.length < 6) {
      setErrorMessage('Please enter your UMS password (minimum 6 characters).');
      return;
    }

    setIsAuthenticating(true);
    window.setTimeout(() => {
      setIsAuthenticating(false);
      onLogin(
        {
          name: trimmedName,
          registrationNumber: trimmedReg,
          authenticatedAt: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        rememberSession
      );
    }, 300);
  };

  const handleDemoFill = () => {
    setErrorMessage(null);
    setRegistrationNumber('2023-CS-0841');
    setName('Jordan Simmons');
    setUmsPassword('CampusUMS#2024');
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-between">
      {/* Minimal Dark Header */}
      <header className="w-full bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandEmblem className="h-7 w-7 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-on-surface">
              UniResolve
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigatePublic('campus-transparency')}
              className="text-xs sm:text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap cursor-pointer"
            >
              Campus Stats
            </button>
            <button
              type="button"
              onClick={() => onNavigatePublic('staff-resolver-portal')}
              className="px-3.5 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant text-xs sm:text-sm font-semibold text-on-surface transition-colors whitespace-nowrap cursor-pointer"
            >
              Staff Desk
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-surface-container-lowest border border-outline-variant shadow-xl items-stretch">
          {/* Left Visual Panel */}
          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-surface-container-low flex flex-col justify-end overflow-hidden">
            <SafeImage
              src={IMAGES.campusQuad}
              alt="State University Campus Quad"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/75 to-transparent" />

            <div className="relative z-10 p-7 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                Student Care Portal
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface leading-tight text-balance">
                Report campus issues in seconds.
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Sign in with your UMS account to report broken facilities, Wi-Fi issues, or safety concerns and track updates until they are fixed.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
                Student Sign In
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Enter your Registration Number, Name, and UMS Password.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-error-container text-on-error-container text-xs sm:text-sm font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-error shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-reg-number" className="text-xs font-semibold text-on-surface">
                  Registration Number
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-3" />
                  <input
                    id="login-reg-number"
                    type="text"
                    required
                    autoComplete="username"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="e.g. 2023-CS-0841"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm font-mono text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-student-name" className="text-xs font-semibold text-on-surface">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-3" />
                  <input
                    id="login-student-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Simmons"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-ums-password" className="text-xs font-semibold text-on-surface">
                    UMS Password
                  </label>
                  <button
                    type="button"
                    onClick={handleDemoFill}
                    className="text-xs font-semibold text-secondary hover:underline cursor-pointer"
                  >
                    Fill sample details
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-3" />
                  <input
                    id="login-ums-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={umsPassword}
                    onChange={(e) => setUmsPassword(e.target.value)}
                    placeholder="Enter UMS password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2 p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span>Keep me signed in on this device</span>
              </label>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="mt-1 w-full py-3 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                <span>{isAuthenticating ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
              <span>Want to report without logging in?</span>
              <button
                type="button"
                onClick={() => onNavigatePublic('new-report')}
                className="text-secondary font-semibold hover:underline cursor-pointer"
              >
                Report Anonymously →
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full bg-surface-container-lowest border-t border-outline-variant">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs text-on-surface-variant">
          <span>State University Campus Care</span>
          <span>© 2024 State University</span>
        </div>
      </footer>
    </div>
  );
};
