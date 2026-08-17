export type DocumentCategory =
  | "Contracts"
  | "Licenses & Certifications"
  | "Insurance Policies"
  | "Legal & Compliance"
  | "Identity & Visas"
  | "Real Estate & Leases"
  | "Warranties & Subscriptions";

export type RiskLevel = "Critical" | "High" | "Medium" | "Low";

export type DocumentStatus = "active" | "expiring_soon" | "expired" | "renewed";

export interface DocumentItem {
  id: string;
  title: string;
  category: DocumentCategory;
  issuer: string;
  holderName: string;
  issueDate: string;
  expiryDate: string;
  noticePeriodDays: number;
  autoRenew: boolean;
  renewalTerms: string;
  riskLevel: RiskLevel;
  status: DocumentStatus;
  confidenceScore: number;
  summary: string;
  tags: string[];
  actionItems: string[];
  department: string;
  estimatedValue?: string;
  fileUrl?: string;
  lastReviewedDate?: string;
  documentNumber?: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  role: string;
  department: string;
  phone: string;
  timezone: string;
  twoFactorEnabled: boolean;
  securityKeyCount: number;
}

export interface AlertRule {
  id: string;
  title: string;
  triggerDays: number;
  channel: "email" | "slack" | "sms" | "webhook";
  recipient: string;
  enabled: boolean;
  categoryFilter: string;
}

export interface AlertNotification {
  id: string;
  documentId: string;
  documentTitle: string;
  daysRemaining: number;
  severity: "critical" | "warning" | "info";
  message: string;
  timestamp: string;
  read: boolean;
  status: "pending" | "resolved" | "snoozed";
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actorName: string;
  actorAvatar: string;
  actionType: "UPLOAD" | "AI_SCAN" | "RENEW" | "ALERT_SENT" | "UPDATE" | "DELETE" | "SECURITY_EVENT";
  description: string;
  documentTitle?: string;
  badge?: string;
}

export interface OrganizationMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Viewer";
  avatar: string;
  status: "Active" | "Invited";
  lastActive: string;
}

export interface OrganizationData {
  name: string;
  domain: string;
  plan: string;
  totalSeats: number;
  usedSeats: number;
  members: OrganizationMember[];
}

export type MainNavTab =
  | "dashboard"
  | "documents"
  | "radar"
  | "alerts"
  | "activity"
  | "settings";

export type SettingsSubTab =
  | "profile"
  | "security"
  | "preferences"
  | "organization";
