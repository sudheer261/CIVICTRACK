import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_PROFILES,
  formatNowDate,
  formatNowTime,
  IMAGES,
  INITIAL_ACTIVITIES,
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import type {
  ActivityItem,
  AppView,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  DraftIssue,
  IssueCategory,
  NotificationItem,
  ToastMessage,
  UserProfile,
  UserRole,
} from '../types/civic';

const STORAGE_KEY = 'civictrack_app_state_v1';

interface PersistedState {
  role: UserRole;
  profiles: Record<UserRole, UserProfile>;
  complaints: Complaint[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  affectedByUser: string[];
  draftIssue: DraftIssue | null;
}

interface NewComplaintPayload {
  title: string;
  category: IssueCategory;
  priority: ComplaintPriority;
  description: string;
  location: string;
  photos: string[];
  mapX: number;
  mapY: number;
}

interface CivicContextValue {
  view: AppView;
  role: UserRole;
  activeProfile: UserProfile;
  profiles: Record<UserRole, UserProfile>;
  complaints: Complaint[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  selectedComplaintId: string;
  preselectedCategory: IssueCategory | null;
  affectedByUser: string[];
  draftIssue: DraftIssue | null;
  unreadCount: number;
  pendingCount: number;
  toasts: ToastMessage[];
  adminSection: string;
  officerSection: string;
  workerSection: string;
  navigate: (nextView: AppView, opts?: { complaintId?: string; category?: IssueCategory; section?: string }) => void;
  setAdminSection: (section: string) => void;
  setOfficerSection: (section: string) => void;
  setWorkerSection: (section: string) => void;
  signInAsRole: (nextRole: UserRole, email?: string, fullName?: string) => void;
  switchRoleProfile: (nextRole: UserRole) => void;
  logout: () => void;
  toggleAffected: (complaintId: string) => void;
  createComplaint: (payload: NewComplaintPayload) => Complaint;
  saveDraft: (draft: DraftIssue) => void;
  clearDraft: () => void;
  addComment: (complaintId: string, text: string) => void;
  submitRating: (complaintId: string, rating: number, note?: string) => void;
  reopenComplaint: (complaintId: string) => void;
  verifyAndAssignComplaint: (
    complaintId: string,
    department: string,
    officer: string,
    deadline: string
  ) => void;
  rejectComplaint: (complaintId: string) => void;
  dispatchWorker: (
    complaintId: string,
    worker: string,
    deadline: string,
    instructions: string
  ) => void;
  acceptTask: (complaintId: string) => void;
  updateTaskProgress: (complaintId: string, progress: number, note: string) => void;
  uploadTaskPhoto: (complaintId: string, kind: 'before' | 'after', dataUrl: string) => void;
  completeTask: (complaintId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (role: UserRole, patch: Partial<UserProfile>) => void;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const CivicContext = createContext<CivicContextValue | null>(null);

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.complaints && parsed.notifications && parsed.profiles) {
        return {
          role: parsed.role ?? 'citizen',
          profiles: parsed.profiles,
          complaints: parsed.complaints,
          notifications: parsed.notifications,
          activities: parsed.activities ?? INITIAL_ACTIVITIES,
          affectedByUser: parsed.affectedByUser ?? [],
          draftIssue: parsed.draftIssue ?? null,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    role: 'citizen',
    profiles: DEFAULT_PROFILES,
    complaints: INITIAL_COMPLAINTS,
    notifications: INITIAL_NOTIFICATIONS,
    activities: INITIAL_ACTIVITIES,
    affectedByUser: [],
    draftIssue: null,
  };
}

function getDefaultDashboardForRole(role: UserRole): AppView {
  switch (role) {
    case 'admin':
      return 'admin-dashboard';
    case 'officer':
      return 'officer-dashboard';
    case 'field_worker':
      return 'field-worker-dashboard';
    case 'citizen':
    default:
      return 'citizen-dashboard';
  }
}

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadPersisted();
  const [view, setView] = useState<AppView>('landing');
  const [role, setRole] = useState<UserRole>(initial.role);
  const [profiles, setProfiles] = useState<Record<UserRole, UserProfile>>(initial.profiles);
  const [complaints, setComplaints] = useState<Complaint[]>(initial.complaints);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [activities, setActivities] = useState<ActivityItem[]>(initial.activities);
  const [affectedByUser, setAffectedByUser] = useState<string[]>(initial.affectedByUser);
  const [draftIssue, setDraftIssue] = useState<DraftIssue | null>(initial.draftIssue);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string>('CT-2026-0419');
  const [preselectedCategory, setPreselectedCategory] = useState<IssueCategory | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [adminSection, setAdminSection] = useState<string>('overview');
  const [officerSection, setOfficerSection] = useState<string>('overview');
  const [workerSection, setWorkerSection] = useState<string>('my-tasks');

  useEffect(() => {
    try {
      const payload: PersistedState = {
        role,
        profiles,
        complaints,
        notifications,
        activities,
        affectedByUser,
        draftIssue,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [role, profiles, complaints, notifications, activities, affectedByUser, draftIssue]);

  const showToast = (message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigate = (
    nextView: AppView,
    opts?: { complaintId?: string; category?: IssueCategory; section?: string }
  ) => {
    if (opts?.complaintId) setSelectedComplaintId(opts.complaintId);
    if (opts?.category) setPreselectedCategory(opts.category);
    if (nextView === 'admin-dashboard' && opts?.section) setAdminSection(opts.section);
    if (nextView === 'officer-dashboard' && opts?.section) setOfficerSection(opts.section);
    if (nextView === 'field-worker-dashboard' && opts?.section) setWorkerSection(opts.section);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const signInAsRole = (nextRole: UserRole, email?: string, fullName?: string) => {
    setRole(nextRole);
    if (fullName || email) {
      setProfiles((prev) => ({
        ...prev,
        [nextRole]: {
          ...prev[nextRole],
          ...(fullName ? { name: fullName } : {}),
          ...(email ? { email } : {}),
        },
      }));
    }
    const target = getDefaultDashboardForRole(nextRole);
    navigate(target);
    showToast(`Signed in as ${fullName || profiles[nextRole].name} (${nextRole.replace('_', ' ')})`, 'info');
  };

  const switchRoleProfile = (nextRole: UserRole) => {
    setRole(nextRole);
    showToast(`Switched active profile to ${profiles[nextRole].name}`, 'info');
  };

  const logout = () => {
    navigate('landing');
    showToast('Signed out of CivicTrack portal.', 'info');
  };

  const toggleAffected = (complaintId: string) => {
    const already = affectedByUser.includes(complaintId);
    setAffectedByUser((prev) =>
      already ? prev.filter((id) => id !== complaintId) : [...prev, complaintId]
    );
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? { ...c, affectedCount: Math.max(0, c.affectedCount + (already ? -1 : 1)) }
          : c
      )
    );
    showToast(
      already ? `Removed your upvote from ${complaintId}.` : `Marked yourself also affected on ${complaintId}.`,
      'info'
    );
  };

  const addNotification = (item: Omit<NotificationItem, 'id' | 'read'>) => {
    const next: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      read: false,
    };
    setNotifications((prev) => [next, ...prev]);
  };

  const addActivity = (actor: string, action: string, complaintId?: string, type: ActivityItem['type'] = 'submitted') => {
    const next: ActivityItem = {
      id: `act-${Date.now()}`,
      actor,
      action,
      complaintId,
      timestamp: 'Just now',
      type,
    };
    setActivities((prev) => [next, ...prev.slice(0, 7)]);
  };

  const createComplaint = (payload: NewComplaintPayload): Complaint => {
    const nextNum = 423 + complaints.length - INITIAL_COMPLAINTS.length;
    const newId = `CT-2026-0${nextNum}`;
    const today = formatNowDate();
    const nowTime = formatNowTime();
    const activeCitizen = profiles.citizen;

    const deptMap: Record<IssueCategory, string> = {
      'Roads & Potholes': 'Public Works (Roads)',
      'Drainage Problems': 'Public Works (Roads)',
      'Water Leakage': 'Water & Sanitation',
      'Garbage Accumulation': 'Water & Sanitation',
      'Broken Streetlights': 'Electrical Grid & Lighting',
      'Electricity Infrastructure': 'Electrical Grid & Lighting',
      'Environmental Pollution': 'Environmental Protection',
    };

    const newComplaint: Complaint = {
      id: newId,
      title: payload.title,
      category: payload.category,
      description: payload.description,
      location: payload.location,
      ward: 'Ward 4',
      distance: '180m away',
      citizenName: activeCitizen.name,
      citizenEmail: activeCitizen.email,
      priority: payload.priority,
      status: 'Pending',
      dateReported: today,
      dateUpdated: today,
      department: deptMap[payload.category],
      assignedOfficer: 'Pending Assignment',
      assignedWorker: 'Unassigned',
      deadline: '2026-12-21T17:00',
      progress: 12,
      affectedCount: 1,
      beforePhoto: payload.photos[0] || IMAGES.potholeBefore,
      mapX: payload.mapX,
      mapY: payload.mapY,
      reportedAgo: 'Just now',
      timeline: [
        { step: 1, label: 'Submitted', timestamp: `${today}, ${nowTime}`, completed: true },
        { step: 2, label: 'Under Verification', timestamp: 'Pending', completed: false },
        { step: 3, label: 'Verified', timestamp: 'Pending', completed: false },
        { step: 4, label: 'Assigned', timestamp: 'Pending', completed: false },
        { step: 5, label: 'Accepted by Crew', timestamp: 'Pending', completed: false },
        { step: 6, label: 'In Progress', timestamp: 'Pending', completed: false },
        { step: 7, label: 'Resolved', timestamp: 'Pending', completed: false },
        { step: 8, label: 'Closed', timestamp: 'Pending', completed: false },
      ],
      comments: [],
    };

    setComplaints((prev) => [newComplaint, ...prev]);
    setDraftIssue(null);
    addNotification({
      title: `Report Submitted • ${newId}`,
      complaintId: newId,
      message: `Your report "${payload.title}" has been submitted for verification.`,
      timestamp: 'Just now',
      type: 'verified',
    });
    addActivity(activeCitizen.name, `submitted new report ${newId}.`, newId, 'submitted');
    setSelectedComplaintId(newId);
    showToast(`Complaint ${newId} submitted successfully.`);
    return newComplaint;
  };

  const saveDraft = (draft: DraftIssue) => {
    setDraftIssue(draft);
    showToast('Draft saved locally.', 'info');
  };

  const clearDraft = () => setDraftIssue(null);

  const addComment = (complaintId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const actor = profiles[role];
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              dateUpdated: formatNowDate(),
              comments: [
                ...c.comments,
                {
                  id: `c-${Date.now()}`,
                  author: actor.name,
                  role: actor.title,
                  timestamp: `${formatNowDate()}, ${formatNowTime()}`,
                  text: trimmed,
                },
              ],
            }
          : c
      )
    );
    showToast('Comment posted.');
  };

