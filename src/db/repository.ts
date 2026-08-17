import { eq, desc } from "drizzle-orm";
import { db } from "./index.ts";
import {
  documents,
  alertRules,
  notifications,
  activities,
  users,
  organizationSettings,
  organizationMembers,
} from "./schema.ts";
import {
  initialDocuments,
  initialAlertRules,
  initialAlertNotifications,
  initialActivityLogs,
  initialUserProfile,
  initialOrganizationData,
} from "../mockData.ts";
import {
  DocumentItem,
  AlertRule,
  AlertNotification,
  ActivityLogItem,
  UserProfile,
  OrganizationData,
} from "../types.ts";

let hasInitialized = false;

// Initialize database with seed data if tables are empty
export async function ensureDatabaseInitialized() {
  if (hasInitialized) return;
  try {
    const existingDocs = await db.select().from(documents).limit(1);
    if (existingDocs.length === 0) {
      console.log("Seeding initial data into Cloud SQL PostgreSQL database...");

      // Seed documents
      for (const doc of initialDocuments) {
        await db.insert(documents).values({
          id: doc.id,
          title: doc.title,
          category: doc.category,
          issuer: doc.issuer,
          holderName: doc.holderName,
          issueDate: doc.issueDate,
          expiryDate: doc.expiryDate,
          noticePeriodDays: doc.noticePeriodDays,
          autoRenew: doc.autoRenew,
          renewalTerms: doc.renewalTerms,
          riskLevel: doc.riskLevel,
          status: doc.status,
          confidenceScore: doc.confidenceScore,
          summary: doc.summary,
          tags: doc.tags,
          actionItems: doc.actionItems,
          department: doc.department,
          estimatedValue: doc.estimatedValue,
          fileUrl: doc.fileUrl,
          lastReviewedDate: doc.lastReviewedDate,
          documentNumber: doc.documentNumber,
        }).onConflictDoNothing();
      }

      // Seed alert rules
      for (const rule of initialAlertRules) {
        await db.insert(alertRules).values({
          id: rule.id,
          title: rule.title,
          triggerDays: rule.triggerDays,
          channel: rule.channel,
          recipient: rule.recipient,
          enabled: rule.enabled,
          categoryFilter: rule.categoryFilter,
        }).onConflictDoNothing();
      }

      // Seed notifications
      for (const notif of initialAlertNotifications) {
        await db.insert(notifications).values({
          id: notif.id,
          documentId: notif.documentId,
          documentTitle: notif.documentTitle,
          daysRemaining: notif.daysRemaining,
          severity: notif.severity,
          message: notif.message,
          timestamp: notif.timestamp,
          read: notif.read,
          status: notif.status,
        }).onConflictDoNothing();
      }

      // Seed activities
      for (const act of initialActivityLogs) {
        await db.insert(activities).values({
          id: act.id,
          timestamp: act.timestamp,
          actorName: act.actorName,
          actorAvatar: act.actorAvatar,
          actionType: act.actionType,
          description: act.description,
          documentTitle: act.documentTitle,
          badge: act.badge,
        }).onConflictDoNothing();
      }

      // Seed user profile
      await db.insert(users).values({
        uid: "default-user",
        email: initialUserProfile.email,
        firstName: initialUserProfile.firstName,
        lastName: initialUserProfile.lastName,
        avatarUrl: initialUserProfile.avatarUrl,
        role: initialUserProfile.role,
        department: initialUserProfile.department,
        phone: initialUserProfile.phone,
        timezone: initialUserProfile.timezone,
        twoFactorEnabled: initialUserProfile.twoFactorEnabled,
        securityKeyCount: initialUserProfile.securityKeyCount,
      }).onConflictDoNothing();

      // Seed organization
      await db.insert(organizationSettings).values({
        name: initialOrganizationData.name,
        domain: initialOrganizationData.domain,
        plan: initialOrganizationData.plan,
        totalSeats: initialOrganizationData.totalSeats,
        usedSeats: initialOrganizationData.usedSeats,
      });

      for (const member of initialOrganizationData.members) {
        await db.insert(organizationMembers).values({
          id: member.id,
          name: member.name,
          email: member.email,
          role: member.role,
          avatar: member.avatar,
          status: member.status,
          lastActive: member.lastActive,
        }).onConflictDoNothing();
      }

      console.log("Cloud SQL database seeding completed successfully.");
    }
    hasInitialized = true;
  } catch (error) {
    console.error("Error during Cloud SQL initialization check:", error);
  }
}

