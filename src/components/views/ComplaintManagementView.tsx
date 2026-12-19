import React, { useEffect, useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import { CATEGORIES, DEPARTMENTS, OFFICERS } from '../../data/seedData';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { HeaderUserChip, PortalShell, useAdminNavItems } from '../layout/PortalShell';

export const ComplaintManagementView: React.FC = () => {
  const {
    profiles,
    complaints,
    selectedComplaintId,
    verifyAndAssignComplaint,
    rejectComplaint,
    navigate,
  } = useCivic();

  const admin = profiles.admin;
  const navItems = useAdminNavItems('all-complaints');

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [activeId, setActiveId] = useState<string>(selectedComplaintId || 'CT-2026-0422');
  const activeComplaint =
    complaints.find((c) => c.id === activeId) ||
    complaints.find((c) => c.status === 'Pending') ||
    complaints[0];

  const [department, setDepartment] = useState(
    activeComplaint?.department || DEPARTMENTS[2].name
  );
  const [officer, setOfficer] = useState(
    activeComplaint?.assignedOfficer && activeComplaint.assignedOfficer !== 'Pending Assignment'
      ? activeComplaint.assignedOfficer
      : OFFICERS[0].name
  );
  const [deadline, setDeadline] = useState(
    activeComplaint?.deadline || '2026-12-19T18:00'
  );

  useEffect(() => {
    if (activeComplaint) {
      setDepartment(activeComplaint.department);
      setOfficer(
        activeComplaint.assignedOfficer !== 'Pending Assignment'
          ? activeComplaint.assignedOfficer
          : OFFICERS[0].name
      );
      setDeadline(activeComplaint.deadline);
    }
  }, [activeComplaint?.id]);

  const filtered = complaints.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.citizenName.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q);
    const matchCat = catFilter === 'All' || c.category === catFilter;
    const matchStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Pending Verification'
        ? c.status === 'Pending' || c.status === 'Under Verification'
        : c.status === statusFilter);
    const matchPriority = priorityFilter === 'All' || c.priority === priorityFilter;
    const matchDate = !dateFilter || c.dateReported.includes('18');
    return matchSearch && matchCat && matchStatus && matchPriority && matchDate;
  });

  const handleDispatch = () => {
    if (!activeComplaint) return;
    verifyAndAssignComplaint(activeComplaint.id, department, officer, deadline);
  };

  return (
    <PortalShell
      shellRole="admin"
      brandSubtitle="Admin Console"
      brandIcon="admin_panel_settings"
      navItems={navItems}
      headerLeft={
        <h1 className="font-headline text-lg font-semibold text-primary truncate">
          Complaint Management
        </h1>
      }
      headerRight={
        <HeaderUserChip
          name={admin.name}
          avatar={admin.avatar}
          onClick={() => navigate('profile')}
        />
      }
    >
      <main className="p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
        {/* Filter Bar */}
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <div className="relative">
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
              placeholder="Search ID, title, citizen..."
              className="civic-input pl-9 py-1.5 bg-surface-container-low"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="civic-input civic-select py-1.5"
          >
            <option value="All">Category: All</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="civic-input civic-select py-1.5"
          >
            <option value="All">Status: All</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Verified">Verified</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="civic-input civic-select py-1.5"
          >
            <option value="All">Priority: All</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="civic-input py-1.5"
          />
        </section>

        {/* Complaint Data Table */}
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant whitespace-nowrap">
                    Complaint ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                    Title
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                    Citizen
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
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-xs font-semibold text-on-surface-variant">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.map((item) => {
                  const isActive = activeComplaint?.id === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`${
                        isActive ? 'bg-secondary-container/20' : 'hover:bg-surface-container-low'
                      } transition-colors`}
                    >
                      <td className="px-4 py-3 tabular-nums font-mono text-[13px] font-medium text-secondary whitespace-nowrap">
                        {item.id}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-on-surface">
                        {item.shortTitle || item.title}
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant whitespace-nowrap">
                        {item.category.split(' ')[0]}
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface whitespace-nowrap">
                        {item.citizenName}
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant whitespace-nowrap">
                        {item.location.split(',')[0]}
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} showDot={false} />
                      </td>
                      <td className="px-4 py-3 tabular-nums text-xs text-on-surface-variant whitespace-nowrap">
                        {item.dateReported.replace(', 2026', '')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {item.status === 'Pending' || item.status === 'Under Verification' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setActiveId(item.id)}
                                className="px-2 py-1 rounded bg-secondary text-on-secondary font-label text-xs font-semibold hover:bg-primary transition-colors"
                              >
                                Verify
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveId(item.id)}
                                className="px-2 py-1 rounded border border-outline text-primary font-label text-xs font-semibold hover:bg-surface-container transition-colors"
                              >
                                Assign
                              </button>
                              <button
                                type="button"
                                onClick={() => rejectComplaint(item.id)}
                                className="px-2 py-1 rounded border border-error text-error font-label text-xs font-semibold hover:bg-error-container transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate('complaint-details', { complaintId: item.id })}
                              className="px-2 py-1 rounded border border-outline text-primary font-label text-xs font-semibold hover:bg-surface-container transition-colors"
                            >
                              View
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Inline Review & Department Assignment Card */}
        {activeComplaint && (
          <section className="bg-surface-container-lowest rounded-xl border border-secondary shadow-md p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
              <div>
                <span className="font-mono text-[13px] font-medium text-secondary">
                  {activeComplaint.id}
                </span>
                <h2 className="font-headline text-lg font-semibold text-primary">
                  Review &amp; Department Assignment — {activeComplaint.title}
                </h2>
              </div>
              <PriorityBadge
                priority={activeComplaint.priority}
                labelOverride={`${activeComplaint.priority} Priority`}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Assign Department
                </span>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="civic-input civic-select"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Assign Officer
                </span>
                <select
                  value={officer}
                  onChange={(e) => setOfficer(e.target.value)}
                  className="civic-input civic-select"
                >
                  {OFFICERS.map((o) => (
                    <option key={o.name} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  SLA Deadline
                </span>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="civic-input"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => rejectComplaint(activeComplaint.id)}
                className="px-4 py-2 rounded-lg border border-error text-error hover:bg-error-container transition-colors font-label text-xs font-semibold"
              >
                Reject Complaint
              </button>
              <button
                type="button"
                onClick={handleDispatch}
                className="px-6 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-xs font-semibold"
              >
                Verify &amp; Dispatch Officer
              </button>
            </div>
          </section>
        )}
      </main>
    </PortalShell>
  );
};
