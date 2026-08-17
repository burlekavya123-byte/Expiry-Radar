import {
  DocumentItem,
  AlertRule,
  AlertNotification,
  ActivityLogItem,
  UserProfile,
  OrganizationData,
} from "../types";

export interface BootstrapResponse {
  success: boolean;
  data: {
    documents: DocumentItem[];
    userProfile: UserProfile;
    alertRules: AlertRule[];
    notifications: AlertNotification[];
    activities: ActivityLogItem[];
    organization: OrganizationData;
  };
  error?: string;
}

export const api = {
  // Bootstrap initial state from PostgreSQL
  async fetchBootstrap(): Promise<BootstrapResponse["data"]> {
    const res = await fetch("/api/bootstrap");
    if (!res.ok) {
      throw new Error(`Failed to bootstrap: ${res.statusText}`);
    }
    const json: BootstrapResponse = await res.json();
    if (!json.success) {
      throw new Error(json.error || "Failed to load database state");
    }
    return json.data;
  },

  // Document APIs
  async createDocument(doc: DocumentItem): Promise<DocumentItem> {
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to save document to database");
    }
    return json.document;
  },

  async updateDocument(doc: DocumentItem): Promise<DocumentItem> {
    const res = await fetch(`/api/documents/${doc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to update document");
    }
    return json.document;
  },

  async renewDocument(docId: string, additionalMonths = 12): Promise<{ document: DocumentItem; newExpiryDate: string }> {
    const res = await fetch(`/api/documents/${docId}/renew`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ additionalMonths }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to renew document");
    }
    return { document: json.document, newExpiryDate: json.newExpiryDate };
  },

  async deleteDocument(docId: string): Promise<void> {
    const res = await fetch(`/api/documents/${docId}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to delete document");
    }
  },

  // Alert Rules & Notifications
  async addAlertRule(rule: AlertRule): Promise<AlertRule> {
    const res = await fetch("/api/alerts/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rule),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to create alert rule");
    }
    return json.rule;
  },

  async toggleAlertRule(ruleId: string): Promise<AlertRule> {
    const res = await fetch(`/api/alerts/rules/${ruleId}`, {
      method: "PUT",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to toggle rule");
    }
    return json.rule;
  },

  async resolveNotification(notifId: string): Promise<void> {
    const res = await fetch(`/api/notifications/${notifId}/resolve`, {
      method: "POST",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to resolve notification");
    }
  },

  async snoozeNotification(notifId: string): Promise<void> {
    const res = await fetch(`/api/notifications/${notifId}/snooze`, {
      method: "POST",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to snooze notification");
    }
  },

  // Profile & Org
  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to update profile");
    }
    return json.profile;
  },

  async addOrganizationMember(member: {
    name: string;
    email: string;
    role: "Admin" | "Editor" | "Viewer";
  }): Promise<OrganizationData> {
    const res = await fetch("/api/organization", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to add team member");
    }
    return json.organization;
  },

  // Activities
  async fetchActivities(): Promise<ActivityLogItem[]> {
    const res = await fetch("/api/activities");
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to fetch activities");
    }
    return json.activities;
  },

  // AI Extraction
  async analyzeDocument(payload: {
    documentName: string;
    mimeType?: string;
    fileBase64?: string;
    rawText?: string;
    categoryHint?: string;
  }): Promise<{ extraction: any; isAiGenerated: boolean; warning?: string }> {
    const res = await fetch("/api/analyze-document", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Document analysis failed");
    }
    return json;
  },

  // Ask Document AI Assistant
  async askAssistant(document: DocumentItem, question: string): Promise<string> {
    const res = await fetch("/api/ai/ask-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document, question }),
    });
    const json = await res.json();
    return json.answer || "No response received from Document AI.";
  },
};
