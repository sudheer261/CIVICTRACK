import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { SafeImage } from '../common/SafeImage';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import {
  PortalShell,
  useAdminNavItems,
  useCitizenNavItems,
  useOfficerNavItems,
  useWorkerNavItems,
} from '../layout/PortalShell';

export const ComplaintDetailsView: React.FC = () => {
  const {
    role,
    complaints,
    selectedComplaintId,
    affectedByUser,
    toggleAffected,
    addComment,
    submitRating,
    reopenComplaint,
    navigate,
  } = useCivic();

  const citizenNav = useCitizenNavItems('my-complaints');
  const adminNav = useAdminNavItems('all-complaints');
  const officerNav = useOfficerNavItems('assigned');
  const workerNav = useWorkerNavItems('task-details');

  const navItems =
    role === 'admin'
      ? adminNav
      : role === 'officer'
      ? officerNav
      : role === 'field_worker'
      ? workerNav
      : citizenNav;

  const complaint =
    complaints.find((c) => c.id === selectedComplaintId) || complaints[2] || complaints[0];

  const [commentText, setCommentText] = useState('');
  const [selectedStars, setSelectedStars] = useState<number>(complaint?.rating ?? 5);

  if (!complaint) return null;

  const isAffected = affectedByUser.includes(complaint.id);

  const handleBack = () => {
    if (role === 'admin') navigate('complaint-management');
    else if (role === 'officer') navigate('officer-dashboard');
    else if (role === 'field_worker') navigate('field-worker-dashboard');
    else navigate('my-complaints');
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(complaint.id, commentText);
    setCommentText('');
  };

  return (
    <PortalShell
      shellRole={role}
      brandSubtitle={
        role === 'admin' ? 'Admin Console' : role === 'officer' ? 'Officer Portal' : undefined
      }
      brandIcon={
        role === 'admin'
          ? 'admin_panel_settings'
          : role === 'officer'
          ? 'badge'
          : 'location_city'
      }
      navItems={navItems}
      headerLeft={
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary font-label text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_back
            </span>
            <span className="hidden sm:inline">Back</span>
          </button>
          <span className="text-outline">/</span>
          <span className="font-mono text-[13px] font-medium text-secondary truncate">
            {complaint.id}
          </span>
        </div>
      }
      headerRight={
        <button
          type="button"
          onClick={() => reopenComplaint(complaint.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container-lowest text-primary hover:bg-surface-container transition-colors font-label text-xs font-semibold whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            refresh
          </span>
          <span>Reopen Complaint</span>
        </button>
      }
    >
      <main className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Summary Card */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-mono text-[13px] font-medium text-secondary">
                    {complaint.id}
                  </span>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge
                    priority={complaint.priority}
                    labelOverride={`${complaint.priority} Priority`}
                  />
                </div>
                <h1 className="font-headline text-[22px] leading-7 font-semibold text-primary">
                  {complaint.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => toggleAffected(complaint.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors font-label text-xs font-semibold whitespace-nowrap ${
                  isAffected
                    ? 'border-secondary bg-secondary text-on-secondary'
                    : 'border-secondary bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  thumb_up
                </span>
                <span>
                  I am also affected (<span className="tabular-nums">{complaint.affectedCount}</span>)
                </span>
              </button>
            </div>

            <p className="text-sm text-on-surface-variant max-w-prose leading-relaxed">
              {complaint.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-outline-variant">
              <div>
                <p className="font-label text-xs font-semibold text-on-surface-variant">Category</p>
                <p className="text-sm font-medium text-on-surface mt-0.5">{complaint.category}</p>
              </div>
              <div>
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Reported Date
                </p>
                <p className="text-sm font-medium text-on-surface mt-0.5 tabular-nums">
                  {complaint.dateReported}
                </p>
              </div>
              <div>
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Department
                </p>
                <p className="text-sm font-medium text-on-surface mt-0.5">
                  {complaint.department.replace(' (Roads)', '')}
                </p>
              </div>
              <div>
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  Assigned Officer
                </p>
                <p className="text-sm font-medium text-on-surface mt-0.5">
                  {complaint.assignedOfficer.replace('Officer ', '')}
                </p>
              </div>
            </div>
          </section>

          {/* Before & After Photographs */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-semibold text-primary">
              Before &amp; After Photographs
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative rounded-xl overflow-hidden border border-outline-variant">
                <SafeImage
                  src={complaint.beforePhoto}
                  alt={`Before repair: ${complaint.title}`}
                  className="w-full h-48 object-cover"
                  fallbackIcon="photo_camera"
                  fallbackLabel="Before photo pending"
                />
                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded bg-surface-container-lowest/95 text-primary border border-outline-variant font-label text-xs font-semibold">
                  Before ({complaint.dateReported.replace(', 2026', '')})
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-outline-variant">
                <SafeImage
                  src={complaint.afterPhoto}
                  alt={`After repair: ${complaint.title}`}
                  className="w-full h-48 object-cover"
                  fallbackIcon="add_a_photo"
                  fallbackLabel="After photo uploaded upon completion"
                />
                <span
                  className={`absolute top-2 left-2 px-2.5 py-0.5 rounded font-label text-xs font-semibold ${
                    complaint.afterPhoto
                      ? 'bg-accent-container text-on-accent-container'
                      : 'bg-surface-container-lowest/95 text-on-surface-variant border border-outline-variant'
                  }`}
                >
                  {complaint.afterPhoto
                    ? `After (${complaint.dateUpdated.replace(', 2026', '')})`
                    : 'After (Pending)'}
                </span>
              </div>
            </div>
          </section>

          {/* Comments & Resolution Feedback */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
              <h2 className="font-headline text-lg font-semibold text-primary">
                Citizen &amp; Officer Comments
              </h2>
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                {complaint.comments.length === 0 ? (
                  <p className="text-xs text-on-surface-variant py-3">
                    No comments yet. Add an update or question below.
                  </p>
                ) : (
                  complaint.comments.map((cm) => (
                    <div
                      key={cm.id}
                      className="p-3 rounded-lg bg-surface-container-low border border-outline-variant"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-label text-xs font-semibold text-primary">
                          {cm.author}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">{cm.timestamp}</span>
                      </div>
                      <p className="text-xs text-on-surface-variant leading-relaxed">{cm.text}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handlePostComment} className="flex gap-2 pt-1 mt-auto">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment or update..."
                  className="civic-input flex-1"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-xs font-semibold shrink-0"
                >
                  Post
                </button>
              </form>
            </div>

            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-headline text-lg font-semibold text-primary">
                  Resolution Feedback
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  How satisfied are you with the repair quality and speed?
                </p>
              </div>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedStars(star)}
                    aria-label={`Rate ${star} stars`}
                    className={`transition-transform hover:scale-110 ${
                      star <= selectedStars ? 'text-warning' : 'text-outline'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[28px] ${
                        star <= selectedStars ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      star
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => submitRating(complaint.id, selectedStars)}
                className="w-full py-2.5 rounded-lg bg-primary text-on-primary hover:bg-secondary transition-colors font-label text-sm font-semibold"
              >
                {complaint.status === 'Closed'
                  ? `Feedback Saved (${complaint.rating ?? selectedStars}/5)`
                  : 'Submit Feedback Rating'}
              </button>
            </div>
          </section>
        </div>

        {/* Right 4 Columns: 8-Step Vertical Timeline & Location */}
        <aside className="xl:col-span-4 flex flex-col gap-6">
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6">
            <h2 className="font-headline text-lg font-semibold text-primary mb-4">
              Resolution Timeline
            </h2>
            <ol className="relative border-l-2 border-accent ml-3 flex flex-col gap-4">
              {complaint.timeline.map((step) => (
                <li key={step.step} className="pl-5 relative">
                  <span
                    className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-surface-container-lowest ${
                      step.completed ? 'bg-accent' : 'bg-outline'
                    }`}
                  />
                  <p
                    className={`font-label text-xs font-semibold ${
                      step.step === 7 && step.completed
                        ? 'text-on-accent-container'
                        : step.completed
                        ? 'text-on-surface'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-on-surface-variant">{step.timestamp}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-primary">Complaint Location</h2>
            <p className="text-xs text-on-surface-variant">{complaint.location}</p>
            <div className="relative w-full h-44 rounded-lg border border-outline-variant overflow-hidden bg-surface-container">
              <svg viewBox="0 0 400 200" className="w-full h-full object-cover" aria-hidden="true">
                <rect width="400" height="200" fill="#EFF3F8" />
                <path d="M0 70 H400 M0 140 H400 M120 0 V200 M280 0 V200" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M0 70 H400 M0 140 H400 M120 0 V200 M280 0 V200" stroke="#CBD5E1" strokeWidth="1" />
              </svg>
              <span
                className="material-symbols-outlined material-symbols-filled text-error text-[32px] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full"
                aria-hidden="true"
              >
                location_on
              </span>
            </div>
          </section>
        </aside>
      </main>
    </PortalShell>
  );
};