// -------------------------------------------------------------
// Documents Repository
// -------------------------------------------------------------
export async function getAllDocuments(): Promise<DocumentItem[]> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(documents).orderBy(desc(documents.createdAt));
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category as any,
      issuer: r.issuer,
      holderName: r.holderName,
      issueDate: r.issueDate,
      expiryDate: r.expiryDate,
      noticePeriodDays: r.noticePeriodDays,
      autoRenew: r.autoRenew,
      renewalTerms: r.renewalTerms,
      riskLevel: r.riskLevel as any,
      status: r.status as any,
      confidenceScore: r.confidenceScore,
      summary: r.summary,
      tags: (r.tags as string[]) || [],
      actionItems: (r.actionItems as string[]) || [],
      department: r.department,
      estimatedValue: r.estimatedValue || undefined,
      fileUrl: r.fileUrl || undefined,
      lastReviewedDate: r.lastReviewedDate || undefined,
      documentNumber: r.documentNumber || undefined,
    }));
  } catch (error) {
    console.error("Failed to fetch documents from database:", error);
    throw new Error("Failed to fetch documents from database.", { cause: error });
  }
}

export async function createDocument(doc: DocumentItem): Promise<DocumentItem> {
  try {
    await ensureDatabaseInitialized();
    await db.insert(documents).values({
      id: doc.id,
      title: doc.title,
      category: doc.category,
      issuer: doc.issuer,
      holderName: doc.holderName,
      issueDate: doc.issueDate,
      expiryDate: doc.expiryDate,
      noticePeriodDays: doc.noticePeriodDays,
      autoRenew: doc.autoRenew,
      renewalTerms: doc.renewalTerms,
      riskLevel: doc.riskLevel,
      status: doc.status,
      confidenceScore: doc.confidenceScore,
      summary: doc.summary,
      tags: doc.tags,
      actionItems: doc.actionItems,
      department: doc.department,
      estimatedValue: doc.estimatedValue,
      fileUrl: doc.fileUrl,
      lastReviewedDate: doc.lastReviewedDate,
      documentNumber: doc.documentNumber,
    });
    return doc;
  } catch (error) {
    console.error("Failed to insert document into database:", error);
    throw new Error("Failed to insert document into database.", { cause: error });
  }
}

export async function renewDocumentInDb(id: string, months = 12): Promise<DocumentItem | null> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(documents).where(eq(documents.id, id));
    if (rows.length === 0) return null;

    const currentDoc = rows[0];
    const currentExpiry = new Date(currentDoc.expiryDate);
    const newExpiry = new Date(isNaN(currentExpiry.getTime()) ? new Date() : currentExpiry);
    newExpiry.setMonth(newExpiry.getMonth() + months);
    const newExpiryStr = newExpiry.toISOString().split("T")[0];

    await db.update(documents)
      .set({
        expiryDate: newExpiryStr,
        status: "active",
        lastReviewedDate: new Date().toISOString().split("T")[0],
        updatedAt: new Date(),
      })
      .where(eq(documents.id, id));

    const updatedRows = await db.select().from(documents).where(eq(documents.id, id));
    const r = updatedRows[0];
    return {
      id: r.id,
      title: r.title,
      category: r.category as any,
      issuer: r.issuer,
      holderName: r.holderName,
      issueDate: r.issueDate,
      expiryDate: r.expiryDate,
      noticePeriodDays: r.noticePeriodDays,
      autoRenew: r.autoRenew,
      renewalTerms: r.renewalTerms,
      riskLevel: r.riskLevel as any,
      status: r.status as any,
      confidenceScore: r.confidenceScore,
      summary: r.summary,
      tags: (r.tags as string[]) || [],
      actionItems: (r.actionItems as string[]) || [],
      department: r.department,
      estimatedValue: r.estimatedValue || undefined,
      fileUrl: r.fileUrl || undefined,
      lastReviewedDate: r.lastReviewedDate || undefined,
      documentNumber: r.documentNumber || undefined,
    };
  } catch (error) {
    console.error("Failed to renew document in database:", error);
    throw new Error("Failed to renew document in database.", { cause: error });
  }
}

export async function deleteDocumentFromDb(id: string): Promise<boolean> {
  try {
    await ensureDatabaseInitialized();
    await db.delete(documents).where(eq(documents.id, id));
    return true;
  } catch (error) {
    console.error("Failed to delete document from database:", error);
    throw new Error("Failed to delete document from database.", { cause: error });
  }
}

