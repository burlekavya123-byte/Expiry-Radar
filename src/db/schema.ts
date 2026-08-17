import { pgTable, text, integer, boolean, doublePrecision, timestamp, serial, jsonb } from "drizzle-orm/pg-core";

// Users / Profile Table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  firstName: text("first_name").default("Elena"),
  lastName: text("last_name").default("Rostova"),
  avatarUrl: text("avatar_url").default("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"),
  role: text("role").default("Chief Risk Officer"),
  department: text("department").default("Legal & Corporate Compliance"),
  phone: text("phone").default("+1 (555) 234-5678"),
  timezone: text("timezone").default("America/New_York (EST)"),
  twoFactorEnabled: boolean("two_factor_enabled").default(true),
  securityKeyCount: integer("security_key_count").default(2),
  createdAt: timestamp("created_at").defaultNow(),
});

// Documents Table
export const documents = pgTable("documents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  issuer: text("issuer").notNull(),
  holderName: text("holder_name").notNull(),
  issueDate: text("issue_date").notNull(),
  expiryDate: text("expiry_date").notNull(),
  noticePeriodDays: integer("notice_period_days").notNull().default(30),
  autoRenew: boolean("auto_renew").notNull().default(false),
  renewalTerms: text("renewal_terms").notNull().default(""),
  riskLevel: text("risk_level").notNull().default("Medium"),
  status: text("status").notNull().default("active"),
  confidenceScore: doublePrecision("confidence_score").notNull().default(0.95),
  summary: text("summary").notNull().default(""),
  tags: jsonb("tags").$type<string[]>().default([]),
  actionItems: jsonb("action_items").$type<string[]>().default([]),
  department: text("department").notNull().default("Operations"),
  estimatedValue: text("estimated_value"),
  fileUrl: text("file_url"),
  lastReviewedDate: text("last_reviewed_date"),
  documentNumber: text("document_number"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alert Rules Table
export const alertRules = pgTable("alert_rules", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  triggerDays: integer("trigger_days").notNull(),
  channel: text("channel").notNull().default("email"),
  recipient: text("recipient").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  categoryFilter: text("category_filter").notNull().default("All Categories"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications Table
export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  documentId: text("document_id").notNull(),
  documentTitle: text("document_title").notNull(),
  daysRemaining: integer("days_remaining").notNull(),
  severity: text("severity").notNull().default("warning"),
  message: text("message").notNull(),
  timestamp: text("timestamp").notNull(),
  read: boolean("read").notNull().default(false),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Activity Logs Table
export const activities = pgTable("activities", {
  id: text("id").primaryKey(),
  timestamp: text("timestamp").notNull(),
  actorName: text("actor_name").notNull(),
  actorAvatar: text("actor_avatar").notNull(),
  actionType: text("action_type").notNull(),
  description: text("description").notNull(),
  documentTitle: text("document_title"),
  badge: text("badge"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Organization Settings Table
export const organizationSettings = pgTable("organization_settings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("SecureCorp Global Inc."),
  domain: text("domain").notNull().default("securecorp.io"),
  plan: text("plan").notNull().default("Enterprise Vault Plus"),
  totalSeats: integer("total_seats").notNull().default(25),
  usedSeats: integer("used_seats").notNull().default(14),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organization Members Table
export const organizationMembers = pgTable("organization_members", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("Editor"),
  avatar: text("avatar").notNull(),
  status: text("status").notNull().default("Active"),
  lastActive: text("last_active").notNull().default("Just now"),
  createdAt: timestamp("created_at").defaultNow(),
});
