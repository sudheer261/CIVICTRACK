import React from 'react';
import { useCivic } from '../../context/CivicContext';
import { StatusBadge } from '../common/StatusBadge';
import { HeaderUserChip, PortalShell, useCitizenNavItems } from '../layout/PortalShell';

export const CitizenDashboardView: React.FC = () => {
  const {
    profiles,
    complaints,
    activities,
    affectedByUser,
    unreadCount,
    navigate,
    toggleAffected,
  } = useCivic();

  const citizen = profiles.citizen;
  const navItems = useCitizenNavItems('overview');

  const citizenComplaints = complaints.filter(
    (c) => c.citizenEmail === citizen.email || c.citizenName === citizen.name
  );
  const recentRows = citizenComplaints.slice(0, 6);

  const pendingCount = citizenComplaints.filter(
    (c) => c.status === 'Pending' || c.status === 'Under Verification' || c.status === 'Verified'
  ).length;
  const inProgressCount = citizenComplaints.filter(
    (c) => c.status === 'In Progress' || c.status === 'Assigned'
  ).length;
  const resolvedCount = citizenComplaints.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  ).length;

  const nearbyIds = ['CT-2026-0415', 'CT-2026-0420'];
  const nearbyComplaints = nearbyIds
    .map((id) => complaints.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const firstName = citizen.name.split(' ')[0];

  return (
    <PortalShell
      shellRole="citizen"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          Citizen Overview
        </h1>
      }
      headerRight={
        <>
          <button
            type="button"
            onClick={() => navigate('report-issue')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-xs font-semibold whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              add_circle
            </span>
            <span>Quick Report Issue</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('notifications')}
            aria-label="View notifications"
            className="relative p-2 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error"
                aria-hidden="true"
              />
            )}
          </button>

          <HeaderUserChip
            name={citizen.name}
            subtitle={citizen.title}
            avatar={citizen.avatar}
            onClick={() => navigate('profile')}
          />
        </>
      }
    >
      <main className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* Welcome Banner */}
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[22px] leading-7 font-semibold text-primary">
              Welcome back, {firstName}
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              You have {inProgressCount + pendingCount} active reports in {citizen.wardOrDept}. Your
              streetlight repair on 5th Avenue is scheduled for tomorrow morning.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('report-issue')}
              className="sm:hidden inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                add_circle
              </span>
              <span>Quick Report Issue</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('community-map')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-lowest text-primary border border-outline hover:bg-surface-container transition-colors font-label text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                my_location
              </span>
              <span>View Ward 4 Map</span>
            </button>
          </div>
        </section>

        {/* 4 KPI Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center justify-between">
            <div>
              <p className="font-label text-xs font-semibold text-on-surface-variant">
                Total Reports
              </p>
              <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums mt-1">
                {citizenComplaints.length + 8}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                folder_open
              </span>
            </div>
          </article>

          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center justify-between">
            <div>
              <p className="font-label text-xs font-semibold text-on-surface-variant">
                Pending Complaints
              </p>
              <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums mt-1">
                {Math.max(2, pendingCount + 1)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                hourglass_top
              </span>
            </div>
          </article>

          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center justify-between">
            <div>
              <p className="font-label text-xs font-semibold text-on-surface-variant">
                In Progress
              </p>
              <p className="font-headline text-[28px] leading-9 font-semibold text-secondary tabular-nums mt-1">
                {inProgressCount + 2}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                engineering
              </span>
            </div>
          </article>

          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center justify-between">
            <div>
              <p className="font-label text-xs font-semibold text-on-surface-variant">
                Resolved Complaints
              </p>
              <p className="font-headline text-[28px] leading-9 font-semibold text-on-accent-container tabular-nums mt-1">
                {resolvedCount + 4}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                check_circle
              </span>
            </div>
          </article>
        </section>

        {/* Main Grid: Recent Complaints Table + Statistics Chart */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="p-6 border-b border-outline-variant flex items-center justify-between gap-4">
              <h3 className="font-headline text-lg font-semibold text-primary">
                My Recent Complaints
              </h3>
              <button
                type="button"
                onClick={() => navigate('my-complaints')}
                className="font-label text-xs font-semibold text-secondary hover:text-primary"
              >
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-xs font-semibold">
                      ID
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-xs font-semibold">
                      Title
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-xs font-semibold">
                      Category
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-xs font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 text-on-surface-variant font-label text-xs font-semibold">
                      Updated
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {recentRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => navigate('complaint-details', { complaintId: row.id })}
                      className="hover:bg-surface-container-low transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5 tabular-nums font-mono text-[13px] font-medium text-secondary whitespace-nowrap">
                        {row.id}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-medium text-on-surface">
                        {row.shortTitle || row.title}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-on-surface-variant whitespace-nowrap">
                        {row.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-xs text-on-surface-variant whitespace-nowrap">
                        {row.dateUpdated}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Complaint Statistics Chart */}
          <div className="xl:col-span-4 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div>
              <h3 className="font-headline text-lg font-semibold text-primary">
                Complaint Statistics
              </h3>
              <p className="text-xs text-on-surface-variant">
                Ward 4 resolution breakdown (Last 6 months)
              </p>
            </div>
            <div className="w-full pt-2">
              <svg
                viewBox="0 0 320 180"
                className="w-full h-44"
                role="img"
                aria-label="Monthly complaint resolution chart"
              >
                <line x1="30" y1="20" x2="30" y2="150" stroke="#E2E8F0" strokeWidth="1" />
                <line x1="30" y1="150" x2="310" y2="150" stroke="#E2E8F0" strokeWidth="1" />
                <line x1="30" y1="106" x2="310" y2="106" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="30" y1="62" x2="310" y2="62" stroke="#F1F5F9" strokeWidth="1" />
                <rect x="44" y="88" width="14" height="62" rx="3" fill="#2563EB" />
                <rect x="60" y="96" width="14" height="54" rx="3" fill="#16A36A" />
                <rect x="90" y="72" width="14" height="78" rx="3" fill="#2563EB" />
                <rect x="106" y="80" width="14" height="70" rx="3" fill="#16A36A" />
                <rect x="136" y="64" width="14" height="86" rx="3" fill="#2563EB" />
                <rect x="152" y="74" width="14" height="76" rx="3" fill="#16A36A" />
                <rect x="182" y="54" width="14" height="96" rx="3" fill="#2563EB" />
                <rect x="198" y="60" width="14" height="90" rx="3" fill="#16A36A" />
                <rect x="228" y="42" width="14" height="108" rx="3" fill="#2563EB" />
                <rect x="244" y="48" width="14" height="102" rx="3" fill="#16A36A" />
                <rect x="274" y="68" width="14" height="82" rx="3" fill="#2563EB" />
                <rect x="290" y="76" width="14" height="74" rx="3" fill="#16A36A" />
                <text x="58" y="168" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Jul</text>
                <text x="104" y="168" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Aug</text>
                <text x="150" y="168" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Sep</text>
                <text x="196" y="168" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Oct</text>
                <text x="242" y="168" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Nov</text>
                <text x="288" y="168" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Dec</text>
              </svg>
            </div>
            <div className="flex items-center justify-center gap-6 pt-2 border-t border-outline-variant text-xs text-on-surface-variant">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-secondary" />
                <span>Reported</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-accent" />
                <span>Resolved</span>
              </span>
            </div>
          </div>
        </section>

        {/* Bottom Row: Nearby Complaints + Community Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-lg font-semibold text-primary">
                Nearby Complaints (Within 1 km)
              </h3>
              <span className="font-label text-xs font-semibold text-on-surface-variant">
                Ward 4
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {nearbyComplaints.map((item) => {
                const isUpvoted = affectedByUser.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-lg border border-outline-variant bg-surface-container-low flex items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('complaint-details', { complaintId: item.id })}
                      className="text-left min-w-0"
                    >
                      <p className="font-title text-sm font-semibold text-on-surface hover:text-secondary transition-colors">
                        {item.title}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                        {item.distance || '320m away'} · {item.affectedCount} citizens affected
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAffected(item.id)}
                      className={`px-3 py-1.5 rounded-lg border shrink-0 font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                        isUpvoted
                          ? 'border-secondary bg-secondary text-on-secondary'
                          : 'border-outline bg-surface-container-lowest text-primary hover:bg-surface-container'
                      }`}
                    >
                      {isUpvoted ? 'Affected ✓' : 'Also Affected'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <h3 className="font-headline text-lg font-semibold text-primary">Community Activity</h3>
            <ul className="flex flex-col gap-4">
              {activities.slice(0, 4).map((act) => (
                <li key={act.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      act.type === 'resolved'
                        ? 'bg-accent-container text-on-accent-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {act.type === 'resolved' ? 'check' : act.type === 'submitted' ? 'add' : 'assignment_ind'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-on-surface">
                      <span className="font-semibold">{act.actor}</span>{' '}
                      {act.complaintId ? (
                        <button
                          type="button"
                          onClick={() =>
                            navigate('complaint-details', { complaintId: act.complaintId })
                          }
                          className="hover:underline text-left"
                        >
                          {act.action}
                        </button>
                      ) : (
                        act.action
                      )}
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{act.timestamp}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </PortalShell>
  );
};
