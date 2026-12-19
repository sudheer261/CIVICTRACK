import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { CATEGORIES } from '../../data/seedData';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { HeaderUserChip, PortalShell, useCitizenNavItems } from '../layout/PortalShell';

export const MyComplaintsView: React.FC = () => {
  const { complaints, profiles, navigate } = useCivic();
  const citizen = profiles.citizen;
  const navItems = useCitizenNavItems('my-complaints');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const mine = complaints.filter(
    (c) => c.citizenEmail === citizen.email || c.citizenName === citizen.name
  );

  const filtered = mine.filter((c) => {
    const matchesQuery =
      !query.trim() ||
      c.id.toLowerCase().includes(query.toLowerCase()) ||
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.location.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesCat = categoryFilter === 'All' || c.category === categoryFilter;
    return matchesQuery && matchesStatus && matchesCat;
  });

  return (
    <PortalShell
      shellRole="citizen"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">My Complaints</h1>
      }
      headerRight={
        <>
          <button
            type="button"
            onClick={() => navigate('report-issue')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary font-label text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              add_circle
            </span>
            <span>New Report</span>
          </button>
          <HeaderUserChip
            name={citizen.name}
            avatar={citizen.avatar}
            onClick={() => navigate('profile')}
          />
        </>
      }
    >
      <main className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <span
              className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-base"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search complaint ID or street..."
              className="civic-input pl-9 bg-surface-container-low"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="civic-input civic-select"
          >
            <option value="All">Category: All</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.id}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="civic-input civic-select"
          >
            <option value="All">Status: All</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </section>

        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center gap-3">
              <span
                className="material-symbols-outlined text-4xl text-on-surface-variant"
                aria-hidden="true"
              >
                inbox
              </span>
              <p className="font-title text-base font-semibold text-primary">
                No matching complaints found
              </p>
              <p className="text-sm text-on-surface-variant">
                Adjust your filters or submit a new neighborhood issue report.
              </p>
              <button
                type="button"
                onClick={() => navigate('report-issue')}
                className="mt-1 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-xs font-semibold"
              >
                Report an Issue
              </button>
            </div>
          ) : (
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
                      Category
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                      Location
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                      Priority
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                      Updated
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => navigate('complaint-details', { complaintId: item.id })}
                      className="hover:bg-surface-container-low cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-secondary whitespace-nowrap">
                        {item.id}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-medium text-on-surface">
                        {item.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-on-surface-variant whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-on-surface-variant whitespace-nowrap">
                        {item.location}
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                        {item.dateUpdated}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </PortalShell>
  );
};
