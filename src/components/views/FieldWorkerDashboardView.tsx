import React, { useRef, useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { compressImageToDataUrl, LIMITS } from '../../lib/validation';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { SafeImage } from '../common/SafeImage';
import { PortalShell, useWorkerNavItems } from '../layout/PortalShell';

export const FieldWorkerDashboardView: React.FC = () => {
  const {
    profiles,
    complaints,
    workerSection,
    acceptTask,
    updateTaskProgress,
    uploadTaskPhoto,
    completeTask,
    navigate,
    showToast,
  } = useCivic();

  const worker = profiles.field_worker;
  const navItems = useWorkerNavItems(workerSection);

  const beforeRef = useRef<HTMLInputElement>(null);
  const afterRef = useRef<HTMLInputElement>(null);

  const assignedTasks = complaints.filter(
    (c) =>
      c.assignedWorker.includes('Samir') ||
      c.id === 'CT-2026-0420' ||
      c.id === 'CT-2026-0419'
  );
  const completedTasks = assignedTasks.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  );
  const activeTasks = assignedTasks.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Closed'
  );

  const [activeTaskId, setActiveTaskId] = useState<string>(
    activeTasks[0]?.id || 'CT-2026-0420'
  );
  const activeTask =
    assignedTasks.find((t) => t.id === activeTaskId) || assignedTasks[0] || complaints[0];

  const [progressOpen, setProgressOpen] = useState(workerSection === 'update-progress');
  const [progressVal, setProgressVal] = useState<number>(activeTask?.progress || 65);
  const [progressNote, setProgressNote] = useState('');

  const handlePhotoFile = async (kind: 'before' | 'after', file?: File) => {
    if (!file || !activeTask) return;
    try {
      const compressed = await compressImageToDataUrl(file, 480, 0.55, LIMITS.photo);
      uploadTaskPhoto(activeTask.id, kind, compressed);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Could not process the selected photo.',
        'warning'
      );
    }
  };

  const handleSaveProgress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask) return;
    updateTaskProgress(activeTask.id, progressVal, progressNote);
    setProgressNote('');
    setProgressOpen(false);
  };

  return (
    <PortalShell
      shellRole="field_worker"
      brandTitle="CivicTrack Crew"
      navItems={navItems}
      headerDark
      headerLeft={
        <span className="font-headline text-base font-semibold text-on-primary truncate">
          Field Crew #2
        </span>
      }
      headerRight={
        <button type="button" onClick={() => navigate('profile')} aria-label="Open profile">
          <SafeImage
            src={worker.avatar}
            alt={worker.name}
            className="w-8 h-8 rounded-full object-cover border border-outline/40"
            fallbackIcon="engineering"
          />
        </button>
      }
    >
      <main className="p-4 flex flex-col gap-4 max-w-3xl w-full mx-auto">
        {/* 4 KPI Cards (2x2 on mobile) */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-3">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              Assigned Tasks
            </p>
            <p className="font-headline text-[22px] leading-7 font-semibold text-primary tabular-nums mt-0.5">
              {5 + assignedTasks.length}
            </p>
          </article>
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-3">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              Today&apos;s Tasks
            </p>
            <p className="font-headline text-[22px] leading-7 font-semibold text-secondary tabular-nums mt-0.5">
              {Math.max(1, activeTasks.length + 1)}
            </p>
          </article>
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-3">
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              In Progress
            </p>
            <p className="font-headline text-[22px] leading-7 font-semibold text-on-warning-container tabular-nums mt-0.5">
              {activeTasks.filter((t) => t.status === 'In Progress').length + 1}
            </p>
          </article>
          <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-3">
            <p className="font-label text-xs font-semibold text-on-surface-variant">Completed</p>
            <p className="font-headline text-[22px] leading-7 font-semibold text-on-accent-container tabular-nums mt-0.5">
              {39 + completedTasks.length}
            </p>
          </article>
        </section>

        {/* Task Switcher Strip */}
        {workerSection !== 'completed' && assignedTasks.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {assignedTasks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTaskId(t.id);
                  setProgressVal(t.progress);
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTask?.id === t.id
                    ? 'border-secondary bg-secondary-container text-on-secondary-container'
                    : 'border-outline bg-surface-container-lowest text-on-surface-variant'
                }`}
              >
                {t.id} · {t.status}
              </button>
            ))}
          </div>
        )}

        {workerSection === 'completed' ? (
          <section className="flex flex-col gap-3">
            {completedTasks.map((task) => (
              <article
                key={task.id}
                onClick={() => navigate('complaint-details', { complaintId: task.id })}
                className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 flex flex-col gap-2 cursor-pointer hover:border-secondary"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[13px] font-medium text-secondary">
                    {task.id}
                  </span>
                  <StatusBadge status={task.status} />
                </div>
                <h2 className="font-headline text-base font-semibold text-primary">{task.title}</h2>
                <p className="text-xs text-on-surface-variant">{task.location}</p>
              </article>
            ))}
          </section>
        ) : (
          activeTask && (
            <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[13px] font-medium text-secondary">
                    {activeTask.id}
                  </span>
                  <h1 className="font-headline text-lg font-semibold text-primary">
                    {activeTask.title}
                  </h1>
                </div>
                <PriorityBadge
                  priority={activeTask.priority}
                  labelOverride={`${activeTask.priority} Priority`}
                />
              </div>

              <p className="text-sm text-on-surface-variant">
                {activeTask.instructions || activeTask.description}
              </p>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                <div>
                  <p className="font-label text-xs font-semibold text-on-surface-variant">
                    Location
                  </p>
                  <p className="text-xs font-medium text-on-surface mt-0.5">
                    {activeTask.location.replace(', Ward 4', '')}
                  </p>
                </div>
                <div>
                  <p className="font-label text-xs font-semibold text-on-surface-variant">
                    Task Deadline
                  </p>
                  <p className="text-xs font-medium text-error tabular-nums mt-0.5">
                    Today, 5:00 PM
                  </p>
                </div>
              </div>

              {/* Navigation / Map Preview */}
              <div className="relative w-full h-36 rounded-lg border border-outline-variant overflow-hidden bg-surface-container">
                <svg viewBox="0 0 360 150" className="w-full h-full object-cover" aria-hidden="true">
                  <rect width="360" height="150" fill="#EFF3F8" />
                  <path d="M0 55 H360 M0 105 H360 M110 0 V150 M250 0 V150" stroke="#FFFFFF" strokeWidth="10" />
                  <path d="M60 105 H250 V55" fill="none" stroke="#2563EB" strokeWidth="3" strokeDasharray="6 4" />
                </svg>
                <span
                  className="material-symbols-outlined material-symbols-filled text-error text-2xl absolute left-[69%] top-[36%] -translate-x-1/2 -translate-y-full"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <button
                  type="button"
                  onClick={() =>
                    showToast(`Turn-by-turn route opened to ${activeTask.location}.`, 'info')
                  }
                  className="absolute bottom-2 right-2 px-3 py-1.5 rounded-lg bg-primary text-on-primary shadow-sm inline-flex items-center gap-1 font-label text-xs font-semibold hover:bg-secondary transition-colors"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    directions
                  </span>
                  <span>Navigate</span>
                </button>
              </div>

              {/* Current Progress */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-on-surface">Work Progress</span>
                  <span className="font-semibold text-secondary tabular-nums">
                    {activeTask.progress}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container">
                  <div
                    style={{ width: `${activeTask.progress}%` }}
                    className={`h-2 rounded-full transition-all ${
                      activeTask.progress >= 100 ? 'bg-accent' : 'bg-secondary'
                    }`}
                  />
                </div>
              </div>

              {/* Hidden Photo Inputs */}
              <input
                ref={beforeRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoFile('before', e.target.files?.[0])}
              />
              <input
                ref={afterRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoFile('after', e.target.files?.[0])}
              />

              {/* Inline Progress Update Drawer */}
              {(progressOpen || workerSection === 'update-progress') && (
                <form
                  onSubmit={handleSaveProgress}
                  className="p-4 rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-3"
                >
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-primary">
                      Completion Estimate: {progressVal}%
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={progressVal}
                      onChange={(e) => setProgressVal(Number(e.target.value))}
                      className="accent-secondary"
                    />
                  </label>
                  <input
                    type="text"
                    value={progressNote}
                    onChange={(e) => setProgressNote(e.target.value)}
                    placeholder="Add brief on-site field note..."
                    className="civic-input"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setProgressOpen(false)}
                      className="px-3 py-1.5 rounded-lg border border-outline text-xs font-semibold text-primary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-secondary text-on-secondary text-xs font-semibold"
                    >
                      Save Progress
                    </button>
                  </div>
                </form>
              )}

              {/* Touch-Friendly Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => acceptTask(activeTask.id)}
                  className="py-3 px-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary font-label text-xs font-semibold transition-colors"
                >
                  Accept Task
                </button>
                <button
                  type="button"
                  onClick={() => setProgressOpen((v) => !v)}
                  className="py-3 px-3 rounded-lg border border-outline bg-surface-container-lowest text-primary hover:bg-surface-container font-label text-xs font-semibold transition-colors"
                >
                  Update Progress
                </button>
                <button
                  type="button"
                  onClick={() => beforeRef.current?.click()}
                  className="py-3 px-3 rounded-lg border border-outline bg-surface-container-low text-on-surface flex items-center justify-center gap-1.5 font-label text-xs font-semibold hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>Before Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => afterRef.current?.click()}
                  className="py-3 px-3 rounded-lg border border-outline bg-surface-container-low text-on-surface flex items-center justify-center gap-1.5 font-label text-xs font-semibold hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    add_a_photo
                  </span>
                  <span>After Photo</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => completeTask(activeTask.id)}
                className="w-full py-3 rounded-lg bg-accent text-on-accent hover:opacity-90 font-label text-sm font-semibold flex items-center justify-center gap-2 transition-opacity"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  check_circle
                </span>
                <span>Mark as Completed</span>
              </button>
            </section>
          )
        )}
      </main>
    </PortalShell>
  );
};
