import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteField,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  DEFAULT_PROFILES,
  formatNowDate,
  formatNowTime,
  IMAGES,
  INITIAL_ACTIVITIES,
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  isPermissionDeniedError,
  OperationType,
} from '../lib/firebase';
import {
  clampNumber,
  clampText,
  isValidPhotoUrlOrDataUrl,
  LIMITS,
  sanitizeId,
  stripUndefined,
} from '../lib/validation';
import type {
  ActivityItem,
  AppView,
  CommentItem,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  DraftIssue,
  IssueCategory,
  NotificationItem,
  TimelineStep,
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
  authReady: boolean;
  authUser: User | null;
  isAdminUser: boolean;
  isCloudMode: boolean;
  isSeededInCloud: boolean;
  isSeeding: boolean;
  navigate: (nextView: AppView, opts?: { complaintId?: string; category?: IssueCategory; section?: string }) => void;
  setAdminSection: (section: string) => void;
  setOfficerSection: (section: string) => void;
  setWorkerSection: (section: string) => void;
  signInWithGoogle: () => Promise<void>;
  seedSampleData: () => Promise<void>;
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

function getTimestampMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof (value as Timestamp).toMillis === 'function') {
    return (value as Timestamp).toMillis();
  }
  if (typeof value === 'number') return value;
  return 0;
}

function sanitizeTimeline(timeline: TimelineStep[]): TimelineStep[] {
  return timeline.slice(0, LIMITS.timelineCount).map((s) => ({
    step: Number(s.step) || 1,
    label: clampText(s.label, 80, 'Step'),
    timestamp: clampText(s.timestamp, 60, 'Pending'),
    completed: Boolean(s.completed),
    ...(s.note ? { note: clampText(s.note, 200) } : {}),
  }));
}

