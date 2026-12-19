export type UserRole = 'citizen' | 'admin' | 'officer' | 'field_worker';

export type ComplaintStatus =
  | 'Pending'
  | 'Under Verification'
  | 'Verified'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed'
  | 'Rejected';

export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type IssueCategory =
  | 'Roads & Potholes'
  | 'Garbage Accumulation'
  | 'Water Leakage'
  | 'Drainage Problems'
  | 'Broken Streetlights'
  | 'Electricity Infrastructure'
  | 'Environmental Pollution';

export type AppView =
  | 'landing'
  | 'auth'
  | 'citizen-dashboard'
  | 'report-issue'
  | 'my-complaints'
  | 'complaint-details'
  | 'community-map'
  | 'notifications'
  | 'profile'
  | 'admin-dashboard'
  | 'complaint-management'
  | 'officer-dashboard'
  | 'field-worker-dashboard';

export interface TimelineStep {
  step: number;
  label: string;
  timestamp: string;
  completed: boolean;
  note?: string;
}

export interface CommentItem {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  text: string;
}

export interface Complaint {
  id: string;
  ownerId?: string;
  isPublic?: boolean;
  title: string;
  shortTitle?: string;
  category: IssueCategory;
  description: string;
  location: string;
  ward: string;
  distance?: string;
  citizenName: string;
  citizenEmail: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  dateReported: string;
  dateUpdated: string;
  department: string;
  assignedOfficer: string;
  assignedWorker: string;
  deadline: string;
  progress: number;
  instructions?: string;
  affectedCount: number;
  beforePhoto?: string;
  afterPhoto?: string;
  rating?: number;
  ratingComment?: string;
  mapX: number; // percentage 0-100 on SVG city map
  mapY: number; // percentage 0-100 on SVG city map
  overdueBy?: string;
  timeline: TimelineStep[];
  comments: CommentItem[];
  reportedAgo: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  complaintId?: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'resolved' | 'assigned' | 'overdue' | 'verified' | 'info';
}

export interface UserProfile {
  uid?: string;
  role: UserRole;
  name: string;
  title: string;
  email: string;
  phone: string;
  address: string;
  wardOrDept: string;
  avatar: string;
  badgeText: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  complaintId?: string;
  detail?: string;
  timestamp: string;
  type: 'resolved' | 'assigned' | 'submitted' | 'verified';
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface DraftIssue {
  title: string;
  category: IssueCategory;
  priority: ComplaintPriority;
  description: string;
  location: string;
  photos: string[];
  pinX: number;
  pinY: number;
}
