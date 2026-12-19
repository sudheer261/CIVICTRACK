/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/Toast';
import { AdminDashboardView } from './components/views/AdminDashboardView';
import { AuthView } from './components/views/AuthView';
import { CitizenDashboardView } from './components/views/CitizenDashboardView';
import { CommunityMapView } from './components/views/CommunityMapView';
import { ComplaintDetailsView } from './components/views/ComplaintDetailsView';
import { ComplaintManagementView } from './components/views/ComplaintManagementView';
import { FieldWorkerDashboardView } from './components/views/FieldWorkerDashboardView';
import { LandingView } from './components/views/LandingView';
import { MyComplaintsView } from './components/views/MyComplaintsView';
import { NotificationsView } from './components/views/NotificationsView';
import { OfficerDashboardView } from './components/views/OfficerDashboardView';
import { ProfileView } from './components/views/ProfileView';
import { ReportIssueView } from './components/views/ReportIssueView';
import { CivicProvider, useCivic } from './context/CivicContext';
import type { AppView, UserRole } from './types/civic';

const ALLOWED_VIEWS_BY_ROLE: Record<UserRole, AppView[]> = {
  citizen: [
    'landing',
    'auth',
    'citizen-dashboard',
    'report-issue',
    'my-complaints',
    'community-map',
    'complaint-details',
    'notifications',
    'profile',
  ],
  officer: [
    'landing',
    'auth',
    'officer-dashboard',
    'complaint-details',
    'community-map',
    'notifications',
    'profile',
  ],
  field_worker: [
    'landing',
    'auth',
    'field-worker-dashboard',
    'complaint-details',
    'notifications',
    'profile',
  ],
  admin: [
    'landing',
    'auth',
    'admin-dashboard',
    'complaint-management',
    'officer-dashboard',
    'field-worker-dashboard',
    'citizen-dashboard',
    'community-map',
    'complaint-details',
    'notifications',
    'profile',
  ],
};

function renderAuthorizedHome(role: UserRole): React.ReactElement {
  switch (role) {
    case 'admin':
      return <AdminDashboardView />;
    case 'officer':
      return <OfficerDashboardView />;
    case 'field_worker':
      return <FieldWorkerDashboardView />;
    case 'citizen':
    default:
      return <CitizenDashboardView />;
  }
}

const AppRouter: React.FC = () => {
  const { view, role, authReady, authUser } = useCivic();

  // Wait for auth check on protected routes so users aren't flashed into wrong screens
  if (!authReady && view !== 'landing' && view !== 'auth') {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <p className="font-label text-sm font-semibold text-on-surface-variant">
          Verifying account access...
        </p>
      </div>
    );
  }

  // Unauthenticated users can only browse landing and auth screens
  if (!authUser) {
    if (view === 'auth') return <AuthView />;
    if (view === 'landing') return <LandingView />;
    return <AuthView />;
  }

  // Enforce strict role-based portal boundaries
  const allowedViews = ALLOWED_VIEWS_BY_ROLE[role] ?? ALLOWED_VIEWS_BY_ROLE.citizen;
  if (!allowedViews.includes(view)) {
    return renderAuthorizedHome(role);
  }

  switch (view) {
    case 'landing':
      return <LandingView />;
    case 'auth':
      return renderAuthorizedHome(role);
    case 'citizen-dashboard':
      return <CitizenDashboardView />;
    case 'report-issue':
      return <ReportIssueView />;
    case 'my-complaints':
      return <MyComplaintsView />;
    case 'complaint-details':
      return <ComplaintDetailsView />;
    case 'community-map':
      return <CommunityMapView />;
    case 'notifications':
      return <NotificationsView />;
    case 'profile':
      return <ProfileView />;
    case 'admin-dashboard':
      return <AdminDashboardView />;
    case 'complaint-management':
      return <ComplaintManagementView />;
    case 'officer-dashboard':
      return <OfficerDashboardView />;
    case 'field-worker-dashboard':
      return <FieldWorkerDashboardView />;
    default:
      return renderAuthorizedHome(role);
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <CivicProvider>
        <AppRouter />
        <ToastContainer />
      </CivicProvider>
    </ErrorBoundary>
  );
}
