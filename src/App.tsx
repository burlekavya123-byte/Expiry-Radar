/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { SettingsView } from "./components/SettingsView";
import { DashboardView } from "./components/DashboardView";
import { DocumentsView } from "./components/DocumentsView";
import { RadarView } from "./components/RadarView";
import { AlertsView } from "./components/AlertsView";
import { ActivityView } from "./components/ActivityView";
import { UploadModal } from "./components/UploadModal";
import { DocumentDrawer } from "./components/DocumentDrawer";
import { HelpSupportModal } from "./components/HelpSupportModal";
import { AvatarPickerModal } from "./components/AvatarPickerModal";
import {
  MainNavTab,
  UserProfile,
  DocumentItem,
  AlertRule,
  AlertNotification,
  ActivityLogItem,
  OrganizationData,
} from "./types";
import {
  initialUserProfile,
  initialDocuments,
  initialAlertRules,
  initialAlertNotifications,
  initialActivityLogs,
  initialOrganizationData,
} from "./mockData";
import { api } from "./services/api";

export default function App() {
  // Navigation: Default to "settings" as shown in the reference screenshot
  const [currentTab, setCurrentTab] = useState<MainNavTab>("settings");

  // State entities initialized with safe fallbacks, hydrated from Cloud SQL PostgreSQL
  const [userProfile, setUserProfile] = useState<UserProfile>(initialUserProfile);
  const [documents, setDocuments] = useState<DocumentItem[]>(initialDocuments);
  const [alertRules, setAlertRules] = useState<AlertRule[]>(initialAlertRules);
  const [notifications, setNotifications] = useState<AlertNotification[]>(
    initialAlertNotifications
  );
  const [activities, setActivities] = useState<ActivityLogItem[]>(initialActivityLogs);
  const [organizationData, setOrganizationData] =
    useState<OrganizationData>(initialOrganizationData);

  // Loading & Database Sync Status
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Search & Modals state
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Unique ID generator to prevent key collision
  const generateUniqueId = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

  // Load persistent data from Cloud SQL on mount
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const data = await api.fetchBootstrap();
        if (!isMounted) return;
        if (data.userProfile) setUserProfile(data.userProfile);
        if (data.documents && data.documents.length > 0) setDocuments(data.documents);
        if (data.alertRules && data.alertRules.length > 0) setAlertRules(data.alertRules);
        if (data.notifications) setNotifications(data.notifications);
        if (data.activities && data.activities.length > 0) setActivities(data.activities);
        if (data.organization) setOrganizationData(data.organization);
      } catch (err: any) {
        console.warn("Bootstrap from Cloud SQL fallback warning:", err?.message || err);
        if (isMounted) setDbError(err?.message || "Connected with offline fallback cache");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Handlers connected to persistent PostgreSQL Backend
  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    // Optimistic UI update
    setUserProfile((prev) => ({ ...prev, ...updated }));
    const updatedProfile = { ...userProfile, ...updated };

    const newAct: ActivityLogItem = {
      id: generateUniqueId("act"),
      timestamp: "Just now",
      actorName: `${updatedProfile.firstName} ${updatedProfile.lastName}`,
      actorAvatar: updatedProfile.avatarUrl,
      actionType: "SECURITY_EVENT",
      description: "Updated profile preferences and security configuration.",
      badge: updatedProfile.twoFactorEnabled ? "2FA Active" : "2FA Updated",
    };
    setActivities((prevActs) => [newAct, ...prevActs]);

    try {
      await api.updateProfile(updated);
    } catch (err) {
      console.error("Failed to sync profile to Cloud SQL:", err);
    }
  };

  const handleUpdateOrganization = async (updated: Partial<OrganizationData>) => {
    setOrganizationData((prev) => ({ ...prev, ...updated }));

    // If new member was added
    if (updated.members && updated.members.length > organizationData.members.length) {
      const latestMember = updated.members[updated.members.length - 1];
      try {
        await api.addOrganizationMember({
          name: latestMember.name,
          email: latestMember.email,
          role: latestMember.role as any,
        });
      } catch (err) {
        console.error("Failed to save org member to Cloud SQL:", err);
      }
    }
  };

  const handleAddDocument = async (doc: DocumentItem) => {
    // Optimistic update
    setDocuments((prev) => [doc, ...prev]);

    // Check if expiring soon (<30 days) to trigger notification
    const today = new Date();
    const exp = new Date(doc.expiryDate);
    const days = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (days <= 30) {
      const newNotif: AlertNotification = {
        id: generateUniqueId("alert"),
        documentId: doc.id,
        documentTitle: doc.title,
        daysRemaining: days,
        severity: days <= 0 ? "critical" : "warning",
        message: `New document "${doc.title}" was ingested with an impending expiration due in ${days} days.`,
        timestamp: "Just now",
        read: false,
        status: "pending",
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }

    // Add activity log
    const newAct: ActivityLogItem = {
      id: generateUniqueId("act"),
      timestamp: "Just now",
      actorName: `${userProfile.firstName} ${userProfile.lastName}`,
      actorAvatar: userProfile.avatarUrl,
      actionType: "UPLOAD",
      description: `Uploaded and scanned "${doc.title}" via Secure Document AI.`,
      documentTitle: doc.title,
      badge: "AI Scanned",
    };
    setActivities((prev) => [newAct, ...prev]);

    try {
      await api.createDocument(doc);
    } catch (err) {
      console.error("Failed to persist document to Cloud SQL:", err);
    }
  };

  const handleRenewDocument = async (docId: string, additionalMonths = 12) => {
    const docTarget = documents.find((d) => d.id === docId);
    let newExpiryDateStr = "";

    setDocuments((prev) =>
      prev.map((doc) => {
        if (doc.id !== docId) return doc;
        const currentExp = new Date(doc.expiryDate);
        currentExp.setMonth(currentExp.getMonth() + additionalMonths);
        newExpiryDateStr = currentExp.toISOString().split("T")[0];

        return {
          ...doc,
          expiryDate: newExpiryDateStr,
          status: "active",
          lastReviewedDate: new Date().toISOString().split("T")[0],
        };
      })
    );

    if (docTarget) {
      const currentExp = new Date(docTarget.expiryDate);
      currentExp.setMonth(currentExp.getMonth() + additionalMonths);
      const newExpiry = currentExp.toISOString().split("T")[0];

      if (selectedDocument && selectedDocument.id === docId) {
        setSelectedDocument({
          ...selectedDocument,
          expiryDate: newExpiry,
          status: "active",
          lastReviewedDate: new Date().toISOString().split("T")[0],
        });
      }

      // Add activity
      const newAct: ActivityLogItem = {
        id: generateUniqueId("act"),
        timestamp: "Just now",
        actorName: `${userProfile.firstName} ${userProfile.lastName}`,
        actorAvatar: userProfile.avatarUrl,
        actionType: "RENEW",
        description: `Renewed "${docTarget.title}" for +${additionalMonths} months (New expiry: ${newExpiry}).`,
        documentTitle: docTarget.title,
        badge: `Extended +${additionalMonths}M`,
      };
      setActivities((prevActs) => [newAct, ...prevActs]);
    }

    // Clear related alert notifications
    setNotifications((prevNotifs) =>
      prevNotifs.filter((n) => n.documentId !== docId)
    );

    try {
      await api.renewDocument(docId, additionalMonths);
    } catch (err) {
      console.error("Failed to persist renewal to Cloud SQL:", err);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    const docToDelete = documents.find((d) => d.id === docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    setNotifications((prev) => prev.filter((n) => n.documentId !== docId));

    if (docToDelete) {
      const newAct: ActivityLogItem = {
        id: generateUniqueId("act"),
        timestamp: "Just now",
        actorName: `${userProfile.firstName} ${userProfile.lastName}`,
        actorAvatar: userProfile.avatarUrl,
        actionType: "DELETE",
        description: `Removed "${docToDelete.title}" from monitoring vault.`,
        documentTitle: docToDelete.title,
        badge: "Archived",
      };
      setActivities((prev) => [newAct, ...prev]);
    }

    try {
      await api.deleteDocument(docId);
    } catch (err) {
      console.error("Failed to delete document from Cloud SQL:", err);
    }
  };

  const handleSelectDocument = (doc: DocumentItem) => {
    setSelectedDocument(doc);
    setIsDrawerOpen(true);
  };

  const handleSelectDocumentById = (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    if (doc) {
      handleSelectDocument(doc);
    }
  };

  const handleDismissNotification = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      await api.resolveNotification(id);
    } catch (err) {
      console.error("Failed to resolve notification in Cloud SQL:", err);
    }
  };

  const handleSnoozeNotification = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true, status: "snoozed" } : n))
    );
    try {
      await api.snoozeNotification(id);
    } catch (err) {
      console.error("Failed to snooze notification in Cloud SQL:", err);
    }
  };

  const handleToggleRule = async (ruleId: string) => {
    setAlertRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
    try {
      await api.toggleAlertRule(ruleId);
    } catch (err) {
      console.error("Failed to toggle rule in Cloud SQL:", err);
    }
  };

  const handleAddRule = async (rule: AlertRule) => {
    setAlertRules((prev) => [...prev, rule]);
    try {
      await api.addAlertRule(rule);
    } catch (err) {
      console.error("Failed to save rule in Cloud SQL:", err);
    }
  };

  const expiringCount = documents.filter((d) => {
    const today = new Date();
    const exp = new Date(d.expiryDate);
    const days = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return days >= 0 && days <= 30;
  }).length;

  return (
    <div id="app-root-layout" className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Primary Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        unreadAlertsCount={notifications.filter((n) => !n.read).length}
        expiringCount={expiringCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <Header
          currentTab={currentTab}
          userProfile={userProfile}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenSupport={() => setIsHelpOpen(true)}
          onOpenNotifications={() => setCurrentTab("alerts")}
          onNavigateToProfile={() => setCurrentTab("settings")}
          notifications={notifications}
        />

        {/* Tab Views Container */}
        <main id="main-tab-content-area" className="flex-1 overflow-y-auto bg-slate-50/60">
          {currentTab === "settings" && (
            <SettingsView
              userProfile={userProfile}
              organizationData={organizationData}
              onUpdateProfile={handleUpdateProfile}
              onUpdateOrganization={handleUpdateOrganization}
              onOpenAvatarPicker={() => setIsAvatarPickerOpen(true)}
            />
          )}

          {currentTab === "dashboard" && (
            <DashboardView
              documents={documents}
              activities={activities}
              onSelectDocument={handleSelectDocument}
              onNavigateTab={setCurrentTab}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          )}

          {currentTab === "documents" && (
            <DocumentsView
              documents={documents}
              onSelectDocument={handleSelectDocument}
              onRenewDocument={handleRenewDocument}
              onDeleteDocument={handleDeleteDocument}
              onOpenUpload={() => setIsUploadOpen(true)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          )}

          {currentTab === "radar" && (
            <RadarView
              documents={documents}
              onSelectDocument={handleSelectDocument}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          )}

          {currentTab === "alerts" && (
            <AlertsView
              notifications={notifications}
              rules={alertRules}
              documents={documents}
              onDismissNotification={handleDismissNotification}
              onSnoozeNotification={handleSnoozeNotification}
              onToggleRule={handleToggleRule}
              onAddRule={handleAddRule}
              onSelectDocumentById={handleSelectDocumentById}
            />
          )}

          {currentTab === "activity" && (
            <ActivityView activities={activities} />
          )}
        </main>
      </div>

      {/* Modals and Drawers */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddDocument={handleAddDocument}
      />

      <DocumentDrawer
        document={selectedDocument}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onRenewDocument={handleRenewDocument}
        onDeleteDocument={handleDeleteDocument}
      />

      <HelpSupportModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      <AvatarPickerModal
        isOpen={isAvatarPickerOpen}
        currentAvatar={userProfile.avatarUrl}
        onClose={() => setIsAvatarPickerOpen(false)}
        onSelectAvatar={(newUrl) => handleUpdateProfile({ avatarUrl: newUrl })}
      />
    </div>
  );
}
