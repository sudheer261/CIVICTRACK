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

const AppRouter: React.FC = () => {
  const { view } = useCivic();

  switch (view) {
    case 'landing':
      return <LandingView />;
    case 'auth':
      return <AuthView />;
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
      return <LandingView />;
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