  const submitRating = (complaintId: string, rating: number, note?: string) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((step) =>
          step.step === 8
            ? { ...step, label: 'Closed (Citizen Rated)', timestamp: stamp, completed: true }
            : step
        );
        return {
          ...c,
          status: 'Closed' as ComplaintStatus,
          rating,
          ratingComment: note,
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    showToast(`Thank you! ${rating}-star feedback submitted for ${complaintId}.`);
  };

  const reopenComplaint = (complaintId: string) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((step) => {
          if (step.step === 7 || step.step === 8) {
            return { ...step, completed: false, timestamp: 'Reopened' };
          }
          if (step.step === 6) {
            return { ...step, completed: true, timestamp: stamp };
          }
          return step;
        });
        return {
          ...c,
          status: 'In Progress' as ComplaintStatus,
          progress: 65,
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    addNotification({
      title: `Complaint Reopened • ${complaintId}`,
      complaintId,
      message: `${profiles[role].name} reopened ${complaintId} for follow-up inspection.`,
      timestamp: 'Just now',
      type: 'overdue',
    });
    showToast(`Complaint ${complaintId} reopened for review.`, 'warning');
  };

  const verifyAndAssignComplaint = (
    complaintId: string,
    department: string,
    officer: string,
    deadline: string
  ) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((s) => {
          if (s.step <= 4) {
            return {
              ...s,
              completed: true,
              timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp,
              label: s.step === 4 ? `Assigned (${department.split(' ')[0]})` : s.label,
            };
          }
          return s;
        });
        return {
          ...c,
          status: 'Assigned' as ComplaintStatus,
          department,
          assignedOfficer: officer,
          deadline,
          progress: Math.max(c.progress, 40),
          overdueBy: undefined,
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    addNotification({
      title: `Verified & Assigned • ${complaintId}`,
      complaintId,
      message: `Routed to ${department} (${officer}).`,
      timestamp: 'Just now',
      type: 'assigned',
    });
    addActivity(officer, `was assigned report ${complaintId} (${department}).`, complaintId, 'assigned');
    showToast(`${complaintId} verified and dispatched to ${officer}.`);
  };

