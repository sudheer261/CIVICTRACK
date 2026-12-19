import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { IMAGES } from '../../data/seedData';
import { SafeImage } from '../common/SafeImage';

export const AuthView: React.FC = () => {
  const { navigate, signInWithGoogle } = useCivic();
  const [googleBusy, setGoogleBusy] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setGoogleBusy(false);
    }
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
              Secure access to your assigned portal.
            </h1>
            <p className="text-sm text-primary-container mt-2 max-w-md leading-relaxed">
              Every user signs in with their verified Google account and is routed directly to
              their authorized workspace—Citizen, Officer, Field Worker, or Administrator.
            </p>
          </div>
        </div>

        <p className="text-xs text-primary-container">
          Protected by verified Google authentication &amp; server-enforced role access.
        </p>
      </aside>

      {/* Right Split Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-4 lg:p-12">
        <div className="w-full max-w-lg bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 lg:p-8 flex flex-col gap-6">
          <div>
            <h2 className="font-headline text-[24px] leading-8 font-semibold text-primary">
              Sign in to CivicTrack
            </h2>
            <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
              Continue with your verified Google account. You will only have access to the portal
              assigned to your account.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleBusy}
            className="w-full py-3 px-4 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-sm font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              login
            </span>
            <span>{googleBusy ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-3">
            <h3 className="font-label text-xs font-semibold uppercase tracking-wide text-primary">
              How Account Roles Work
            </h3>
            <div className="flex items-start gap-2.5 text-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-base text-secondary shrink-0" aria-hidden="true">
                person
              </span>
              <p>
                <strong className="text-on-surface">Citizens (New Users):</strong> All new accounts
                automatically sign in to the Citizen Portal to report issues, upvote, comment, and
                track their reports.
              </p>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-base text-primary shrink-0" aria-hidden="true">
                verified_user
              </span>
              <p>
                <strong className="text-on-surface">Officers &amp; Field Workers:</strong> Access is
                granted exclusively by a City Administrator. Once assigned, signing in opens your
                department or crew workspace automatically.
              </p>
            </div>
            <div className="flex items-start gap-2.5 text-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-base text-on-accent-container shrink-0" aria-hidden="true">
                admin_panel_settings
              </span>
              <p>
                <strong className="text-on-surface">Administrators:</strong> Authorized admins sign
                in directly to the Municipal Operations Console and manage staff roles under Users.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('landing')}
            className="self-start inline-flex items-center gap-1.5 text-xs font-label font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Home</span>
          </button>
        </div>
      </main>
    </div>
  );
};
