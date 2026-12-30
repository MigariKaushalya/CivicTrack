export type UserRole = 'user' | 'officer' | 'admin';

export type ReportStatus = 'Submitted' | 'In Progress' | 'Resolved' | 'Rejected';

export type AppPage =
  | 'home'
  | 'about'
  | 'contact'
  | 'track'
  | 'report'
  | 'login'
  | 'register'
  | 'user-dashboard'
  | 'officer-dashboard'
  | 'admin-dashboard'
  | 'xampp-guide';

export interface SafeUser {
  id: number;
  uid: string | null;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
  department: string;
  createdAt: string;
}

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive?: boolean;
  reportCount?: number;
}

export interface PublicStats {
  total: number;
  submitted: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  pending: number;
  totalUsers: number;
}

export interface StatusHistoryItem {
  id: number;
  status: ReportStatus;
  remarks: string;
  changedByName: string;
  createdAt: string;
}

export interface ReportReplyItem {
  id: number;
  senderName: string;
  senderRole: UserRole;
  message: string;
  isReadByOwner?: boolean;
  createdAt: string;
}

export interface ReportNotificationItem {
  id: number;
  reportId: number;
  referenceNo: string;
  reportTitle: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  isReadByOwner: boolean;
  createdAt: string;
}

export interface ReportSummary {
  id: number;
  referenceNo: string;
  userId?: number | null;
  reporterName?: string | null;
  reporterEmail?: string | null;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  title: string;
  description: string;
  location: string;
  district: string;
  status: ReportStatus;
  officerRemarks: string;
  hasPhoto?: boolean;
  replyCount?: number;
  unreadReplyCount?: number;
  latestReplyMessage?: string | null;
  latestReplySender?: string | null;
  latestReplyAt?: string | null;
  assignedOfficerId?: number | null;
  assignedOfficerName?: string | null;
  assignedOfficerDepartment?: string | null;
  assignmentNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportDetail extends ReportSummary {
  photoData?: string | null;
  photoName?: string | null;
  reporterPhone?: string | null;
  history: StatusHistoryItem[];
  replies?: ReportReplyItem[];
  assignedOfficer?: {
    officerName: string;
    department: string;
    assignedAt: string;
  } | null;
  activeAssignment?: {
    officerId: number;
    officerName: string;
    department: string;
    notes: string;
    assignedAt: string;
  } | null;
}

export interface ContactMessageItem {
  id: number;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const DISTRICTS = [
  'Central District',
  'North District',
  'South District',
  'East District',
  'West District',
  'Harbour Ward',
  'University Quarter',
  'Other',
];

export const CATEGORY_IMAGES: Record<string, string> = {
  'road-damage-potholes': '/src/assets/images/sl_road_repair_1798528269792.jpg',
  'damaged-streetlights': '/src/assets/images/sl_streetlight_dusk_1798528270246.jpg',
  'blocked-drains': '/src/assets/images/sl_blocked_drains_1798529980032.jpg',
  'water-leakage': '/src/assets/images/sl_water_leakage_1798529980871.jpg',
  'garbage-collection': '/src/assets/images/sl_garbage_collection_1798529979627.jpg',
  'other-public-issues': '/src/assets/images/sl_other_public_issues_1798529979801.jpg',
};

export const HERO_IMAGE = '/src/assets/images/sl_hero_civic_colombo_1798528269714.jpg';
export const HERO_SIDE_IMAGE = '/src/assets/images/sl_hero_circle_smartcity_1798530755658.jpg';
export const ABOUT_IMAGE = '/src/assets/images/sl_municipal_engineers_1798528269709.jpg';
export const LOGO_IMAGE = '/src/assets/images/civictrack_3d_logo_1798526160630.jpg';

export function formatDate(input: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(input));
  } catch {
    return input;
  }
}

export function formatDateTime(input: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(input));
  } catch {
    return input;
  }
}
