import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { CATEGORIES } from '../../data/seedData';
import type { Complaint } from '../../types/civic';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { PortalShell, useCitizenNavItems } from '../layout/PortalShell';

function getMarkerAppearance(c: Complaint): { bg: string; icon: string } {
  if (c.priority === 'Critical') return { bg: 'bg-error text-on-error', icon: 'bolt' };
  if (c.status === 'Resolved' || c.status === 'Closed')
    return { bg: 'bg-accent text-on-accent', icon: 'check' };
  if (c.status === 'Pending' || c.status === 'Verified' || c.status === 'Under Verification')
    return { bg: 'bg-warning text-on-warning', icon: 'water_drop' };
  return { bg: 'bg-secondary text-on-secondary', icon: 'add_road' };
}

export const CommunityMapView: React.FC = () => {
  const { complaints, navigate } = useCivic();
  const navItems = useCitizenNavItems('community-map');

  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeId, setActiveId] = useState<string>('CT-2026-0419');

  const filtered = complaints.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q);
    const matchCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Pending Verification'
        ? c.status === 'Pending' || c.status === 'Under Verification'
        : c.status === statusFilter);
    return matchSearch && matchCat && matchStatus;
  });

  const selected = filtered.find((c) => c.id === activeId) || filtered[0] || complaints[0];

  return (
    <PortalShell
      shellRole="citizen"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          Community Issue Map
        </h1>
      }
      headerRight={
        <div className="inline-flex rounded-lg border border-outline bg-surface-container-low p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`px-3 py-1 rounded-md font-label text-xs font-semibold transition-colors ${
              viewMode === 'map'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-md font-label text-xs font-semibold transition-colors ${
              viewMode === 'list'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            List
          </button>
        </div>
      }
    >
      {/* Filter Toolbar */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-6 py-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <span
            className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-base"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search street, ward, or landmark..."
            className="civic-input pl-9 py-1.5 bg-surface-container-low"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="civic-input civic-select w-auto py-1.5"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="civic-input civic-select w-auto py-1.5"
        >
          <option value="All">All Statuses</option>
          <option value="Pending Verification">Pending Verification</option>
          <option value="Verified">Verified</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Map + Nearby Sidebar Split */}
      {viewMode === 'map' ? (
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
          <section className="lg:col-span-8 relative bg-surface-container overflow-hidden min-h-[460px]">
            <svg viewBox="0 0 900 600" className="w-full h-full object-cover" aria-hidden="true">
              <rect width="900" height="600" fill="#EBF0F5" />
              <rect x="70" y="70" width="170" height="120" rx="8" fill="#E2E8F0" />
              <rect x="280" y="70" width="210" height="120" rx="8" fill="#DCFCE7" stroke="#16A36A" strokeWidth="1" />
              <rect x="530" y="70" width="290" height="120" rx="8" fill="#E2E8F0" />
              <rect x="70" y="230" width="260" height="150" rx="8" fill="#E2E8F0" />
              <rect x="370" y="230" width="210" height="150" rx="8" fill="#E2E8F0" />
              <rect x="620" y="230" width="200" height="150" rx="8" fill="#DCFCE7" stroke="#16A36A" strokeWidth="1" />
              <rect x="70" y="420" width="380" height="130" rx="8" fill="#E2E8F0" />
              <rect x="490" y="420" width="330" height="130" rx="8" fill="#E2E8F0" />
              <path d="M0 210 H900 M0 400 H900 M260 0 V600 M510 0 V600" stroke="#FFFFFF" strokeWidth="18" />
              <path d="M0 210 H900 M0 400 H900 M260 0 V600 M510 0 V600" stroke="#CBD5E1" strokeWidth="1.5" />
              <text x="120" y="205" fontSize="12" fill="#637389" fontFamily="Inter">
                Oak Street
              </text>
              <text x="560" y="395" fontSize="12" fill="#637389" fontFamily="Inter">
                Elm Avenue
              </text>
              <text x="272" y="45" fontSize="12" fill="#637389" fontFamily="Inter">
                5th Ave
              </text>
            </svg>

            {/* Color-coded Complaint Markers */}
            {filtered.map((item) => {
              const marker = getMarkerAppearance(item);
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  aria-label={`${item.title} (${item.status})`}
                  style={{ left: `${item.mapX}%`, top: `${item.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-surface-container-lowest shadow-md flex items-center justify-center transition-transform ${
                    marker.bg
                  } ${isSelected ? 'scale-125 ring-4 ring-secondary/30 z-10' : 'hover:scale-110'}`}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {marker.icon}
                  </span>
                </button>
              );
            })}

            {/* Complaint Popup Card */}
            {selected && (
              <article className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-lg p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[13px] font-medium text-secondary">
                      {selected.id}
                    </span>
                    <h2 className="font-title text-base font-semibold text-primary truncate">
                      {selected.shortTitle || selected.title}
                    </h2>
                  </div>
                  {selected.priority === 'Critical' ? (
                    <PriorityBadge priority="Critical" />
                  ) : (
                    <StatusBadge status={selected.status} showDot={false} />
                  )}
                </div>
                <p className="text-xs text-on-surface-variant">
                  {selected.location} · {selected.affectedCount} citizens affected
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                  <span className="text-xs text-on-surface-variant truncate pr-2">
                    {selected.assignedWorker !== 'Unassigned'
                      ? selected.assignedWorker.split('—')[0].trim()
                      : selected.department}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('complaint-details', { complaintId: selected.id })}
                    className="font-label text-xs font-semibold text-secondary hover:text-primary whitespace-nowrap"
                  >
                    Inspect →
                  </button>
                </div>
              </article>
            )}

            {/* Map Legend */}
            <div className="hidden sm:flex items-center gap-4 absolute top-4 right-4 bg-surface-container-lowest/95 border border-outline-variant rounded-lg px-3 py-2 shadow-sm text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                <span>In Progress</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-warning" />
                <span>Pending</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                <span>Resolved</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-error" />
                <span>Critical</span>
              </span>
            </div>
          </section>

          {/* Nearby Complaints List Panel */}
          <aside className="lg:col-span-4 bg-surface-container-lowest border-l border-outline-variant p-4 flex flex-col gap-4 overflow-y-auto max-h-[680px]">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-base font-semibold text-primary">
                Nearby Complaints ({filtered.length})
              </h2>
              <span className="text-xs text-on-surface-variant">Ward 4</span>
            </div>

            <div className="flex flex-col gap-2">
              {filtered.map((item) => {
                const isSelected = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className={`w-full text-left p-4 rounded-lg border flex flex-col gap-1 transition-colors ${
                      isSelected
                        ? 'border-secondary bg-secondary-container/25'
                        : 'border-outline-variant bg-surface-container-low hover:border-secondary'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[13px] font-medium text-secondary">
                        {item.id}
                      </span>
                      {item.priority === 'Critical' ? (
                        <PriorityBadge priority="Critical" />
                      ) : (
                        <StatusBadge status={item.status} showDot={false} />
                      )}
                    </div>
                    <h3 className="font-title text-sm font-semibold text-primary">
                      {item.shortTitle || item.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      {item.location} · {item.distance || item.ward}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>
        </main>
      ) : (
        <main className="p-4 lg:p-6 max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              onClick={() => navigate('complaint-details', { complaintId: item.id })}
              className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 flex flex-col gap-2 cursor-pointer hover:border-secondary transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[13px] font-medium text-secondary">{item.id}</span>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="font-title text-base font-semibold text-primary">{item.title}</h3>
              <p className="text-xs text-on-surface-variant line-clamp-2">{item.description}</p>
              <div className="pt-2 mt-1 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant">
                <span>{item.location}</span>
                <span>{item.affectedCount} affected</span>
              </div>
            </article>
          ))}
        </main>
      )}
    </PortalShell>
  );
};
