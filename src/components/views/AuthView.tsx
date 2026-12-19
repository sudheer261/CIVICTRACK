import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { DEFAULT_PROFILES, IMAGES } from '../../data/seedData';
import type { UserRole } from '../../types/civic';
import { SafeImage } from '../common/SafeImage';

type AuthTab = 'login' | 'register' | 'forgot';

const ROLE_OPTIONS: { id: UserRole; label: string }[] = [
  { id: 'citizen', label: 'Citizen' },
  { id: 'admin', label: 'Admin' },
  { id: 'officer', label: 'Officer' },
  { id: 'field_worker', label: 'Field Worker' },
];

export const AuthView: React.FC = () => {
  const { navigate, signInAsRole, signInWithGoogle, showToast } = useCivic();
  const [tab, setTab] = useState<AuthTab>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [email, setEmail] = useState<string>(DEFAULT_PROFILES.citizen.email);
  const [password, setPassword] = useState<string>('••••••••••••');
  const [googleBusy, setGoogleBusy] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regError, setRegError] = useState('');

  // Reset state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleSelectRole = (next: UserRole) => {
    setSelectedRole(next);
    setEmail(DEFAULT_PROFILES[next].email);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    signInAsRole(selectedRole, email);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword.length < 8) {
      setRegError('Password must be at least 8 characters long.');
      return;
    }
    if (regPassword !== regConfirm) {
      setRegError('Passwords do not match.');
      return;
    }
    setRegError('');
    signInAsRole('citizen', regEmail || 'maya.lin@civicmail.org', regName || 'New Resident');
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSent(true);
    showToast(`Password reset verification link sent to ${resetEmail}.`, 'info');
  };

  return (
    <div className="bg-surface text-on-surface font-body antialiased min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Split Panel */}
      <aside className="lg:col-span-5 bg-primary text-on-primary p-6 lg:p-12 flex flex-col justify-between gap-8">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="flex items-center gap-2 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
        >
          <div className="w-9 h-9 rounded bg-secondary text-on-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              location_city
            </span>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-headline text-base font-semibold leading-none">CivicTrack</span>
            <span className="font-label text-[11px] text-primary-container">
              Report. Track. Resolve.
            </span>
          </div>
        </button>

        <div className="flex flex-col gap-6">
          <div className="rounded-2xl overflow-hidden border border-outline/20 bg-surface-container-lowest/5">
            <SafeImage
              src={IMAGES.authIllustration}
              alt="Connected smart city neighborhood illustration"
              className="w-full h-64 lg:h-80 object-cover"
              fallbackIcon="domain"
              fallbackLabel="CivicTrack Portal"
            />
          </div>
          <div>
            <h1 className="font-headline text-[28px] leading-9 font-semibold text-on-primary text-balance">
              Connect with your city in real time.
            </h1>
            <p className="text-sm text-primary-container mt-2 max-w-md leading-relaxed">
              One unified portal for citizens, department officers, field crews, and municipal
              administrators to resolve local issues faster.
            </p>
          </div>
        </div>

        <p className="text-xs text-primary-container">
          Protected by municipal SSO &amp; role-based access control.
        </p>
      </aside>

      {/* Right Split Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-4 lg:p-12">
        <div className="w-full max-w-lg bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 lg:p-8 flex flex-col gap-6">
          {/* Primary Firebase Google Sign-In */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleBusy}
              className="w-full py-2.5 px-4 rounded-lg border border-outline bg-surface-container-lowest hover:bg-surface-container text-primary transition-colors font-label text-sm font-semibold inline-flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-lg text-secondary" aria-hidden="true">
                login
              </span>
              <span>{googleBusy ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
            <p className="text-[11px] text-center text-on-surface-variant">
              Sign in with Google to save complaints, comments, and updates in Cloud Firestore.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-outline-variant" />
            <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
              Or preview locally
            </span>
            <div className="h-px flex-1 bg-outline-variant" />
          </div>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-surface-container"
          >
            {(
              [
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Register' },
                { id: 'forgot', label: 'Reset' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => {
                  setTab(item.id);
                  setResetSent(false);
                }}
                className={`py-2 px-3 rounded-md font-label text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Login Form */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[22px] leading-7 font-semibold text-primary">
                  Sign in to CivicTrack
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Select a portal role to preview the dashboard locally.
                </p>
              </div>

              <div>
                <span className="font-label text-xs font-semibold text-on-surface block mb-1.5">
                  Portal Role
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectRole(opt.id)}
                      className={`px-2.5 py-2 rounded-lg border font-label text-xs font-semibold transition-colors ${
                        selectedRole === opt.id
                          ? 'border-secondary bg-secondary-container text-on-secondary-container'
                          : 'border-outline bg-surface-container-lowest text-on-surface-variant hover:border-secondary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="civic-input"
                  required
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs font-semibold text-on-surface">Password</span>
                  <button
                    type="button"
                    onClick={() => setTab('forgot')}
                    className="text-secondary hover:text-primary font-label text-xs font-semibold"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="civic-input"
                  required
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors mt-1 font-label text-sm font-semibold"
              >
                Open Portal Preview
              </button>
            </form>
          )}

          {/* Register Form */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[22px] leading-7 font-semibold text-primary">
                  Create Citizen Account
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Register to report neighborhood issues and receive live SMS/email updates.
                </p>
              </div>

              {regError && (
                <p role="alert" className="text-xs text-error bg-error-container px-3 py-2 rounded-lg">
                  {regError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Maya Lin"
                    className="civic-input"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">Email *</span>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="maya@example.com"
                    className="civic-input"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Phone Number *
                  </span>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="(555) 234-5678"
                    className="civic-input"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Password *
                  </span>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="civic-input"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Confirm Password *
                  </span>
                  <input
                    type="password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="Repeat password"
                    className="civic-input"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Residential Address *
                  </span>
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="412 Oak Street, Ward 4"
                    className="civic-input"
                    required
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-sm font-semibold"
              >
                Create Citizen Account
              </button>
            </form>
          )}

          {/* Forgot Password Form */}
          {tab === 'forgot' && (
            <form onSubmit={handleForgot} className="flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[22px] leading-7 font-semibold text-primary">
                  Reset Your Password
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Enter your registered email and we will send a secure verification link.
                </p>
              </div>

              {resetSent ? (
                <div className="p-4 rounded-lg bg-accent-container text-on-accent-container text-sm flex items-start gap-2.5">
                  <span className="material-symbols-outlined shrink-0" aria-hidden="true">
                    mark_email_read
                  </span>
                  <div>
                    <p className="font-semibold">Reset link sent</p>
                    <p className="text-xs mt-0.5">
                      Check your inbox at {resetEmail} for instructions to restore your access.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-on-surface">
                      Email Address
                    </span>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="civic-input"
                      required
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-primary text-on-primary hover:bg-secondary transition-colors font-label text-sm font-semibold"
                  >
                    Send Reset Link
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
