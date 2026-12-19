import React, { useEffect, useRef, useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { compressImageToDataUrl, LIMITS } from '../../lib/validation';
import { SafeImage } from '../common/SafeImage';
import {
  PortalShell,
  useAdminNavItems,
  useCitizenNavItems,
  useOfficerNavItems,
  useWorkerNavItems,
} from '../layout/PortalShell';

export const ProfileView: React.FC = () => {
  const {
    role,
    profiles,
    updateProfile,
    showToast,
    isAdminUser,
    isSeededInCloud,
    isSeeding,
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
  const [phone, setPhone] = useState(activeProfile.phone);
  const [address, setAddress] = useState(activeProfile.address);

  useEffect(() => {
    setName(activeProfile.name);
    setPhone(activeProfile.phone);
    setAddress(activeProfile.address);
  }, [role, activeProfile.name, activeProfile.phone, activeProfile.address]);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(role, { name, phone, address });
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
        {/* Account Role Badge (read-only) & Admin Seed Action */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-secondary-container text-on-secondary-container font-label text-xs font-semibold">
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              verified_user
            </span>
            <span className="capitalize">Assigned Role: {role.replace('_', ' ')}</span>
          </div>

          {isAdminUser && !isSeededInCloud && (
            <button
              type="button"
              disabled={isSeeding}
              onClick={() => void seedSampleData()}
              className="px-3.5 py-2 rounded-lg bg-accent text-on-accent hover:opacity-90 transition-opacity font-label text-xs font-semibold disabled:opacity-60"
            >
              {isSeeding ? 'Loading Sample Data...' : 'Load Sample Data'}
            </button>
          )}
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
              {authUser?.email && (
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
                Email Address (Google Account)
              </span>
              <input
                type="email"
                value={authUser?.email || activeProfile.email}
                disabled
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

        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-2">
          <h3 className="font-headline text-base font-semibold text-primary">
            Account Security &amp; Access
          </h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Your login credentials are managed securely through your verified Google account. Role
            permissions can only be changed by an authorized City Administrator.
          </p>
        </section>
      </main>
    </PortalShell>
  );
};
