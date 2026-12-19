import React, { useRef, useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { CATEGORIES, IMAGES } from '../../data/seedData';
import { compressImageToDataUrl, LIMITS } from '../../lib/validation';
import type { ComplaintPriority, IssueCategory } from '../../types/civic';
import { SafeImage } from '../common/SafeImage';
import { HeaderUserChip, PortalShell, useCitizenNavItems } from '../layout/PortalShell';

const PRIORITY_OPTIONS: { value: ComplaintPriority; label: string }[] = [
  { value: 'Low', label: 'Low — Cosmetic or minor inconvenience' },
  { value: 'Medium', label: 'Medium — Affects daily traffic or pedestrians' },
  { value: 'High', label: 'High — Safety hazard or active utility leak' },
  { value: 'Critical', label: 'Critical — Immediate emergency risk' },
];

export const ReportIssueView: React.FC = () => {
  const {
    profiles,
    preselectedCategory,
    draftIssue,
    createComplaint,
    saveDraft,
    navigate,
    showToast,
  } = useCivic();

  const citizen = profiles.citizen;
  const navItems = useCitizenNavItems('report-issue');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(
    draftIssue?.title ?? 'Deep pothole near Oak Street crosswalk'
  );
  const [category, setCategory] = useState<IssueCategory>(
    preselectedCategory ?? draftIssue?.category ?? 'Roads & Potholes'
  );
  const [priority, setPriority] = useState<ComplaintPriority>(
    draftIssue?.priority ?? 'Medium'
  );
  const [description, setDescription] = useState(
    draftIssue?.description ??
      'Large asphalt depression roughly 2 feet wide right beside the westbound crosswalk at 412 Oak Street. Vehicles are swerving into the bike lane to avoid it.'
  );
  const [location, setLocation] = useState(
    draftIssue?.location ?? '412 Oak Street, Ward 4, Springfield'
  );
  const [photos, setPhotos] = useState<string[]>(
    draftIssue?.photos ?? [IMAGES.potholeBefore, IMAGES.waterLeakStreet]
  );
  const [pinX, setPinX] = useState<number>(draftIssue?.pinX ?? 50);
  const [pinY, setPinY] = useState<number>(draftIssue?.pinY ?? 50);
  const [titleError, setTitleError] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const available = Math.max(0, 5 - photos.length);
    const list = Array.from(files).slice(0, available);
    let added = 0;
    for (const file of list) {
      try {
        const compressed = await compressImageToDataUrl(file, 480, 0.55, LIMITS.photo);
        setPhotos((prev) => [...prev, compressed].slice(0, 5));
        added += 1;
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : 'Could not process one of the selected photos.',
          'warning'
        );
      }
    }
    if (added > 0) {
      showToast(`Added ${added} photograph${added > 1 ? 's' : ''}.`);
    }
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(18, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    setPinX(Math.round(xPct));
    setPinY(Math.round(yPct));
    const blockNum = Math.round(100 + xPct * 6);
    setLocation(`${blockNum} Oak Street, Ward 4, Springfield`);
  };

  const handleUseGps = () => {
    setPinX(48);
    setPinY(44);
    setLocation('412 Oak Street (GPS Verified), Ward 4, Springfield');
    showToast('GPS location locked to 412 Oak Street, Ward 4.', 'info');
  };

  const handleSaveDraft = () => {
    saveDraft({ title, category, priority, description, location, photos, pinX, pinY });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError(true);
      return;
    }
    setTitleError(false);
    const created = createComplaint({
      title: title.trim(),
      category,
      priority,
      description: description.trim(),
      location: location.trim(),
      photos,
      mapX: pinX,
      mapY: pinY,
    });
    if (created) {
      navigate('complaint-details', { complaintId: created.id });
    }
  };

  return (
    <PortalShell
      shellRole="citizen"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          Report an Issue
        </h1>
      }
      headerRight={
        <HeaderUserChip
          name={citizen.name}
          avatar={citizen.avatar}
          onClick={() => navigate('profile')}
        />
      }
    >
      <main className="p-4 lg:p-6 max-w-5xl w-full mx-auto">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
          {/* Section 1: Issue Details */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="border-b border-outline-variant pb-2">
              <h2 className="font-headline text-lg font-semibold text-primary">1. Issue Details</h2>
              <p className="text-xs text-on-surface-variant">
                Provide a clear title, category, and description so municipal teams can route your
                report.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Complaint Title *
                </span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (titleError && e.target.value.trim()) setTitleError(false);
                  }}
                  placeholder="e.g., Large pothole near Central Market"
                  className="civic-input"
                  required
                />
                {titleError && (
                  <span role="alert" className="text-xs text-error">
                    Please enter a concise complaint title.
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Category *
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IssueCategory)}
                  className="civic-input civic-select"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Priority Suggestion
                </span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                  className="civic-input civic-select"
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Description *
                </span>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="civic-input"
                  placeholder="Describe the size, exact landmark, and any safety hazards..."
                />
              </label>
            </div>
          </section>

          {/* Section 2: Evidence Photographs */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="border-b border-outline-variant pb-2">
              <h2 className="font-headline text-lg font-semibold text-primary">
                2. Evidence Photographs
              </h2>
              <p className="text-xs text-on-surface-variant">
                Upload up to 5 clear daytime photos (JPG or PNG, max 10 MB each).
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFiles(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-outline rounded-xl bg-surface-container-low p-6 text-center flex flex-col items-center gap-2 hover:border-secondary transition-colors cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  cloud_upload
                </span>
              </div>
              <p className="font-title text-base font-semibold text-on-surface">
                Drag and drop photographs here, or click to browse
              </p>
              <p className="text-xs text-on-surface-variant">
                Geotagged photos help field crews locate the issue faster
              </p>
            </button>

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {photos.map((photo, idx) => (
                  <div
                    key={`${photo.slice(0, 24)}-${idx}`}
                    className="relative rounded-lg border border-outline-variant overflow-hidden bg-surface-container-low"
                  >
                    <SafeImage
                      src={photo}
                      alt={`Uploaded evidence photo ${idx + 1}`}
                      className="w-full h-28 object-cover"
                      fallbackIcon="photo"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-primary/80 text-on-primary flex items-center justify-center hover:bg-error transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 3: Location Selection & Map Preview */}
          <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="border-b border-outline-variant pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-lg font-semibold text-primary">
                  3. Location &amp; Map Pin
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Click on the map preview to adjust the exact marker position.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container-lowest text-secondary hover:bg-surface-container self-start font-label text-xs font-semibold"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  my_location
                </span>
                <span>Use Current GPS</span>
              </button>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface">
                Street Address *
              </span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="civic-input"
                required
              />
            </label>

            {/* Interactive SVG Map Preview */}
            <div
              onClick={handleMapClick}
              role="application"
              aria-label="Click to move complaint location pin"
              className="relative w-full h-64 rounded-xl border border-outline-variant overflow-hidden bg-surface-container cursor-crosshair select-none"
            >
              <svg viewBox="0 0 800 300" className="w-full h-full object-cover" aria-hidden="true">
                <rect width="800" height="300" fill="#EFF3F8" />
                <path
                  d="M0 90 H800 M0 190 H800 M160 0 V300 M400 0 V300 M640 0 V300"
                  stroke="#FFFFFF"
                  strokeWidth="14"
                />
                <path
                  d="M0 90 H800 M0 190 H800 M160 0 V300 M400 0 V300 M640 0 V300"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />
                <rect
                  x="440"
                  y="110"
                  width="160"
                  height="60"
                  rx="6"
                  fill="#DCFCE7"
                  stroke="#16A36A"
                  strokeWidth="1"
                />
                <text x="190" y="84" fontSize="12" fill="#637389" fontFamily="Inter">
                  Oak Street
                </text>
                <text x="412" y="45" fontSize="12" fill="#637389" fontFamily="Inter">
                  5th Avenue
                </text>
              </svg>
              <div
                style={{ left: `${pinX}%`, top: `${pinY}%` }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center pointer-events-none"
              >
                <div className="px-2.5 py-1 rounded bg-primary text-on-primary shadow-md mb-1 whitespace-nowrap font-label text-xs font-semibold">
                  {location.split(',')[0]}
                </div>
                <span
                  className="material-symbols-outlined material-symbols-filled text-error text-[32px]"
                  aria-hidden="true"
                >
                  location_on
                </span>
              </div>
            </div>
          </section>

          {/* Submit Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-container-lowest rounded-xl border border-outline-variant p-6">
            <p className="text-xs text-on-surface-variant">
              You will receive a tracking ID and SMS/email updates once submitted.
            </p>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-4 py-2.5 rounded-lg border border-outline bg-surface-container-lowest text-primary hover:bg-surface-container font-label text-sm font-semibold"
              >
                Save Draft
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-sm font-semibold"
              >
                Submit Complaint
              </button>
            </div>
          </div>
        </form>
      </main>
    </PortalShell>
  );
};