// -------------------------------------------------------------
// Activities Repository
// -------------------------------------------------------------
export async function getAllActivities(): Promise<ActivityLogItem[]> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(activities).orderBy(desc(activities.createdAt));
    return rows.map((r) => ({
      id: r.id,
      timestamp: r.timestamp,
      actorName: r.actorName,
      actorAvatar: r.actorAvatar,
      actionType: r.actionType as any,
      description: r.description,
      documentTitle: r.documentTitle || undefined,
      badge: r.badge || undefined,
    }));
  } catch (error) {
    console.error("Failed to fetch activities from database:", error);
    throw new Error("Failed to fetch activities from database.", { cause: error });
  }
}

export async function addActivity(act: ActivityLogItem): Promise<ActivityLogItem> {
  try {
    await ensureDatabaseInitialized();
    await db.insert(activities).values({
      id: act.id,
      timestamp: act.timestamp,
      actorName: act.actorName,
      actorAvatar: act.actorAvatar,
      actionType: act.actionType,
      description: act.description,
      documentTitle: act.documentTitle,
      badge: act.badge,
    });
    return act;
  } catch (error) {
    console.error("Failed to insert activity into database:", error);
    throw new Error("Failed to insert activity into database.", { cause: error });
  }
}

// -------------------------------------------------------------
// Alert Rules Repository
// -------------------------------------------------------------
export async function getAllAlertRules(): Promise<AlertRule[]> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(alertRules).orderBy(desc(alertRules.createdAt));
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      triggerDays: r.triggerDays,
      channel: r.channel as any,
      recipient: r.recipient,
      enabled: r.enabled,
      categoryFilter: r.categoryFilter,
    }));
  } catch (error) {
    console.error("Failed to fetch alert rules from database:", error);
    throw new Error("Failed to fetch alert rules from database.", { cause: error });
  }
}

export async function createAlertRule(rule: AlertRule): Promise<AlertRule> {
  try {
    await ensureDatabaseInitialized();
    await db.insert(alertRules).values({
      id: rule.id,
      title: rule.title,
      triggerDays: rule.triggerDays,
      channel: rule.channel,
      recipient: rule.recipient,
      enabled: rule.enabled,
      categoryFilter: rule.categoryFilter,
    });
    return rule;
  } catch (error) {
    console.error("Failed to create alert rule in database:", error);
    throw new Error("Failed to create alert rule in database.", { cause: error });
  }
}

export async function toggleAlertRuleInDb(id: string): Promise<AlertRule | null> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(alertRules).where(eq(alertRules.id, id));
    if (rows.length === 0) return null;
    const rule = rows[0];
    const newEnabled = !rule.enabled;
    await db.update(alertRules).set({ enabled: newEnabled }).where(eq(alertRules.id, id));
    return {
      id: rule.id,
      title: rule.title,
      triggerDays: rule.triggerDays,
      channel: rule.channel as any,
      recipient: rule.recipient,
      enabled: newEnabled,
      categoryFilter: rule.categoryFilter,
    };
  } catch (error) {
    console.error("Failed to toggle alert rule in database:", error);
    throw new Error("Failed to toggle alert rule in database.", { cause: error });
  }
}

export async function deleteAlertRuleInDb(id: string): Promise<boolean> {
  try {
    await ensureDatabaseInitialized();
    await db.delete(alertRules).where(eq(alertRules.id, id));
    return true;
  } catch (error) {
    console.error("Failed to delete alert rule in database:", error);
    throw new Error("Failed to delete alert rule in database.", { cause: error });
  }
}

// -------------------------------------------------------------
// Notifications Repository
// -------------------------------------------------------------
export async function getAllNotifications(): Promise<AlertNotification[]> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(notifications).orderBy(desc(notifications.createdAt));
    return rows.map((r) => ({
      id: r.id,
      documentId: r.documentId,
      documentTitle: r.documentTitle,
      daysRemaining: r.daysRemaining,
      severity: r.severity as any,
      message: r.message,
      timestamp: r.timestamp,
      read: r.read,
      status: r.status as any,
    }));
  } catch (error) {
    console.error("Failed to fetch notifications from database:", error);
    throw new Error("Failed to fetch notifications from database.", { cause: error });
  }
}

export async function markNotificationReadInDb(id: string): Promise<boolean> {
  try {
    await ensureDatabaseInitialized();
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
    return true;
  } catch (error) {
    console.error("Failed to mark notification read in database:", error);
    throw new Error("Failed to mark notification read in database.", { cause: error });
  }
}

export async function dismissNotificationInDb(id: string): Promise<boolean> {
  try {
    await ensureDatabaseInitialized();
    await db.delete(notifications).where(eq(notifications.id, id));
    return true;
  } catch (error) {
    console.error("Failed to dismiss notification in database:", error);
    throw new Error("Failed to dismiss notification in database.", { cause: error });
  }
}