function buildComplaintFirestorePayload(
  complaint: Complaint,
  ownerId: string,
  includeCreatedAt: boolean
): Record<string, unknown> {
  const safeId = sanitizeId(complaint.id);
  const safeOwnerId = sanitizeId(ownerId);
  const base: Record<string, unknown> = {
    id: safeId,
    ownerId: safeOwnerId,
    isPublic: true,
    title: clampText(complaint.title, LIMITS.title, 'Civic Issue'),
    shortTitle: complaint.shortTitle ? clampText(complaint.shortTitle, LIMITS.shortTitle) : undefined,
    category: complaint.category,
    description: clampText(complaint.description, LIMITS.description),
    location: clampText(complaint.location, LIMITS.location, 'Unknown location'),
    ward: clampText(complaint.ward, LIMITS.ward, 'Ward 4'),
    distance: complaint.distance ? clampText(complaint.distance, LIMITS.distance) : undefined,
    citizenName: clampText(complaint.citizenName, LIMITS.name, 'Resident'),
    priority: complaint.priority,
    status: complaint.status,
    dateReported: complaint.dateReported ? clampText(complaint.dateReported, LIMITS.date) : undefined,
    dateUpdated: complaint.dateUpdated ? clampText(complaint.dateUpdated, LIMITS.date) : undefined,
    reportedAgo: complaint.reportedAgo ? clampText(complaint.reportedAgo, LIMITS.date) : undefined,
    department: clampText(complaint.department, LIMITS.wardOrDept, 'Public Works (Roads)'),
    assignedOfficer: clampText(complaint.assignedOfficer, LIMITS.name, 'Pending Assignment'),
    assignedWorker: clampText(complaint.assignedWorker, LIMITS.title, 'Unassigned'),
    deadline: clampText(complaint.deadline, LIMITS.deadline, 'TBD'),
    progress: clampNumber(complaint.progress, 0, 100),
    instructions: complaint.instructions ? clampText(complaint.instructions, LIMITS.instructions) : undefined,
    affectedCount: Math.round(clampNumber(complaint.affectedCount, 0, 1000000)),
    beforePhoto: isValidPhotoUrlOrDataUrl(complaint.beforePhoto, LIMITS.photo)
      ? complaint.beforePhoto
      : undefined,
    afterPhoto: isValidPhotoUrlOrDataUrl(complaint.afterPhoto, LIMITS.photo)
      ? complaint.afterPhoto
      : undefined,
    rating:
      typeof complaint.rating === 'number'
        ? clampNumber(complaint.rating, 1, 5)
        : undefined,
    ratingComment: complaint.ratingComment
      ? clampText(complaint.ratingComment, LIMITS.ratingComment)
      : undefined,
    mapX: clampNumber(complaint.mapX, 0, 100),
    mapY: clampNumber(complaint.mapY, 0, 100),
    overdueBy: complaint.overdueBy ? clampText(complaint.overdueBy, LIMITS.overdueBy) : undefined,
    timeline: sanitizeTimeline(complaint.timeline ?? []),
    updatedAt: serverTimestamp(),
  };

  if (includeCreatedAt) {
    base.createdAt = serverTimestamp();
  }

  return stripUndefined(base);
}

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadPersisted(), []);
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

  // Firebase Auth & Firestore state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [isSeededInCloud, setIsSeededInCloud] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [cloudComplaintIds, setCloudComplaintIds] = useState<string[]>([]);
  const [commentsByComplaintId, setCommentsByComplaintId] = useState<Record<string, CommentItem[]>>({});
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const isCloudMode = Boolean(authUser);
  const autoPromptedSeedRef = useRef(false);

  if (fatalError) {
    throw fatalError;
  }

  // Persist local preview state and drafts in localStorage
  useEffect(() => {
    if (isCloudMode) {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            role,
            profiles,
            complaints: initial.complaints,
            notifications: initial.notifications,
            activities: initial.activities,
            affectedByUser,
            draftIssue,
          })
        );
      } catch {
        // ignore quota errors
      }
      return;
    }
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
  }, [isCloudMode, role, profiles, complaints, notifications, activities, affectedByUser, draftIssue, initial]);

  const showToast = (message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subscribe to Firebase Authentication state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setIsAdminUser(false);
        setCloudComplaintIds([]);
        setCommentsByComplaintId({});
        setIsSeededInCloud(true);
        setAuthReady(true);
        return;
      }

      const bootstrappedAdmin =
        user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      let adminFlag = bootstrappedAdmin;
      if (!adminFlag && user.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          adminFlag = adminDoc.exists();
        } catch (err) {
          if (!isPermissionDeniedError(err)) {
            console.error('Admin lookup failed:', err);
          }
        }
      }
      setIsAdminUser(adminFlag);

      // Load or create private user profile document under /users/{uid}
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        const emailVal = clampText(user.email ?? '', LIMITS.email, 'resident@civictrack.local');
        const displayName = clampText(
          user.displayName ?? emailVal.split('@')[0] ?? 'Resident',
          LIMITS.name,
          'Resident'
        );
        const avatarUrl =
          user.photoURL && isValidPhotoUrlOrDataUrl(user.photoURL, LIMITS.avatar)
            ? user.photoURL
            : IMAGES.avatarCitizen;

        if (!snap.exists()) {
          const assignedRole: UserRole = adminFlag ? 'admin' : 'citizen';
          const newProfile: Record<string, unknown> = stripUndefined({
            uid: sanitizeId(user.uid),
            role: assignedRole,
            name: displayName,
            title: adminFlag ? 'City Administrator' : 'Ward 4 Resident',
            email: emailVal,
            phone: '',
            address: '',
            wardOrDept: adminFlag ? 'Municipal Operations' : 'Ward 4',
            avatar: avatarUrl,
            badgeText: adminFlag
              ? 'City Administrator · Verified Account'
              : 'Verified Citizen · Google Account',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (user.emailVerified) {
            await setDoc(userRef, newProfile);
          }
          setRole(assignedRole);
          setProfiles((prev) => ({
            ...prev,
            [assignedRole]: {
              ...prev[assignedRole],
              name: displayName,
              email: emailVal,
              avatar: avatarUrl,
              badgeText: String(newProfile.badgeText),
            },
          }));
        } else {
          const data = snap.data() as Partial<UserProfile>;
          const storedRole: UserRole =
            data.role && ['citizen', 'officer', 'field_worker', 'admin'].includes(data.role)
              ? data.role
              : adminFlag
              ? 'admin'
              : 'citizen';
          setRole(storedRole);
          setProfiles((prev) => ({
            ...prev,
            [storedRole]: {
              ...prev[storedRole],
              name: data.name || displayName,
              title: data.title || prev[storedRole].title,
              email: data.email || emailVal,
              phone: data.phone ?? prev[storedRole].phone,
              address: data.address ?? prev[storedRole].address,
              wardOrDept: data.wardOrDept ?? prev[storedRole].wardOrDept,
              avatar: data.avatar || avatarUrl,
              badgeText: data.badgeText || prev[storedRole].badgeText,
            },
          }));
        }
      } catch (error) {
        if (isPermissionDeniedError(error)) {
          showToast('Signed in, but profile sync was blocked by security rules.', 'warning');
        } else {
          try {
            handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
          } catch (structured) {
            setFatalError(structured instanceof Error ? structured : new Error(String(structured)));
          }
        }
      }

      // Check one-time seed sentinel for admins
      try {
        const sentinelSnap = await getDoc(doc(db, 'meta', 'seed_v1'));
        setIsSeededInCloud(sentinelSnap.exists());
      } catch (err) {
        if (!isPermissionDeniedError(err)) {
          console.error('Seed sentinel check failed:', err);
        }
        setIsSeededInCloud(true);
      }

      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Bounded live listeners for complaints, notifications, and activities
  useEffect(() => {
    if (!authReady || !authUser) return;
    const uid = authUser.uid;

    const complaintsPath = 'complaints';
    const complaintsQuery = query(
      collection(db, complaintsPath),
      where('isPublic', '==', true),
      limit(50)
    );
    const unsubComplaints = onSnapshot(
      complaintsQuery,
      (snapshot) => {
        const rows: (Complaint & { _sortTs: number })[] = [];
        const ids: string[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as Record<string, unknown>;
          ids.push(d.id);
          rows.push({
            id: String(data.id ?? d.id),
            ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
            isPublic: Boolean(data.isPublic ?? true),
            title: String(data.title ?? ''),
            shortTitle: typeof data.shortTitle === 'string' ? data.shortTitle : undefined,
            category: (data.category as IssueCategory) ?? 'Roads & Potholes',
            description: String(data.description ?? ''),
            location: String(data.location ?? ''),
            ward: String(data.ward ?? 'Ward 4'),
            distance: typeof data.distance === 'string' ? data.distance : undefined,
            citizenName: String(data.citizenName ?? 'Resident'),
            citizenEmail: '',
            priority: (data.priority as ComplaintPriority) ?? 'Medium',
            status: (data.status as ComplaintStatus) ?? 'Pending',
            dateReported: String(data.dateReported ?? ''),
            dateUpdated: String(data.dateUpdated ?? ''),
            reportedAgo: String(data.reportedAgo ?? ''),
            department: String(data.department ?? ''),
            assignedOfficer: String(data.assignedOfficer ?? 'Pending Assignment'),
            assignedWorker: String(data.assignedWorker ?? 'Unassigned'),
            deadline: String(data.deadline ?? ''),
            progress: Number(data.progress ?? 0),
            instructions: typeof data.instructions === 'string' ? data.instructions : undefined,
            affectedCount: Number(data.affectedCount ?? 0),
            beforePhoto: typeof data.beforePhoto === 'string' ? data.beforePhoto : undefined,
            afterPhoto: typeof data.afterPhoto === 'string' ? data.afterPhoto : undefined,
            rating: typeof data.rating === 'number' ? data.rating : undefined,
            ratingComment: typeof data.ratingComment === 'string' ? data.ratingComment : undefined,
            mapX: Number(data.mapX ?? 50),
            mapY: Number(data.mapY ?? 50),
            overdueBy: typeof data.overdueBy === 'string' ? data.overdueBy : undefined,
            timeline: Array.isArray(data.timeline) ? (data.timeline as TimelineStep[]) : [],
            comments: [],
            _sortTs: getTimestampMillis(data.createdAt),
          });
        });
        rows.sort((a, b) => b._sortTs - a._sortTs);
        setCloudComplaintIds(ids);
        setComplaints(rows.map(({ _sortTs: _ignored, ...rest }) => rest));
        if (rows.length > 0) {
          setSelectedComplaintId((prev) => (ids.includes(prev) ? prev : rows[0].id));
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, complaintsPath);
        } catch (structured) {
          setFatalError(structured instanceof Error ? structured : new Error(String(structured)));
        }
      }
    );

    const notifPath = 'notifications';
    const notifQuery = query(
      collection(db, notifPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubNotifications = onSnapshot(
      notifQuery,
      (snapshot) => {
        const rows: (NotificationItem & { _sortTs: number })[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as Record<string, unknown>;
          rows.push({
            id: String(data.id ?? d.id),
            title: String(data.title ?? ''),
            complaintId: typeof data.complaintId === 'string' ? data.complaintId : undefined,
            message: String(data.message ?? ''),
            timestamp: String(data.timestamp ?? ''),
            read: Boolean(data.read),
            type: (data.type as NotificationItem['type']) ?? 'info',
            _sortTs: getTimestampMillis(data.createdAt),
          });
        });
        rows.sort((a, b) => b._sortTs - a._sortTs);
        setNotifications(rows.map(({ _sortTs: _ignored, ...rest }) => rest));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, notifPath);
        } catch (structured) {
          setFatalError(structured instanceof Error ? structured : new Error(String(structured)));
        }
      }
    );

    const activitiesPath = 'activities';
    const activitiesQuery = query(
      collection(db, activitiesPath),
      where('isPublic', '==', true),
      limit(20)
    );
    const unsubActivities = onSnapshot(
      activitiesQuery,
      (snapshot) => {
        const rows: (ActivityItem & { _sortTs: number })[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as Record<string, unknown>;
          rows.push({
            id: String(data.id ?? d.id),
            actor: String(data.actor ?? ''),
            action: String(data.action ?? ''),
            complaintId: typeof data.complaintId === 'string' ? data.complaintId : undefined,
            timestamp: String(data.timestamp ?? ''),
            type: (data.type as ActivityItem['type']) ?? 'submitted',
            _sortTs: getTimestampMillis(data.createdAt),
          });
        });
        rows.sort((a, b) => b._sortTs - a._sortTs);
        setActivities(rows.map(({ _sortTs: _ignored, ...rest }) => rest));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, activitiesPath);
        } catch (structured) {
          setFatalError(structured instanceof Error ? structured : new Error(String(structured)));
        }
      }
    );

    return () => {
      unsubComplaints();
      unsubNotifications();
      unsubActivities();
    };
  }, [authReady, authUser]);

  // Bounded live listener for comments of the currently selected complaint
  useEffect(() => {
    if (!authReady || !authUser || !selectedComplaintId) return;
    if (!cloudComplaintIds.includes(selectedComplaintId)) return;

    const commentsPath = `complaints/${selectedComplaintId}/comments`;
    const commentsQuery = query(collection(db, commentsPath), limit(50));
    const unsub = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const rows: (CommentItem & { _sortTs: number })[] = [];
        snapshot.forEach((d) => {
          const data = d.data() as Record<string, unknown>;
          rows.push({
            id: String(data.id ?? d.id),
            author: String(data.author ?? ''),
            role: String(data.role ?? ''),
            timestamp: String(data.timestamp ?? ''),
            text: String(data.text ?? ''),
            _sortTs: getTimestampMillis(data.createdAt),
          });
        });
        rows.sort((a, b) => a._sortTs - b._sortTs);
        setCommentsByComplaintId((prev) => ({
          ...prev,
          [selectedComplaintId]: rows.map(({ _sortTs: _ignored, ...rest }) => rest),
        }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, commentsPath);
        } catch (structured) {
          setFatalError(structured instanceof Error ? structured : new Error(String(structured)));
        }
      }
    );
    return unsub;
  }, [authReady, authUser, selectedComplaintId, cloudComplaintIds]);

  // Notify admin once if cloud database has not been seeded yet
  useEffect(() => {
    if (authReady && authUser && isAdminUser && !isSeededInCloud && !autoPromptedSeedRef.current) {
      autoPromptedSeedRef.current = true;
      showToast('Connected to Cloud Firestore. Use "Load Sample Data" in Profile to populate starter issues.', 'info');
    }
  }, [authReady, authUser, isAdminUser, isSeededInCloud]);

  const mergedComplaints = useMemo(() => {
    if (!isCloudMode) return complaints;
    return complaints.map((c) =>
      commentsByComplaintId[c.id] ? { ...c, comments: commentsByComplaintId[c.id] } : c
    );
  }, [isCloudMode, complaints, commentsByComplaintId]);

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

  const signInWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const isAdmin =
        cred.user.emailVerified &&
        cred.user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      const target = getDefaultDashboardForRole(isAdmin ? 'admin' : 'citizen');
      navigate(target);
      showToast(
        `Signed in with Google as ${cred.user.displayName || cred.user.email}`,
        'success'
      );
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      showToast(
        error instanceof Error ? error.message : 'Google sign-in could not be completed.',
        'error'
      );
    }
  };

  const seedSampleData = async () => {
    if (!authUser || !isAdminUser) {
      showToast('Administrator sign-in is required to seed sample civic data.', 'warning');
      return;
    }
    if (isSeeding) return;
    setIsSeeding(true);
    try {
      const sentinelRef = doc(db, 'meta', 'seed_v1');
      const sentinelSnap = await getDoc(sentinelRef);
      if (sentinelSnap.exists()) {
        setIsSeededInCloud(true);
        showToast('Sample civic data is already loaded in Cloud Firestore.', 'info');
        setIsSeeding(false);
        return;
      }

      const batch = writeBatch(db);
      batch.set(sentinelRef, {
        seededBy: sanitizeId(authUser.uid),
        seededAt: serverTimestamp(),
      });

      for (const item of INITIAL_COMPLAINTS) {
        const complaintId = sanitizeId(item.id);
        batch.set(
          doc(db, 'complaints', complaintId),
          buildComplaintFirestorePayload(item, authUser.uid, true)
        );
        for (const cm of item.comments) {
          const commentId = sanitizeId(cm.id);
          batch.set(doc(db, 'complaints', complaintId, 'comments', commentId), {
            id: commentId,
            ownerId: sanitizeId(authUser.uid),
            author: clampText(cm.author, LIMITS.name, 'Resident'),
            role: clampText(cm.role, LIMITS.roleLabel, 'Citizen'),
            timestamp: clampText(cm.timestamp, LIMITS.timestamp, formatNowDate()),
            text: clampText(cm.text, LIMITS.commentText),
            createdAt: serverTimestamp(),
          });
        }
      }

      for (const notif of INITIAL_NOTIFICATIONS) {
        const notifId = sanitizeId(notif.id);
        batch.set(
          doc(db, 'notifications', notifId),
          stripUndefined({
            id: notifId,
            ownerId: sanitizeId(authUser.uid),
            title: clampText(notif.title, LIMITS.notifTitle),
            complaintId: notif.complaintId ? sanitizeId(notif.complaintId) : undefined,
            message: clampText(notif.message, LIMITS.notifMessage),
            timestamp: clampText(notif.timestamp, LIMITS.timestamp),
            read: Boolean(notif.read),
            type: notif.type,
            createdAt: serverTimestamp(),
          })
        );
      }

      for (const act of INITIAL_ACTIVITIES) {
        const actId = sanitizeId(act.id);
        batch.set(
          doc(db, 'activities', actId),
          stripUndefined({
            id: actId,
            ownerId: sanitizeId(authUser.uid),
            isPublic: true,
            actor: clampText(act.actor, LIMITS.name),
            action: clampText(act.action, LIMITS.activityAction),
            complaintId: act.complaintId ? sanitizeId(act.complaintId) : undefined,
            timestamp: clampText(act.timestamp, LIMITS.timestamp),
            type: act.type,
            createdAt: serverTimestamp(),
          })
        );
      }

      await batch.commit();
      setIsSeededInCloud(true);
      showToast('Loaded 9 sample civic complaints into Cloud Firestore.', 'success');
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        showToast('Permission denied while seeding sample data.', 'error');
      } else {
        handleFirestoreError(error, OperationType.WRITE, 'meta/seed_v1');
      }
    } finally {
      setIsSeeding(false);
    }
  };

  const signInAsRole = (nextRole: UserRole, email?: string, fullName?: string) => {
    setRole(nextRole);
    if (!isCloudMode && (fullName || email)) {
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
    showToast(
      isCloudMode
        ? `Switched workspace view to ${nextRole.replace('_', ' ')}`
        : `Previewing as ${fullName || profiles[nextRole].name} (local preview)`,
      'info'
    );
  };

  const switchRoleProfile = (nextRole: UserRole) => {
    setRole(nextRole);
    showToast(`Switched active workspace view to ${nextRole.replace('_', ' ')}`, 'info');
  };

  const logout = () => {
    if (authUser) {
      void firebaseSignOut(auth);
    }
    navigate('landing');
    showToast('Signed out of CivicTrack portal.', 'info');
  };

  const requireAdminForCloudWorkflow = (): boolean => {
    if (isCloudMode && !isAdminUser) {
      showToast('Administrator privileges are required to update this workflow in Firestore.', 'warning');
      return false;
    }
    return true;
  };

  const addNotification = (item: Omit<NotificationItem, 'id' | 'read'>) => {
    const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const next: NotificationItem = { ...item, id, read: false };
    if (!isCloudMode || !authUser) {
      setNotifications((prev) => [next, ...prev]);
      return;
    }
    const payload = stripUndefined({
      id: sanitizeId(id),
      ownerId: sanitizeId(authUser.uid),
      title: clampText(item.title, LIMITS.notifTitle),
      complaintId: item.complaintId ? sanitizeId(item.complaintId) : undefined,
      message: clampText(item.message, LIMITS.notifMessage),
      timestamp: clampText(item.timestamp, LIMITS.timestamp, 'Just now'),
      read: false,
      type: item.type,
      createdAt: serverTimestamp(),
    });
    void setDoc(doc(db, 'notifications', sanitizeId(id)), payload).catch((error) => {
      if (!isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.CREATE, `notifications/${id}`);
      }
    });
  };

  const addActivity = (
    actor: string,
    action: string,
    complaintId?: string,
    type: ActivityItem['type'] = 'submitted'
  ) => {
    const id = `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const next: ActivityItem = { id, actor, action, complaintId, timestamp: 'Just now', type };
    if (!isCloudMode || !authUser) {
      setActivities((prev) => [next, ...prev.slice(0, 7)]);
      return;
    }
    const payload = stripUndefined({
      id: sanitizeId(id),
      ownerId: sanitizeId(authUser.uid),
      isPublic: true,
      actor: clampText(actor, LIMITS.name),
      action: clampText(action, LIMITS.activityAction),
      complaintId: complaintId ? sanitizeId(complaintId) : undefined,
      timestamp: 'Just now',
      type,
      createdAt: serverTimestamp(),
    });
    void setDoc(doc(db, 'activities', sanitizeId(id)), payload).catch((error) => {
      if (!isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.CREATE, `activities/${id}`);
      }
    });
  };

  const toggleAffected = (complaintId: string) => {
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const already = affectedByUser.includes(complaintId);
    const nextCount = Math.max(0, target.affectedCount + (already ? -1 : 1));
    if (nextCount === target.affectedCount) return;

    if (isCloudMode && authUser) {
      if (target.status === 'Closed' || target.status === 'Rejected') {
        if (!isAdminUser) {
          showToast('Closed or rejected complaints cannot be modified.', 'warning');
          return;
        }
      }
      setAffectedByUser((prev) =>
        already ? prev.filter((id) => id !== complaintId) : [...prev, complaintId]
      );
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        affectedCount: nextCount,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        setAffectedByUser((prev) =>
          already ? [...prev, complaintId] : prev.filter((id) => id !== complaintId)
        );
        if (isPermissionDeniedError(error)) {
          showToast('Could not update upvote due to permission restrictions.', 'warning');
        } else {
          handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`);
        }
      });
      showToast(
        already ? `Removed your upvote from ${complaintId}.` : `Marked yourself also affected on ${complaintId}.`,
        'info'
      );
      return;
    }

    setAffectedByUser((prev) =>
      already ? prev.filter((id) => id !== complaintId) : [...prev, complaintId]
    );
    setComplaints((prev) =>
      prev.map((c) => (c.id === complaintId ? { ...c, affectedCount: nextCount } : c))
    );
    showToast(
      already ? `Removed your upvote from ${complaintId}.` : `Marked yourself also affected on ${complaintId}.`,
      'info'
    );
  };

  const createComplaint = (payload: NewComplaintPayload): Complaint => {
    const uniqueSuffix = isCloudMode
      ? String(Date.now()).slice(-6)
      : String(423 + complaints.length - INITIAL_COMPLAINTS.length).padStart(4, '0');
    const newId = `CT-2026-${uniqueSuffix}`;
    const today = formatNowDate();
    const nowTime = formatNowTime();
    const activeCitizen = profiles[role] || profiles.citizen;

    const deptMap: Record<IssueCategory, string> = {
      'Roads & Potholes': 'Public Works (Roads)',
      'Drainage Problems': 'Public Works (Roads)',
      'Water Leakage': 'Water & Sanitation',
      'Garbage Accumulation': 'Water & Sanitation',
      'Broken Streetlights': 'Electrical Grid & Lighting',
      'Electricity Infrastructure': 'Electrical Grid & Lighting',
      'Environmental Pollution': 'Environmental Protection',
    };

    const firstPhoto = payload.photos[0];
    const safePhoto =
      firstPhoto && isValidPhotoUrlOrDataUrl(firstPhoto, LIMITS.photo)
        ? firstPhoto
        : IMAGES.potholeBefore;

    const newComplaint: Complaint = {
      id: newId,
      ownerId: authUser?.uid,
      isPublic: true,
      title: clampText(payload.title, LIMITS.title),
      category: payload.category,
      description: clampText(payload.description, LIMITS.description),
      location: clampText(payload.location, LIMITS.location),
      ward: 'Ward 4',
      distance: '180m away',
      citizenName: clampText(activeCitizen.name, LIMITS.name, 'Resident'),
      citizenEmail: isCloudMode ? '' : activeCitizen.email,
      priority: payload.priority,
      status: 'Pending',
      dateReported: today,
      dateUpdated: today,
      department: deptMap[payload.category],
      assignedOfficer: 'Pending Assignment',
      assignedWorker: 'Unassigned',
      deadline: '2026-12-21T17:00',
      progress: 0,
      affectedCount: 1,
      beforePhoto: safePhoto,
      mapX: clampNumber(payload.mapX, 0, 100),
      mapY: clampNumber(payload.mapY, 0, 100),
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

    setDraftIssue(null);
    setSelectedComplaintId(newId);

    if (isCloudMode && authUser) {
      const firestoreData = buildComplaintFirestorePayload(newComplaint, authUser.uid, true);
      void setDoc(doc(db, 'complaints', sanitizeId(newId)), firestoreData)
        .then(() => {
          addNotification({
            title: `Report Submitted • ${newId}`,
            complaintId: newId,
            message: `Your report "${newComplaint.title}" has been submitted for verification.`,
            timestamp: 'Just now',
            type: 'verified',
          });
          addActivity(activeCitizen.name, `submitted new report ${newId}.`, newId, 'submitted');
          showToast(`Complaint ${newId} saved to Cloud Firestore.`);
        })
        .catch((error) => {
          if (isPermissionDeniedError(error)) {
            showToast('Verified Google account required to submit reports.', 'error');
          } else {
            handleFirestoreError(error, OperationType.CREATE, `complaints/${newId}`);
          }
        });
      return newComplaint;
    }

    setComplaints((prev) => [newComplaint, ...prev]);
    addNotification({
      title: `Report Submitted • ${newId}`,
      complaintId: newId,
      message: `Your report "${payload.title}" has been submitted for verification.`,
      timestamp: 'Just now',
      type: 'verified',
    });
    addActivity(activeCitizen.name, `submitted new report ${newId}.`, newId, 'submitted');
    showToast(`Complaint ${newId} submitted (local preview).`);
    return newComplaint;
  };

  const saveDraft = (draft: DraftIssue) => {
    setDraftIssue(draft);
    showToast('Draft saved locally.', 'info');
  };

  const clearDraft = () => setDraftIssue(null);

  const addComment = (complaintId: string, text: string) => {
    const trimmed = clampText(text, LIMITS.commentText);
    if (!trimmed) return;
    const actor = profiles[role];
    const commentId = `c-${Date.now()}`;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;

    if (isCloudMode && authUser) {
      const path = `complaints/${sanitizeId(complaintId)}/comments/${commentId}`;
      void setDoc(doc(db, path), {
        id: commentId,
        ownerId: sanitizeId(authUser.uid),
        author: clampText(actor.name, LIMITS.name, 'Resident'),
        role: clampText(actor.title, LIMITS.roleLabel, 'Citizen'),
        timestamp: clampText(stamp, LIMITS.timestamp),
        text: trimmed,
        createdAt: serverTimestamp(),
      })
        .then(() => showToast('Comment posted.'))
        .catch((error) => {
          if (isPermissionDeniedError(error)) {
            showToast('Permission denied while posting comment.', 'warning');
          } else {
            handleFirestoreError(error, OperationType.CREATE, path);
          }
        });
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              dateUpdated: formatNowDate(),
              comments: [
                ...c.comments,
                {
                  id: commentId,
                  author: actor.name,
                  role: actor.title,
                  timestamp: stamp,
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
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((step) =>
        step.step === 8
          ? { ...step, label: 'Closed (Citizen Rated)', timestamp: stamp, completed: true }
          : step
      )
    );
    const safeRating = clampNumber(rating, 1, 5);

    if (isCloudMode && authUser) {
      const isOwner = target.ownerId === authUser.uid;
      if (!isAdminUser && (!isOwner || target.status !== 'Resolved')) {
        showToast('Only the reporter of a resolved complaint (or an admin) can submit a final rating.', 'warning');
        return;
      }
      const patch = stripUndefined({
        status: 'Closed' as ComplaintStatus,
        rating: safeRating,
        ratingComment: note ? clampText(note, LIMITS.ratingComment) : undefined,
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      });
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), patch)
        .then(() => showToast(`Thank you! ${safeRating}-star feedback submitted for ${complaintId}.`))
        .catch((error) => {
          if (isPermissionDeniedError(error)) {
            showToast('Permission denied while saving rating.', 'warning');
          } else {
            handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`);
          }
        });
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              status: 'Closed' as ComplaintStatus,
              rating: safeRating,
              ratingComment: note,
              dateUpdated: formatNowDate(),
              timeline: nextTimeline,
            }
      )
    );
    showToast(`Thank you! ${safeRating}-star feedback submitted for ${complaintId}.`);
  };

  const reopenComplaint = (complaintId: string) => {
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((step) => {
        if (step.step === 7 || step.step === 8) {
          return { ...step, completed: false, timestamp: 'Reopened' };
        }
        if (step.step === 6) {
          return { ...step, completed: true, timestamp: stamp };
        }
        return step;
      })
    );

    if (isCloudMode && authUser) {
      const isOwner = target.ownerId === authUser.uid;
      if (!isAdminUser && (!isOwner || target.status !== 'Resolved')) {
        showToast('Only the reporter of a resolved complaint (or an admin) can reopen it.', 'warning');
        return;
      }
      const nextStatus: ComplaintStatus = isAdminUser ? 'In Progress' : 'Pending';
      const nextProgress = isAdminUser ? 65 : 0;
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: nextStatus,
        progress: nextProgress,
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      })
        .then(() => {
          addNotification({
            title: `Complaint Reopened • ${complaintId}`,
            complaintId,
            message: `${profiles[role].name} reopened ${complaintId} for follow-up inspection.`,
            timestamp: 'Just now',
            type: 'overdue',
          });
          showToast(`Complaint ${complaintId} reopened for review.`, 'warning');
        })
        .catch((error) => {
          if (isPermissionDeniedError(error)) {
            showToast('Permission denied while reopening complaint.', 'warning');
          } else {
            handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`);
          }
        });
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              status: 'In Progress' as ComplaintStatus,
              progress: 65,
              dateUpdated: formatNowDate(),
              timeline: nextTimeline,
            }
      )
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
    if (!requireAdminForCloudWorkflow()) return;
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((s) =>
        s.step <= 4
          ? {
              ...s,
              completed: true,
              timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp,
              label: s.step === 4 ? `Assigned (${department.split(' ')[0]})` : s.label,
            }
          : s
      )
    );

    if (isCloudMode) {
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: 'Assigned' as ComplaintStatus,
        department: clampText(department, LIMITS.wardOrDept),
        assignedOfficer: clampText(officer, LIMITS.name),
        deadline: clampText(deadline, LIMITS.deadline),
        progress: Math.max(target.progress, 40),
        overdueBy: deleteField(),
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      })
        .then(() => {
          addNotification({
            title: `Verified & Assigned • ${complaintId}`,
            complaintId,
            message: `Routed to ${department} (${officer}).`,
            timestamp: 'Just now',
            type: 'assigned',
          });
          addActivity(officer, `was assigned report ${complaintId} (${department}).`, complaintId, 'assigned');
          showToast(`${complaintId} verified and dispatched to ${officer}.`);
        })
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              status: 'Assigned' as ComplaintStatus,
              department,
              assignedOfficer: officer,
              deadline,
              progress: Math.max(c.progress, 40),
              overdueBy: undefined,
              dateUpdated: formatNowDate(),
              timeline: nextTimeline,
            }
      )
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
    if (!requireAdminForCloudWorkflow()) return;
    if (isCloudMode) {
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: 'Rejected' as ComplaintStatus,
        progress: 0,
        overdueBy: deleteField(),
        dateUpdated: formatNowDate(),
        updatedAt: serverTimestamp(),
      })
        .then(() => showToast(`Complaint ${complaintId} marked as Rejected.`, 'warning'))
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }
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
    if (!requireAdminForCloudWorkflow()) return;
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((s) =>
        s.step <= 4 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
      )
    );

    if (isCloudMode) {
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: 'Assigned' as ComplaintStatus,
        assignedWorker: clampText(worker, LIMITS.title),
        deadline: clampText(deadline, LIMITS.deadline),
        instructions: clampText(instructions, LIMITS.instructions),
        progress: Math.max(target.progress, 45),
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      })
        .then(() => {
          addNotification({
            title: `New Task Assignment • ${complaintId}`,
            complaintId,
            message: `${profiles.officer.name} assigned ${complaintId} to ${worker}.`,
            timestamp: 'Just now',
            type: 'assigned',
          });
          addActivity(`Officer ${profiles.officer.name}`, `dispatched ${complaintId} to ${worker.split('—')[0].trim()}.`, complaintId, 'assigned');
          showToast(`Dispatched ${worker.split('—')[0].trim()} to ${complaintId}.`);
        })
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              status: 'Assigned' as ComplaintStatus,
              assignedWorker: worker,
              deadline,
              instructions,
              progress: Math.max(c.progress, 45),
              dateUpdated: formatNowDate(),
              timeline: nextTimeline,
            }
      )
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
    if (!requireAdminForCloudWorkflow()) return;
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((s) =>
        s.step <= 5 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
      )
    );

    if (isCloudMode) {
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: 'In Progress' as ComplaintStatus,
        progress: Math.max(target.progress, 55),
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      })
        .then(() => showToast(`Accepted task ${complaintId}. Status set to In Progress.`))
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              status: 'In Progress' as ComplaintStatus,
              progress: Math.max(c.progress, 55),
              dateUpdated: formatNowDate(),
              timeline: nextTimeline,
            }
      )
    );
    showToast(`Accepted task ${complaintId}. Status set to In Progress.`);
  };

  const updateTaskProgress = (complaintId: string, progress: number, note: string) => {
    if (!requireAdminForCloudWorkflow()) return;
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const safeProgress = clampNumber(progress, 0, 100);
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((s) =>
        s.step <= 6 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
      )
    );

    if (isCloudMode && authUser) {
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: safeProgress >= 100 ? ('Resolved' as ComplaintStatus) : ('In Progress' as ComplaintStatus),
        progress: safeProgress,
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      })
        .then(() => {
          if (note.trim()) {
            addComment(complaintId, `[Progress ${safeProgress}%] ${note.trim()}`);
          }
          showToast(`Updated ${complaintId} progress to ${safeProgress}%.`);
        })
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const nextComments = note.trim()
          ? [
              ...c.comments,
              {
                id: `c-${Date.now()}`,
                author: profiles.field_worker.name,
                role: 'Field Worker',
                timestamp: stamp,
                text: `[Progress ${safeProgress}%] ${note.trim()}`,
              },
            ]
          : c.comments;
        return {
          ...c,
          status: safeProgress >= 100 ? ('Resolved' as ComplaintStatus) : ('In Progress' as ComplaintStatus),
          progress: safeProgress,
          comments: nextComments,
          dateUpdated: formatNowDate(),
          timeline: nextTimeline,
        };
      })
    );
    showToast(`Updated ${complaintId} progress to ${safeProgress}%.`);
  };

  const uploadTaskPhoto = (complaintId: string, kind: 'before' | 'after', dataUrl: string) => {
    if (!requireAdminForCloudWorkflow()) return;
    if (!isValidPhotoUrlOrDataUrl(dataUrl, LIMITS.photo)) {
      showToast('Compressed image exceeds storage limit. Please pick a smaller image.', 'warning');
      return;
    }

    if (isCloudMode) {
      const patch =
        kind === 'before'
          ? { beforePhoto: dataUrl, dateUpdated: formatNowDate(), updatedAt: serverTimestamp() }
          : { afterPhoto: dataUrl, dateUpdated: formatNowDate(), updatedAt: serverTimestamp() };
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), patch)
        .then(() => showToast(`Uploaded ${kind} repair photo for ${complaintId}.`))
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }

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
    if (!requireAdminForCloudWorkflow()) return;
    const target = mergedComplaints.find((c) => c.id === complaintId);
    if (!target) return;
    const stamp = `${formatNowDate()}, ${formatNowTime()}`;
    const nextTimeline = sanitizeTimeline(
      target.timeline.map((s) =>
        s.step <= 7 ? { ...s, completed: true, timestamp: s.timestamp === 'Pending' ? stamp : s.timestamp } : s
      )
    );

    if (isCloudMode) {
      void updateDoc(doc(db, 'complaints', sanitizeId(complaintId)), {
        status: 'Resolved' as ComplaintStatus,
        progress: 100,
        afterPhoto: target.afterPhoto || IMAGES.potholeAfter,
        overdueBy: deleteField(),
        dateUpdated: formatNowDate(),
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      })
        .then(() => {
          addNotification({
            title: `Resolution Notification • ${complaintId}`,
            complaintId,
            message: `${profiles.field_worker.name} marked ${complaintId} as Resolved with completion verification.`,
            timestamp: 'Just now',
            type: 'resolved',
          });
          addActivity('Field Crew #2', `marked ${complaintId} as Resolved.`, complaintId, 'resolved');
          showToast(`${complaintId} marked as Resolved!`);
        })
        .catch((error) => handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`));
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              status: 'Resolved' as ComplaintStatus,
              progress: 100,
              afterPhoto: c.afterPhoto || IMAGES.potholeAfter,
              overdueBy: undefined,
              dateUpdated: formatNowDate(),
              timeline: nextTimeline,
            }
      )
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
    if (isCloudMode && authUser) {
      void updateDoc(doc(db, 'notifications', sanitizeId(id)), { read: true }).catch((error) => {
        if (!isPermissionDeniedError(error)) {
          handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
        }
      });
      return;
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    if (isCloudMode && authUser) {
      const unread = notifications.filter((n) => !n.read);
      if (unread.length === 0) return;
      const batch = writeBatch(db);
      for (const n of unread) {
        batch.update(doc(db, 'notifications', sanitizeId(n.id)), { read: true });
      }
      void batch
        .commit()
        .then(() => showToast('All notifications marked as read.', 'info'))
        .catch((error) => handleFirestoreError(error, OperationType.WRITE, 'notifications'));
      return;
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  };

  const updateProfile = (targetRole: UserRole, patch: Partial<UserProfile>) => {
    setProfiles((prev) => ({
      ...prev,
      [targetRole]: { ...prev[targetRole], ...patch },
    }));

    if (isCloudMode && authUser) {
      const allowedPatch = stripUndefined({
        name: patch.name !== undefined ? clampText(patch.name, LIMITS.name) : undefined,
        title: patch.title !== undefined ? clampText(patch.title, LIMITS.name) : undefined,
        phone: patch.phone !== undefined ? clampText(patch.phone, LIMITS.phone) : undefined,
        address: patch.address !== undefined ? clampText(patch.address, LIMITS.address) : undefined,
        wardOrDept:
          patch.wardOrDept !== undefined ? clampText(patch.wardOrDept, LIMITS.wardOrDept) : undefined,
        avatar:
          patch.avatar !== undefined && isValidPhotoUrlOrDataUrl(patch.avatar, LIMITS.avatar)
            ? patch.avatar
            : undefined,
        badgeText:
          patch.badgeText !== undefined ? clampText(patch.badgeText, LIMITS.badgeText) : undefined,
        updatedAt: serverTimestamp(),
      });
      void updateDoc(doc(db, 'users', authUser.uid), allowedPatch)
        .then(() => showToast('Profile changes saved to Cloud Firestore.'))
        .catch((error) => {
          if (isPermissionDeniedError(error)) {
            showToast('Permission denied while saving profile.', 'warning');
          } else {
            handleFirestoreError(error, OperationType.UPDATE, `users/${authUser.uid}`);
          }
        });
      return;
    }

    showToast('Profile changes saved locally.');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pendingCount = mergedComplaints.filter(
    (c) => c.status === 'Pending' || c.status === 'Under Verification'
  ).length;

  return (
    <CivicContext.Provider
      value={{
        view,
        role,
        activeProfile: profiles[role],
        profiles,
        complaints: mergedComplaints,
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
        authReady,
        authUser,
        isAdminUser,
        isCloudMode,
        isSeededInCloud,
        isSeeding,
        navigate,
        setAdminSection,
        setOfficerSection,
        setWorkerSection,
        signInWithGoogle,
        seedSampleData,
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
