export type PageView =
  | 'login'
  | 'new-report'
  | 'track-my-reports'
  | 'staff-resolver-portal'
  | 'campus-transparency';

export interface StudentSession {
  name: string;
  registrationNumber: string;
  authenticatedAt: string;
}

export type StaffSubView = 'triage' | 'investigation' | 'audit';

export type LanguageCode = 'EN' | 'ES' | 'ZH';

export type ReportingIdentity = 'official' | 'anonymous';

export type IssueCategory =
  | 'facilities'
  | 'technology'
  | 'hygiene'
  | 'academic'
  | 'safety';

export type UrgencyLevel = 'low' | 'medium' | 'high';

export type TicketStatus =
  | 'New / Unassigned'
  | 'In Review'
  | 'In Progress'
  | 'Pending Verification'
  | 'Resolved'
  | 'Archived';

export type DepartmentUnit =
  | 'Estate Office'
  | 'IT Services'
  | 'Academic Affairs'
  | 'Student Welfare'
  | 'Health & Hygiene';

export interface AttachmentItem {
  id: string;
  name: string;
  size: string;
  url: string;
  caption: string;
  exifScrubbed: boolean;
}

export interface DialogueMessage {
  id: string;
  senderType: 'staff' | 'student';
  senderName: string;
  senderRole?: string;
  initials: string;
  timestamp: string;
  body: string;
  statusNote?: string;
  attachment?: {
    name: string;
    size: string;
  };
}

export interface StaffNote {
  id: string;
  author: string;
  role: string;
  initials: string;
  timestamp: string;
  content: string;
}

export interface MergedReportRef {
  ticketId: string;
  reporterLabel: string;
}

export interface Ticket {
  id: string;
  shortId: string;
  trackingPin: string;
  title: string;
  shortTitle: string;
  description: string;
  category: IssueCategory;
  categoryLabel: string;
  urgency: UrgencyLevel;
  urgencyLabel: string;
  status: TicketStatus;
  stage: 1 | 2 | 3 | 4;
  confidential: boolean;
  identityMode: ReportingIdentity;
  reporterName: string;
  reporterReg: string;
  reporterChannel: string;
  reporterEmail: string;
  reporterAlias: string;
  zone: string;
  building: string;
  floor: string;
  room: string;
  locationSummary: string;
  gridRef: string;
  department: DepartmentUnit;
  departmentDisplay: string;
  assignedSpecialist: string;
  dispatchedTrade: string;
  officePhone: string;
  reportedAt: string;
  loggedAgo: string;
  slaRemainingLabel: string;
  slaPercent: number;
  slaTargetCycle: string;
  mergedReports: MergedReportRef[];
  tags: string[];
  attachments: AttachmentItem[];
  dialogue: DialogueMessage[];
  staffNotes: StaffNote[];
  stageTimestamps: {
    submitted: string;
    triage: string;
    inProgress: string;
    resolved: string;
  };
  rating?: number;
  signedOff?: boolean;
  escalatedToOmbuds?: boolean;
}

export interface DuplicateRadarItem {
  id: string;
  code: string;
  status: string;
  title: string;
  meta: string;
  upvotes: number;
  upvotedByMe?: boolean;
}

export interface BuildingHealthCard {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  zone: 'science' | 'residence' | 'library' | 'north';
  status: 'Optimal' | 'Operational' | 'Scheduled Work';
  openWorkorders: string;
  healthScore: number;
  latestAudit: string;
  highlight: string;
  telemetryDetails: {
    hvacUptime: string;
    wifiLatency: string;
    powerLoad: string;
    lastInspectionBy: string;
  };
}

export interface CampusFixItem {
  id: string;
  step: number;
  title: string;
  completedDate: string;
  summary: string;
  imageUrl?: string;
  statusBadge?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  ticketId: string;
  actor: string;
  action: string;
  hash: string;
  classification: 'FERPA-L4' | 'OMBUDS' | 'FACILITIES' | 'SYSTEM';
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  ticketId?: string;
}