export async function addNotification(notif: AlertNotification): Promise<AlertNotification> {
  try {
    await ensureDatabaseInitialized();
    await db.insert(notifications).values({
      id: notif.id,
      documentId: notif.documentId,
      documentTitle: notif.documentTitle,
      daysRemaining: notif.daysRemaining,
      severity: notif.severity,
      message: notif.message,
      timestamp: notif.timestamp,
      read: notif.read,
      status: notif.status,
    });
    return notif;
  } catch (error) {
    console.error("Failed to add notification to database:", error);
    throw new Error("Failed to add notification to database.", { cause: error });
  }
}

// -------------------------------------------------------------
// User Profile Repository
// -------------------------------------------------------------
export async function getUserProfile(): Promise<UserProfile> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(users).limit(1);
    if (rows.length > 0) {
      const u = rows[0];
      return {
        firstName: u.firstName || initialUserProfile.firstName,
        lastName: u.lastName || initialUserProfile.lastName,
        email: u.email || initialUserProfile.email,
        avatarUrl: u.avatarUrl || initialUserProfile.avatarUrl,
        role: u.role || initialUserProfile.role,
        department: u.department || initialUserProfile.department,
        phone: u.phone || initialUserProfile.phone,
        timezone: u.timezone || initialUserProfile.timezone,
        twoFactorEnabled: u.twoFactorEnabled ?? true,
        securityKeyCount: u.securityKeyCount ?? 2,
      };
    }
    return initialUserProfile;
  } catch (error) {
    console.error("Failed to fetch user profile from database:", error);
    return initialUserProfile;
  }
}

export async function updateUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  try {
    await ensureDatabaseInitialized();
    const rows = await db.select().from(users).limit(1);
    if (rows.length > 0) {
      await db.update(users)
        .set({
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          avatarUrl: profile.avatarUrl,
          role: profile.role,
          department: profile.department,
          phone: profile.phone,
          timezone: profile.timezone,
          twoFactorEnabled: profile.twoFactorEnabled,
          securityKeyCount: profile.securityKeyCount,
        })
        .where(eq(users.id, rows[0].id));
    } else {
      await db.insert(users).values({
        uid: "default-user",
        email: profile.email || initialUserProfile.email,
        firstName: profile.firstName || initialUserProfile.firstName,
        lastName: profile.lastName || initialUserProfile.lastName,
        avatarUrl: profile.avatarUrl || initialUserProfile.avatarUrl,
        role: profile.role || initialUserProfile.role,
        department: profile.department || initialUserProfile.department,
        phone: profile.phone || initialUserProfile.phone,
        timezone: profile.timezone || initialUserProfile.timezone,
        twoFactorEnabled: profile.twoFactorEnabled ?? true,
        securityKeyCount: profile.securityKeyCount ?? 2,
      });
    }
    return getUserProfile();
  } catch (error) {
    console.error("Failed to update user profile in database:", error);
    throw new Error("Failed to update user profile in database.", { cause: error });
  }
}

// -------------------------------------------------------------
// Organization Repository
// -------------------------------------------------------------
export async function getOrganizationData(): Promise<OrganizationData> {
  try {
    await ensureDatabaseInitialized();
    const settingsRows = await db.select().from(organizationSettings).limit(1);
    const membersRows = await db.select().from(organizationMembers);

    const orgSettings = settingsRows[0] || initialOrganizationData;
    const members = membersRows.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.role as any,
      avatar: m.avatar,
      status: m.status as any,
      lastActive: m.lastActive,
    }));

    return {
      name: orgSettings.name,
      domain: orgSettings.domain,
      plan: orgSettings.plan,
      totalSeats: orgSettings.totalSeats,
      usedSeats: members.length || orgSettings.usedSeats,
      members: members.length > 0 ? members : initialOrganizationData.members,
    };
  } catch (error) {
    console.error("Failed to fetch organization data from database:", error);
    return initialOrganizationData;
  }
}

export async function addOrganizationMember(member: {
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Viewer";
}): Promise<OrganizationData> {
  try {
    await ensureDatabaseInitialized();
    const newMemberId = `mem-${Date.now()}`;
    await db.insert(organizationMembers).values({
      id: newMemberId,
      name: member.name,
      email: member.email,
      role: member.role,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80`,
      status: "Active",
      lastActive: "Just invited",
    });
    return getOrganizationData();
  } catch (error) {
    console.error("Failed to add organization member:", error);
    throw new Error("Failed to add organization member.", { cause: error });
  }
}
