import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { FIELD_WORKERS } from '../../data/seedData';
import { StatusBadge } from '../common/StatusBadge';
import { HeaderUserChip, PortalShell, useOfficerNavItems } from '../layout/PortalShell';

export const OfficerDashboardView: React.FC = () => {
  const {
    profiles,
    complaints,
    officerSection,
    dispatchWorker,
    navigate,
  } = useCivic();

  const officer = profiles.officer;
  const navItems = useOfficerNavItems(officerSection);

  const openQueue = complaints.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Closed' && c.status !== 'Rejected'
  );
  const completedQueue = complaints.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  );

  const [selectedId, setSelectedId] = useState<string>(
    openQueue[0]?.id || 'CT-2026-0420'
  );
  const [worker, setWorker] = useState<string>(FIELD_WORKERS[0].name);
  const [deadline, setDeadline] = useState<string>('2026-12-19T17:00');
  const [instructions, setInstructions] = useState<string>(
    'Bring hydro-jetting unit and safety cones for lane closure.'
  );

  const pendingTasksCount = complaints.filter(
    (c) => c.status === 'Pending' || c.status === 'Verified' || c.status === 'Under Verification'
  ).length;
  const inProgressCount = complaints.filter(
    (c) => c.status === 'In Progress' || c.status === 'Assigned'
  ).length;

  const displayedList =
    officerSection === 'completed'
      ? completedQueue
      : officerSection === 'progress'
      ? openQueue.filter((c) => c.progress >= 40)
      : openQueue.slice(0, 4);

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    dispatchWorker(selectedId, worker, deadline, instructions);
  };

  return (
    <PortalShell
      shellRole="officer"
      brandSubtitle="Officer Portal"
      brandIcon="badge"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          Public Works — Officer Overview
        </h1>
      }
      headerRight={
        <HeaderUserChip
          name={officer.name}
          subtitle={officer.title}
          avatar={officer.avatar}
          onClick={() => navigate('profile')}
        />
      }
    >
      <main className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* 4 Officer KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              Total Assigned
            </p>
            <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums mt-1">
              {25 + complaints.length}
            </p>
          </article>
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              Pending Tasks
            </p>
            <p className="font-headline text-[28px] leading-9 font-semibold text-on-warning-container tabular-nums mt-1">
              {3 + pendingTasksCount}
            </p>
          </article>
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              In Progress
            </p>
            <p className="font-headline text-[28px] leading-9 font-semibold text-secondary tabular-nums mt-1">
              {7 + inProgressCount}
            </p>
          </article>
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              Completed Tasks
            </p>
            <p className="font-headline text-[28px] leading-9 font-semibold text-on-accent-container tabular-nums mt-1">
              {14 + completedQueue.length}
            </p>
          </article>
        </section>

        {/* Complaint Queue + Worker Assignment Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-semibold text-primary">
              {officerSection === 'completed'
                ? 'Completed Tasks'
                : officerSection === 'progress'
                ? 'Progress Monitoring'
                : 'Active Department Queue'}
            </h2>

            {displayedList.map((item) => (
              <article
                key={item.id}
                onClick={() => navigate('complaint-details', { complaintId: item.id })}
                className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-2 cursor-pointer hover:border-secondary transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13px] font-medium text-secondary">{item.id}</span>
                  <StatusBadge
                    status={item.assignedWorker === 'Unassigned' ? 'Pending' : item.status}
                    showDot={false}
                    labelOverride={
                      item.assignedWorker === 'Unassigned'
                        ? 'Needs Worker'
                        : item.status === 'In Progress'
                        ? `In Progress (${item.progress}%)`
                        : item.status
                    }
                  />
                </div>
                <h3 className="font-title text-base font-semibold text-primary">
                  {item.shortTitle || item.title}
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {item.assignedWorker !== 'Unassigned'
                    ? `Assigned to ${item.assignedWorker}`
                    : `${item.category} · SLA: ${item.deadline.replace('T', ' ')}`}
                </p>
                {item.progress > 0 && (
                  <div className="w-full h-2 rounded-full bg-surface-container mt-1">
                    <div
                      style={{ width: `${item.progress}%` }}
                      className={`h-2 rounded-full ${
                        item.progress >= 100 ? 'bg-accent' : 'bg-secondary'
                      }`}
                    />
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Worker Assignment Form */}
          <form
            onSubmit={handleDispatch}
            className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4"
          >
            <h2 className="font-headline text-lg font-semibold text-primary">
              Assign Field Worker
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Select Complaint
              </span>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="civic-input civic-select"
              >
                {complaints.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.shortTitle || c.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Field Worker / Crew
              </span>
              <select
                value={worker}
                onChange={(e) => setWorker(e.target.value)}
                className="civic-input civic-select"
              >
                {FIELD_WORKERS.map((fw) => (
                  <option key={fw.name} value={fw.name}>
                    {fw.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Task Deadline
              </span>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="civic-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Instructions
              </span>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="civic-input"
                placeholder="Equipment or safety notes..."
              />
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-sm font-semibold"
            >
              Dispatch Field Worker
            </button>
          </form>
        </section>
      </main>
    </PortalShell>
  );
};
