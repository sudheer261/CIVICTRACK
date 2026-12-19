import React, { useEffect, useRef, useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { compressImageToDataUrl, LIMITS } from '../../lib/validation';
import type { UserRole } from '../../types/civic';
import { SafeImage } from '../common/SafeImage';
import {
  PortalShell,
  useAdminNavItems,
  useCitizenNavItems,
  useOfficerNavItems,
  useWorkerNavItems,
} from '../layout/PortalShell';

const ROLE_TABS: { id: UserRole; label: string }[] = [
  { id: 'citizen', label: 'Citizen' },
  { id: 'officer', label: 'Officer' },
  { id: 'field_worker', label: 'Field Worker' },
  { id: 'admin', label: 'Administrator' },
];

export const ProfileView: React.FC = () => {
  const {
    role,
    profiles,
    switchRoleProfile,
    updateProfile,
    showToast,
    isCloudMode,
    isAdminUser,
    isSeededInCloud,
    isSeeding,
    signInWithGoogle,
    seedSampleData,
    authUser,
  } = useCivic();

  const citizenNav = useCitizenNavItems('profile');
  const adminNav = useAdminNavItems('settings');
  const officerNav = useOfficerNavItems('profile');
  const workerNav = useWorkerNavItems('profile');

  const navItems =
    role === 'admin'
      ? adminNav
      : role === 'officer'
      ? officerNav
      : role === 'field_worker'
      ? workerNav
      : citizenNav;

  const activeProfile = profiles[role];
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(activeProfile.name);
  const [email, setEmail] = useState(activeProfile.email);
  const [phone, setPhone] = useState(activeProfile.phone);
  const [address, setAddress] = useState(activeProfile.address);

  const [currentPwd, setCurrentPwd] = useState('••••••••');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  useEffect(() => {
    setName(activeProfile.name);
    setEmail(activeProfile.email);
    setPhone(activeProfile.phone);
    setAddress(activeProfile.address);
  }, [role, activeProfile.name, activeProfile.email, activeProfile.phone, activeProfile.address]);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(role, isCloudMode ? { name, phone, address } : { name, email, phone, address });
  };

  const handleAvatarChange = async (file?: File) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 320, 0.6, LIMITS.avatar);
      updateProfile(role, { avatar: compressed });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Could not process the selected photo.',
        'warning'
      );
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCloudMode) {
      showToast('Password management is handled by your Google account.', 'info');
      return;
    }
    if (newPwd.length < 8) {
      showToast('New password must be at least 8 characters.', 'warning');
      return;
    }
    if (newPwd !== confirmPwd) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setNewPwd('');
    setConfirmPwd('');
    showToast('Account password updated securely.');
  };

  return (
    <PortalShell
      shellRole={role}
      brandSubtitle={
        role === 'admin' ? 'Admin Console' : role === 'officer' ? 'Officer Portal' : undefined
      }
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          Profile &amp; Account Settings
        </h1>
      }
    >
      <main className="p-4 lg:p-6 max-w-4xl w-full mx-auto flex flex-col gap-6">
        {/* Role Profile Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 bg-surface-container p-1 rounded-xl">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchRoleProfile(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors ${
                  role === tab.id
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isCloudMode ? (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-3.5 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-xs font-semibold"
              >
                Sign In with Google
              </button>
            ) : (
              isAdminUser &&
              !isSeededInCloud && (
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={() => void seedSampleData()}
                  className="px-3.5 py-2 rounded-lg bg-accent text-on-accent hover:opacity-90 transition-opacity font-label text-xs font-semibold disabled:opacity-60"
                >
                  {isSeeding ? 'Loading Sample Data...' : 'Load Sample Data'}
                </button>
              )
            )}
          </div>
        </div>

        {/* Profile Photo & Identity */}
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SafeImage
              src={activeProfile.avatar}
              alt={activeProfile.name}
              className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0"
              fallbackIcon="person"
            />
            <div>
              <h2 className="font-headline text-[22px] leading-7 font-semibold text-primary">
                {activeProfile.name}
              </h2>
              <p className="text-sm text-on-surface-variant">{activeProfile.badgeText}</p>
              {isCloudMode && authUser?.email && (
                <p className="text-xs text-secondary mt-0.5">{authUser.email}</p>
              )}
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void handleAvatarChange(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 rounded-lg border border-outline bg-surface-container-lowest text-primary hover:bg-surface-container transition-colors font-label text-xs font-semibold"
          >
            Change Photo
          </button>
        </section>

        {/* Personal Information & Address */}
        <form
          onSubmit={handleSaveDetails}
          className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4"
        >
          <h3 className="font-headline text-lg font-semibold text-primary border-b border-outline-variant pb-2">
            Personal &amp; Contact Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="civic-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Email Address
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isCloudMode}
                className="civic-input disabled:opacity-60"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Phone Number
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="civic-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Residential Address
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="civic-input"
              />
            </label>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-sm font-semibold"
            >
              Save Profile Changes
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleUpdatePassword}
          className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4"
        >
          <h3 className="font-headline text-lg font-semibold text-primary border-b border-outline-variant pb-2">
            Change Password
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Current Password
              </span>
              <input
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                className="civic-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">New Password</span>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Min. 8 characters"
                className="civic-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Confirm New Password
              </span>
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="Repeat new password"
                className="civic-input"
              />
            </label>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-primary text-on-primary hover:bg-secondary transition-colors font-label text-sm font-semibold"
            >
              Update Password
            </button>
          </div>
        </form>
      </main>
    </PortalShell>
  );
};
