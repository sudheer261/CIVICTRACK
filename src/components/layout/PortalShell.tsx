import React, { useState } from 'react';
import { useCivic } from '../../context/CivicContext';
import type { UserRole } from '../../types/civic';
import { SafeImage } from '../common/SafeImage';

export interface NavItemConfig {
  id: string;
  label: string;
  icon: string;
  active: boolean;
  badgeCount?: number;
  badgeVariant?: 'error' | 'warning';
  onClick: () => void;
}

interface PortalShellProps {
  shellRole: UserRole;
  brandTitle?: string;
  brandSubtitle?: string;
  brandIcon?: string;
  navItems: NavItemConfig[];
  headerLeft: React.ReactNode;
  headerRight?: React.ReactNode;
  headerDark?: boolean;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  shellRole,
  brandTitle = 'CivicTrack',
  brandSubtitle,
  brandIcon = 'location_city',
  navItems,
  headerLeft,
  headerRight,
  headerDark = false,
  children,
}) => {
  const { logout, navigate } = useCivic();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNavClick = (fn: () => void) => {
    setSidebarOpen(false);
    fn();
  };

  return (
    <div className="bg-surface text-on-surface font-body antialiased min-h-screen flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-primary/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary text-on-primary flex flex-col justify-between transform lg:translate-x-0 lg:static lg:min-h-screen transition-transform duration-200 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
          <div
            className={`${
              headerDark ? 'h-14 px-4' : 'h-16 px-6'
            } flex items-center justify-between border-b border-outline/20 shrink-0`}
          >
            <button
              type="button"
              onClick={() => handleNavClick(() => navigate('landing'))}
              className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
            >
              {shellRole !== 'field_worker' && (
                <div className="w-8 h-8 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {brandIcon}
                  </span>
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-headline text-base font-semibold text-on-primary leading-none whitespace-nowrap">
                  {brandTitle}
                </span>
                {brandSubtitle && (
                  <span className="font-label text-[11px] font-medium text-primary-container mt-0.5 whitespace-nowrap">
                    {brandSubtitle}
                  </span>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden text-primary-container hover:text-on-primary p-1 rounded"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav
            aria-label={`${shellRole} Navigation`}
            className={`${headerDark ? 'p-2' : 'p-4'} flex flex-col gap-1`}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.onClick)}
                className={`w-full flex items-center justify-between px-3 ${
                  shellRole === 'admin' ? 'py-2' : 'py-2.5'
                } rounded text-left transition-colors duration-150 ${
                  item.active
                    ? 'bg-secondary text-on-secondary'
                    : 'text-primary-container hover:bg-surface-container-lowest/10 hover:text-on-primary'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-base shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-sm font-semibold truncate">{item.label}</span>
                </span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full font-label text-xs font-semibold tabular-nums shrink-0 ${
                      item.badgeVariant === 'warning'
                        ? 'bg-warning text-on-warning'
                        : 'bg-error text-on-error'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-outline/20 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick(logout)}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded text-primary-container hover:bg-surface-container-lowest/10 hover:text-on-primary transition-colors duration-150"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              logout
            </span>
            <span className="font-label text-sm font-semibold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 ${
            headerDark
              ? 'h-14 bg-primary text-on-primary px-4'
              : 'h-16 bg-surface-container-lowest border-b border-outline-variant px-4 lg:px-6'
          } flex items-center justify-between gap-4`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className={`lg:hidden p-2 rounded ${
                headerDark
                  ? 'text-on-primary hover:bg-surface-container-lowest/10'
                  : 'text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
            {headerLeft}
          </div>

          {headerRight && <div className="flex items-center gap-3 shrink-0">{headerRight}</div>}
        </header>

        <div className="flex-1 flex flex-col min-w-0">{children}</div>
      </div>
    </div>
  );
};

export const useCitizenNavItems = (activeId: string): NavItemConfig[] => {
  const { navigate, unreadCount } = useCivic();
  return [
    {
      id: 'overview',
      label: 'Overview',
      icon: 'dashboard',
      active: activeId === 'overview',
      onClick: () => navigate('citizen-dashboard'),
    },
    {
      id: 'report-issue',
      label: 'Report an Issue',
      icon: 'add_circle',
      active: activeId === 'report-issue',
      onClick: () => navigate('report-issue'),
    },
    {
      id: 'my-complaints',
      label: 'My Complaints',
      icon: 'list_alt',
      active: activeId === 'my-complaints',
      onClick: () => navigate('my-complaints'),
    },
    {
      id: 'community-map',
      label: 'Community Map',
      icon: 'map',
      active: activeId === 'community-map',
      onClick: () => navigate('community-map'),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: 'notifications',
      active: activeId === 'notifications',
      badgeCount: unreadCount,
      badgeVariant: 'error',
      onClick: () => navigate('notifications'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: 'person',
      active: activeId === 'profile',
      onClick: () => navigate('profile'),
    },
  ];
};

export const useAdminNavItems = (activeId: string): NavItemConfig[] => {
  const { navigate, pendingCount } = useCivic();
  return [
    {
      id: 'overview',
      label: 'Overview',
      icon: 'dashboard',
      active: activeId === 'overview',
      onClick: () => navigate('admin-dashboard', { section: 'overview' }),
    },
    {
      id: 'all-complaints',
      label: 'All Complaints',
      icon: 'inbox',
      active: activeId === 'all-complaints',
      onClick: () => navigate('complaint-management'),
    },
    {
      id: 'verification',
      label: 'Complaint Verification',
      icon: 'fact_check',
      active: activeId === 'verification',
      badgeCount: pendingCount > 0 ? 16 + pendingCount : 0,
      badgeVariant: 'warning',
      onClick: () => navigate('complaint-management'),
    },
    {
      id: 'departments',
      label: 'Departments',
      icon: 'apartment',
      active: activeId === 'departments',
      onClick: () => navigate('admin-dashboard', { section: 'departments' }),
    },
    {
      id: 'officers',
      label: 'Officers',
      icon: 'badge',
      active: activeId === 'officers',
      onClick: () => navigate('admin-dashboard', { section: 'officers' }),
    },
    {
      id: 'field-workers',
      label: 'Field Workers',
      icon: 'engineering',
      active: activeId === 'field-workers',
      onClick: () => navigate('admin-dashboard', { section: 'field-workers' }),
    },
    {
      id: 'users',
      label: 'Users',
      icon: 'group',
      active: activeId === 'users',
      onClick: () => navigate('admin-dashboard', { section: 'users' }),
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: 'analytics',
      active: activeId === 'analytics',
      onClick: () => navigate('admin-dashboard', { section: 'analytics' }),
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: 'summarize',
      active: activeId === 'reports',
      onClick: () => navigate('admin-dashboard', { section: 'reports' }),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'settings',
      active: activeId === 'settings',
      onClick: () => navigate('profile'),
    },
  ];
};

export const useOfficerNavItems = (activeId: string): NavItemConfig[] => {
  const { navigate, unreadCount } = useCivic();
  return [
    {
      id: 'overview',
      label: 'Overview',
      icon: 'dashboard',
      active: activeId === 'overview',
      onClick: () => navigate('officer-dashboard', { section: 'overview' }),
    },
    {
      id: 'assigned',
      label: 'Assigned Complaints',
      icon: 'assignment',
      active: activeId === 'assigned',
      onClick: () => navigate('officer-dashboard', { section: 'assigned' }),
    },
    {
      id: 'worker-assignment',
      label: 'Worker Assignment',
      icon: 'engineering',
      active: activeId === 'worker-assignment',
      onClick: () => navigate('officer-dashboard', { section: 'worker-assignment' }),
    },
    {
      id: 'progress',
      label: 'Progress Monitoring',
      icon: 'trending_up',
      active: activeId === 'progress',
      onClick: () => navigate('officer-dashboard', { section: 'progress' }),
    },
    {
      id: 'completed',
      label: 'Completed Tasks',
      icon: 'task_alt',
      active: activeId === 'completed',
      onClick: () => navigate('officer-dashboard', { section: 'completed' }),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: 'notifications',
      active: activeId === 'notifications',
      badgeCount: unreadCount,
      badgeVariant: 'error',
      onClick: () => navigate('notifications'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: 'person',
      active: activeId === 'profile',
      onClick: () => navigate('profile'),
    },
  ];
};

export const useWorkerNavItems = (activeId: string): NavItemConfig[] => {
  const { navigate, unreadCount } = useCivic();
  return [
    {
      id: 'my-tasks',
      label: 'My Tasks',
      icon: 'assignment',
      active: activeId === 'my-tasks',
      onClick: () => navigate('field-worker-dashboard', { section: 'my-tasks' }),
    },
    {
      id: 'task-details',
      label: 'Task Details',
      icon: 'fact_check',
      active: activeId === 'task-details',
      onClick: () => navigate('field-worker-dashboard', { section: 'task-details' }),
    },
    {
      id: 'update-progress',
      label: 'Update Progress',
      icon: 'update',
      active: activeId === 'update-progress',
      onClick: () => navigate('field-worker-dashboard', { section: 'update-progress' }),
    },
    {
      id: 'completed',
      label: 'Completed Tasks',
      icon: 'task_alt',
      active: activeId === 'completed',
      onClick: () => navigate('field-worker-dashboard', { section: 'completed' }),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: 'notifications',
      active: activeId === 'notifications',
      badgeCount: unreadCount,
      badgeVariant: 'error',
      onClick: () => navigate('notifications'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: 'person',
      active: activeId === 'profile',
      onClick: () => navigate('profile'),
    },
  ];
};

export const HeaderUserChip: React.FC<{
  name: string;
  subtitle?: string;
  avatar: string;
  onClick?: () => void;
}> = ({ name, subtitle, avatar, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2 pl-3 border-l border-outline-variant hover:opacity-85 transition-opacity text-left"
  >
    <SafeImage
      src={avatar}
      alt={name}
      className="w-8 h-8 rounded-full object-cover shrink-0 border border-outline-variant"
      fallbackIcon="person"
    />
    <div className="hidden sm:flex flex-col">
      <span className="font-label text-xs font-semibold text-on-surface leading-tight whitespace-nowrap">
        {name}
      </span>
      {subtitle && (
        <span className="text-xs text-on-surface-variant leading-tight whitespace-nowrap">
          {subtitle}
        </span>
      )}
    </div>
  </button>
);