  const rejectComplaint = (complaintId: string) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? { ...c, status: 'Rejected' as ComplaintStatus, progress: 0, overdueBy: undefined, dateUpdated: formatNowDate() }
          : c
      )
    );
    showToast(`Complaint ${complaintId} marked as Rejected.`, 'warning');
  };

  const dispatchWorker = (
    complaintId: string,
    worker: string,
    deadline: string,
    instructions: string
  ) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((s) =>
          s.step <= 4 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
        );
        return {
          ...c,
          status: 'Assigned' as ComplaintStatus,
          assignedWorker: worker,
          deadline,
          instructions,
          progress: Math.max(c.progress, 45),
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    addNotification({
      title: `New Task Assignment • ${complaintId}`,
      complaintId,
      message: `${profiles.officer.name} assigned ${complaintId} to ${worker}.`,
      timestamp: 'Just now',
      type: 'assigned',
    });
    addActivity(`Officer ${profiles.officer.name}`, `dispatched ${complaintId} to ${worker.split('—')[0].trim()}.`, complaintId, 'assigned');
    showToast(`Dispatched ${worker.split('—')[0].trim()} to ${complaintId}.`);
  };

  const acceptTask = (complaintId: string) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((s) =>
          s.step <= 5 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
        );
        return {
          ...c,
          status: 'In Progress' as ComplaintStatus,
          progress: Math.max(c.progress, 55),
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    showToast(`Accepted task ${complaintId}. Status set to In Progress.`);
  };

  const updateTaskProgress = (complaintId: string, progress: number, note: string) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((s) =>
          s.step <= 6 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
        );
        const nextComments = note.trim()
          ? [
              ...c.comments,
              {
                id: `c-${Date.now()}`,
                author: profiles.field_worker.name,
                role: 'Field Worker',
                timestamp: stamp,
                text: `[Progress ${progress}%] ${note.trim()}`,
              },
            ]
          : c.comments;
        return {
          ...c,
          status: progress >= 100 ? ('Resolved' as ComplaintStatus) : ('In Progress' as ComplaintStatus),
          progress,
          comments: nextComments,
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    showToast(`Updated ${complaintId} progress to ${progress}%.`);
  };

  const uploadTaskPhoto = (complaintId: string, kind: 'before' | 'after', dataUrl: string) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              ...(kind === 'before' ? { beforePhoto: dataUrl } : { afterPhoto: dataUrl }),
              dateUpdated: formatNowDate(),
            }
          : c
      )
    );
    showToast(`Uploaded ${kind} repair photo for ${complaintId}.`);
  };

  const completeTask = (complaintId: string) => {
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextTimeline = c.timeline.map((s) =>
          s.step <= 7 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
        );
        return {
          ...c,
          status: 'Resolved' as ComplaintStatus,
          progress: 100,
          afterPhoto: c.afterPhoto || IMAGES.potholeAfter,
          overdueBy: undefined,
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    addNotification({
      title: `Resolution Notification • ${complaintId}`,
      complaintId,
      message: `${profiles.field_worker.name} marked ${complaintId} as Resolved with completion verification.`,
      timestamp: 'Just now',
      type: 'resolved',
    });
    addActivity('Field Crew #2', `marked ${complaintId} as Resolved.`, complaintId, 'resolved');
    showToast(`${complaintId} marked as Resolved!`);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  };

  const updateProfile = (targetRole: UserRole, patch: Partial<UserProfile>) => {
    setProfiles((prev) => ({
      ...prev,
      [targetRole]: { ...prev[targetRole], ...patch },
    }));
    showToast('Profile changes saved.');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending' || c.status === 'Under Verification').length;

  return (
    <CivicContext.Provider
      value={{
        view,
        role,
        activeProfile: profiles[role],
        profiles,
        complaints,
        notifications,
        activities,
        selectedComplaintId,
        preselectedCategory,
        affectedByUser,
        draftIssue,
        unreadCount,
        pendingCount,
        toasts,
        adminSection,
        officerSection,
        workerSection,
        navigate,
        setAdminSection,
        setOfficerSection,
        setWorkerSection,
        signInAsRole,
        switchRoleProfile,
        logout,
        toggleAffected,
        createComplaint,
        saveDraft,
        clearDraft,
        addComment,
        submitRating,
        reopenComplaint,
        verifyAndAssignComplaint,
        rejectComplaint,
        dispatchWorker,
        acceptTask,
        updateTaskProgress,
        uploadTaskPhoto,
        completeTask,
        markNotificationRead,
        markAllNotificationsRead,
        updateProfile,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
};

export function useCivic(): CivicContextValue {
  const ctx = useContext(CivicContext);
  if (!ctx) throw new Error('useCivic must be used within CivicProvider');
  return ctx;
}
