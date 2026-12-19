import React from 'react';
import { useCivic } from '../../context/CivicContext';
import {
  PortalShell,
  useAdminNavItems,
  useCitizenNavItems,
  useOfficerNavItems,
  useWorkerNavItems,
} from '../layout/PortalShell';

export const NotificationsView: React.FC = () => {
  const {
    role,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    navigate,
  } = useCivic();

  const citizenNav = useCitizenNavItems('notifications');
  const adminNav = useAdminNavItems('overview');
  const officerNav = useOfficerNavItems('notifications');
  const workerNav = useWorkerNavItems('notifications');

  const navItems =
    role === 'admin'
      ? adminNav
      : role === 'officer'
      ? officerNav
      : role === 'field_worker'
      ? workerNav
      : citizenNav;

  const iconForType = (type: string) => {
    switch (type) {
      case 'resolved':
        return { icon: 'task_alt', style: 'bg-accent-container text-on-accent-container' };
      case 'assigned':
        return { icon: 'assignment_ind', style: 'bg-secondary-container text-on-secondary-container' };
      case 'overdue':
        return { icon: 'schedule', style: 'bg-error-container text-on-error-container' };
      default:
        return { icon: 'fact_check', style: 'bg-warning-container text-on-warning-container' };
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
          Notifications Center
        </h1>
      }
      headerRight={
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="px-3 py-1.5 rounded-lg border border-outline bg-surface-container-lowest text-primary hover:bg-surface-container transition-colors font-label text-xs font-semibold whitespace-nowrap"
        >
          Mark All as Read
        </button>
      }
    >
      <main className="p-4 lg:p-6 max-w-4xl w-full mx-auto flex flex-col gap-4">
        {notifications.map((notif) => {
          const meta = iconForType(notif.type);
          return (
            <article
              key={notif.id}
              onClick={() => {
                markNotificationRead(notif.id);
                if (notif.complaintId) {
                  navigate('complaint-details', { complaintId: notif.complaintId });
                }
              }}
              className={`rounded-xl border p-4 flex items-start gap-4 cursor-pointer transition-colors ${
                notif.read
                  ? 'bg-surface-container-low border-outline-variant'
                  : 'bg-surface-container-lowest border-secondary shadow-sm'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${meta.style}`}
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  {meta.icon}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    className={`font-title text-base font-semibold ${
                      notif.read ? 'text-on-surface' : 'text-primary'
                    }`}
                  >
                    {notif.title}
                  </h2>
                  {notif.read ? (
                    <span className="font-label text-xs font-semibold text-on-surface-variant shrink-0">
                      Read
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-secondary font-label text-xs font-semibold shrink-0">
                      <span className="w-2 h-2 rounded-full bg-secondary" />
                      <span>Unread</span>
                    </span>
                  )}
                </div>
                <p className="text-sm text-on-surface-variant mt-1">{notif.message}</p>
                <p className="text-xs text-on-surface-variant mt-1">{notif.timestamp}</p>
              </div>
            </article>
          );
        })}
      </main>
    </PortalShell>
  );
};
