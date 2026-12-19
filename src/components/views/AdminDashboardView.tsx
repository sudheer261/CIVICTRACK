import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { DEPARTMENTS, FIELD_WORKERS, OFFICERS } from '../../data/seedData';
import type { UserRole } from '../../types/civic';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { HeaderUserChip, PortalShell, useAdminNavItems } from '../layout/PortalShell';

export const AdminDashboardView: React.FC = () => {
  const {
    profiles,
    managedUsers,
    updateUserRole,
    complaints,
    adminSection,
    pendingCount,
    navigate,
    showToast,
  } = useCivic();

  const admin = profiles.admin;
  const navItems = useAdminNavItems(adminSection);
  const [searchQuery, setSearchQuery] = useState('');

  const overdueList = complaints.filter((c) => Boolean(c.overdueBy));
  const queueItems = complaints
    .filter((c) =>
      !searchQuery.trim()
        ? true
        : c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.ward.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice(0, 4);

  const totalDisplayed = 1419 + complaints.length;
  const activeDisplayed =
    190 +
    complaints.filter(
      (c) => c.status === 'In Progress' || c.status === 'Assigned' || c.status === 'Verified'
    ).length;
  const resolvedDisplayed =
    1199 + complaints.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length;

  return (
    <PortalShell
      shellRole="admin"
      brandSubtitle="Admin Console"
      brandIcon="admin_panel_settings"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          {adminSection === 'departments'
            ? 'Departments Directory'
            : adminSection === 'officers'
            ? 'Department Officers'
            : adminSection === 'field-workers'
            ? 'Field Workers & Crews'
            : adminSection === 'users'
            ? 'Registered Users'
            : adminSection === 'analytics'
            ? 'Municipal Analytics'
            : adminSection === 'reports'
            ? 'SLA & Operations Reports'
            : 'Municipal Operations Overview'}
        </h1>
      }
      headerRight={
        <>
          <div className="hidden md:flex items-center relative">
            <span
              className="material-symbols-outlined absolute left-3 text-on-surface-variant text-base"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search complaint ID or ward..."
              className="civic-input pl-9 pr-3 py-1.5 w-64 bg-surface-container-low"
            />
          </div>
          <HeaderUserChip
            name={admin.name}
            subtitle={admin.title}
            avatar={admin.avatar}
            onClick={() => navigate('profile')}
          />
        </>
      }
    >
      <main className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {adminSection === 'departments' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEPARTMENTS.map((dept) => (
              <article
                key={dept.name}
                className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-primary">{dept.name}</h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">{dept.lead}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
                      dept.sla >= 90
                        ? 'bg-accent-container text-on-accent-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {dept.sla}% SLA
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-outline-variant text-sm">
                  <div>
                    <p className="text-xs text-on-surface-variant">Active Complaints</p>
                    <p className="font-semibold text-primary tabular-nums">{dept.activeIssues}</p>
                  </div>
                  <div>
                    <p className="text-xs text-on-surface-variant">Assigned Crews</p>
                    <p className="font-semibold text-primary tabular-nums">{dept.crews}</p>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {adminSection === 'officers' && (
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Officer</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Department</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Active</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Completed</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {OFFICERS.map((off) => (
                    <tr key={off.name} className="hover:bg-surface-container-low">
                      <td className="px-4 py-3 text-sm font-medium text-primary">{off.name}</td>
                      <td className="px-4 py-3 text-sm text-on-surface-variant">{off.department}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{off.active}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{off.completed}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status="Resolved" labelOverride={off.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {adminSection === 'field-workers' && (
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Lead &amp; Crew</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Specialty</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Active Tasks</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Completed</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {FIELD_WORKERS.map((fw) => (
                    <tr key={fw.name} className="hover:bg-surface-container-low">
                      <td className="px-4 py-3 text-sm font-medium text-primary">{fw.name}</td>
                      <td className="px-4 py-3 text-sm text-on-surface-variant">{fw.specialty}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{fw.activeTasks}</td>
                      <td className="px-4 py-3 text-sm tabular-nums">{fw.completed}</td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={fw.status === 'Available' ? 'Resolved' : 'In Progress'}
                          labelOverride={fw.status}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {adminSection === 'users' && (
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-base font-semibold text-primary">
                  Registered Portal Accounts
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  New outside users start as Citizens. Assign Officer or Field Worker access here.
                </p>
              </div>
              <span className="text-xs font-label font-semibold text-secondary">
                {managedUsers.length} account{managedUsers.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Name</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Email</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Ward / Dept</th>
                    <th className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">Assigned Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {managedUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-sm text-on-surface-variant text-center">
                        No registered user profiles loaded yet.
                      </td>
                    </tr>
                  ) : (
                    managedUsers.map((p) => (
                      <tr key={p.uid || p.email} className="hover:bg-surface-container-low">
                        <td className="px-4 py-3 text-sm font-medium text-primary">{p.name}</td>
                        <td className="px-4 py-3 text-sm font-mono text-secondary">{p.email}</td>
                        <td className="px-4 py-3 text-sm text-on-surface-variant">{p.wardOrDept}</td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Assign role for ${p.name}`}
                            value={p.role}
                            onChange={(e) => {
                              if (p.uid) {
                                void updateUserRole(p.uid, e.target.value as UserRole);
                              }
                            }}
                            className="civic-input civic-select py-1.5 px-2.5 text-xs font-semibold w-40"
                          >
                            <option value="citizen">Citizen</option>
                            <option value="officer">Officer</option>
                            <option value="field_worker">Field Worker</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {adminSection === 'reports' && (
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-semibold text-primary">
              Exportable Municipal Reports
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: 'Monthly SLA Summary', desc: 'Department compliance & overdue breakdown (Dec 2026)' },
                { title: 'Ward 4 Infrastructure Audit', desc: 'Potholes, drainage, lighting & citizen ratings' },
                { title: 'Crew Dispatch Efficiency', desc: 'Average time from verification to completion photo' },
              ].map((rep) => (
                <div
                  key={rep.title}
                  className="p-4 rounded-xl border border-outline-variant bg-surface-container-low flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-title text-sm font-semibold text-primary">{rep.title}</h3>
                    <p className="text-xs text-on-surface-variant mt-1">{rep.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast(`Prepared ${rep.title} CSV export.`, 'info')}
                    className="self-start px-3 py-1.5 rounded-lg bg-secondary text-on-secondary text-xs font-semibold hover:bg-primary transition-colors"
                  >
                    Download CSV
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {(adminSection === 'overview' || adminSection === 'analytics') && (
          <>
            {/* 5 Admin KPI Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4">
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Total Complaints
                </p>
                <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums mt-1">
                  {totalDisplayed.toLocaleString()}
                </p>
                <p className="text-xs text-on-accent-container mt-1">+8.4% vs last month</p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4">
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Pending Verification
                </p>
                <p className="font-headline text-[28px] leading-9 font-semibold text-on-warning-container tabular-nums mt-1">
                  {16 + pendingCount}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">Avg wait: 45 mins</p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4">
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Active Complaints
                </p>
                <p className="font-headline text-[28px] leading-9 font-semibold text-secondary tabular-nums mt-1">
                  {activeDisplayed}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">Across 6 departments</p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4">
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Resolved Complaints
                </p>
                <p className="font-headline text-[28px] leading-9 font-semibold text-on-accent-container tabular-nums mt-1">
                  {resolvedDisplayed.toLocaleString()}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">94.2% SLA met</p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border border-error shadow-sm p-4">
                <p className="font-label text-xs font-semibold text-error">Overdue Complaints</p>
                <p className="font-headline text-[28px] leading-9 font-semibold text-error tabular-nums mt-1">
                  {12 + overdueList.length}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">Needs escalation</p>
              </article>
            </section>

            {/* Charts Row */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-lg font-semibold text-primary">
                      Complaint Trends (Weekly)
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      Incoming reports vs resolved closures
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                      <span>Incoming</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                      <span>Resolved</span>
                    </span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 560 200"
                  className="w-full h-52"
                  role="img"
                  aria-label="Weekly complaint trends line chart"
                >
                  <line x1="35" y1="20" x2="35" y2="170" stroke="#E2E8F0" strokeWidth="1" />
                  <line x1="35" y1="170" x2="540" y2="170" stroke="#E2E8F0" strokeWidth="1" />
                  <line x1="35" y1="120" x2="540" y2="120" stroke="#F1F5F9" strokeWidth="1" />
                  <line x1="35" y1="70" x2="540" y2="70" stroke="#F1F5F9" strokeWidth="1" />
                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    points="55,130 135,112 215,95 295,104 375,72 455,64 525,52"
                  />
                  <polyline
                    fill="none"
                    stroke="#16A36A"
                    strokeWidth="2.5"
                    points="55,142 135,124 215,108 295,98 375,82 455,70 525,58"
                  />
                  <text x="55" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Mon</text>
                  <text x="135" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Tue</text>
                  <text x="215" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Wed</text>
                  <text x="295" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Thu</text>
                  <text x="375" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Fri</text>
                  <text x="455" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Sat</text>
                  <text x="525" y="188" fontSize="11" fill="#637389" textAnchor="middle" fontFamily="Inter">Sun</text>
                </svg>
              </div>

              <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
                <h2 className="font-headline text-lg font-semibold text-primary">
                  Complaints by Category
                </h2>
                <div className="flex flex-col gap-3">
                  {[
                    { label: 'Roads & Potholes', count: 412, width: 'w-4/5', color: 'bg-primary' },
                    { label: 'Water Leakage', count: 298, width: 'w-3/5', color: 'bg-secondary' },
                    { label: 'Broken Streetlights', count: 245, width: 'w-1/2', color: 'bg-warning' },
                    { label: 'Garbage Accumulation', count: 190, width: 'w-2/5', color: 'bg-accent' },
                    { label: 'Drainage & Pollution', count: 143, width: 'w-1/4', color: 'bg-error' },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between mb-1 text-xs">
                        <span className="font-medium text-on-surface">{row.label}</span>
                        <span className="text-on-surface-variant tabular-nums">{row.count}</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-surface-container">
                        <div className={`h-2.5 rounded-full ${row.color} ${row.width}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Bottom Grid */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
                <div className="p-6 border-b border-outline-variant flex items-center justify-between">
                  <h2 className="font-headline text-lg font-semibold text-primary">
                    Recent Verification Queue
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('complaint-management')}
                    className="font-label text-xs font-semibold text-secondary hover:text-primary"
                  >
                    Manage All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                          ID
                        </th>
                        <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                          Title
                        </th>
                        <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                          Priority
                        </th>
                        <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {queueItems.map((item) => (
                        <tr key={item.id} className="hover:bg-surface-container-low">
                          <td className="px-4 py-3 tabular-nums font-mono text-[13px] font-medium text-secondary whitespace-nowrap">
                            {item.id}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-on-surface">
                            {item.shortTitle || item.title}
                          </td>
                          <td className="px-4 py-3">
                            <PriorityBadge priority={item.priority} />
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={item.status} showDot={false} />
                          </td>
                          <td className="px-4 py-3">
                            {item.status === 'Pending' || item.status === 'Under Verification' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate('complaint-management', { complaintId: item.id })
                                }
                                className="px-2.5 py-1 rounded-md bg-secondary text-on-secondary font-label text-xs font-semibold whitespace-nowrap hover:bg-primary transition-colors"
                              >
                                Verify &amp; Assign
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate('complaint-details', { complaintId: item.id })
                                }
                                className="px-2.5 py-1 rounded-md border border-outline text-primary font-label text-xs font-semibold hover:bg-surface-container transition-colors"
                              >
                                View
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="xl:col-span-4 flex flex-col gap-6">
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-error">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      warning
                    </span>
                    <h2 className="font-title text-base font-semibold">Overdue SLA Alerts</h2>
                  </div>
                  {overdueList.length === 0 ? (
                    <p className="text-xs text-on-surface-variant py-2">
                      All active complaints are currently within target SLA windows.
                    </p>
                  ) : (
                    overdueList.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate('complaint-management', { complaintId: item.id })}
                        className="text-left p-3 rounded-lg bg-error-container text-on-error-container hover:opacity-90 transition-opacity"
                      >
                        <p className="font-label text-xs font-semibold">
                          {item.id} · {item.category}
                        </p>
                        <p className="text-xs mt-0.5">
                          {item.overdueBy} · {item.ward}
                        </p>
                      </button>
                    ))
                  )}
                </div>

                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-2">
                  <h2 className="font-title text-base font-semibold text-primary">
                    Department SLA Performance
                  </h2>
                  <div className="flex items-center justify-between py-1.5 border-b border-outline-variant text-sm">
                    <span className="text-on-surface">Public Works</span>
                    <span className="font-label text-xs font-semibold text-on-accent-container tabular-nums">
                      96%
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-outline-variant text-sm">
                    <span className="text-on-surface">Water &amp; Sanitation</span>
                    <span className="font-label text-xs font-semibold text-on-accent-container tabular-nums">
                      93%
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 text-sm">
                    <span className="text-on-surface">Electrical Grid</span>
                    <span className="font-label text-xs font-semibold text-on-warning-container tabular-nums">
                      88%
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </PortalShell>
  );
};
