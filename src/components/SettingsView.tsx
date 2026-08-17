import React, { useState } from "react";
import {
  User,
  Shield,
  SlidersHorizontal,
  Building,
  Key,
  Smartphone,
  CheckCircle2,
  Lock,
  Plus,
  Mail,
  Trash2,
  RefreshCw,
  Bell,
  Globe,
  DollarSign,
  Calendar,
} from "lucide-react";
import { UserProfile, SettingsSubTab, OrganizationData } from "../types";

interface SettingsViewProps {
  userProfile: UserProfile;
  organizationData: OrganizationData;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onUpdateOrganization: (updated: Partial<OrganizationData>) => void;
  onOpenAvatarPicker: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userProfile,
  organizationData,
  onUpdateProfile,
  onUpdateOrganization,
  onOpenAvatarPicker,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<SettingsSubTab>("profile");

  // Form states initialized from userProfile
  const [firstName, setFirstName] = useState(userProfile.firstName);
  const [lastName, setLastName] = useState(userProfile.lastName);
  const [email, setEmail] = useState(userProfile.email);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(userProfile.twoFactorEnabled);
  const [phone, setPhone] = useState(userProfile.phone);
  const [timezone, setTimezone] = useState(userProfile.timezone);
  const [role, setRole] = useState(userProfile.role);

  // Notification feedback
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Organization settings state
  const [orgName, setOrgName] = useState(organizationData.name);
  const [orgDomain, setOrgDomain] = useState(organizationData.domain);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Admin" | "Editor" | "Viewer">("Editor");

  const handleSaveProfile = () => {
    onUpdateProfile({
      firstName,
      lastName,
      email,
      phone,
      timezone,
      role,
      twoFactorEnabled,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleToggle2FA = () => {
    const nextState = !twoFactorEnabled;
    setTwoFactorEnabled(nextState);
    onUpdateProfile({ twoFactorEnabled: nextState });
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const newMember = {
      id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: inviteEmail.split("@")[0].replace(".", " "),
      email: inviteEmail.trim(),
      role: inviteRole,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      status: "Invited" as const,
      lastActive: "Pending confirmation",
    };
    onUpdateOrganization({
      members: [...organizationData.members, newMember],
      usedSeats: organizationData.usedSeats + 1,
    });
    setInviteEmail("");
  };

  return (
    <div id="settings-view-container" className="p-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-12 gap-8 items-start">
        {/* Left Submenu (SETTINGS MENU) */}
        <div id="settings-sidebar-menu" className="col-span-12 md:col-span-3 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2">
            Settings Menu
          </h2>

          <div className="space-y-1.5">
            <button
              id="subtab-profile"
              onClick={() => setActiveSubTab("profile")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left cursor-pointer ${
                activeSubTab === "profile"
                  ? "border border-blue-200 bg-blue-50/70 text-[#0b2b80] font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <User
                className={`w-[18px] h-[18px] ${
                  activeSubTab === "profile" ? "text-[#0b2b80]" : "text-slate-500"
                }`}
              />
              <span>Profile</span>
            </button>

            <button
              id="subtab-security"
              onClick={() => setActiveSubTab("security")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left cursor-pointer ${
                activeSubTab === "security"
                  ? "border border-blue-200 bg-blue-50/70 text-[#0b2b80] font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Shield
                className={`w-[18px] h-[18px] ${
                  activeSubTab === "security" ? "text-[#0b2b80]" : "text-slate-500"
                }`}
              />
              <span>Security</span>
            </button>

            <button
              id="subtab-preferences"
              onClick={() => setActiveSubTab("preferences")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left cursor-pointer ${
                activeSubTab === "preferences"
                  ? "border border-blue-200 bg-blue-50/70 text-[#0b2b80] font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <SlidersHorizontal
                className={`w-[18px] h-[18px] ${
                  activeSubTab === "preferences" ? "text-[#0b2b80]" : "text-slate-500"
                }`}
              />
              <span>Preferences</span>
            </button>

            <button
              id="subtab-organization"
              onClick={() => setActiveSubTab("organization")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all text-left cursor-pointer ${
                activeSubTab === "organization"
                  ? "border border-blue-200 bg-blue-50/70 text-[#0b2b80] font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Building
                className={`w-[18px] h-[18px] ${
                  activeSubTab === "organization" ? "text-[#0b2b80]" : "text-slate-500"
                }`}
              />
              <span>Organization</span>
            </button>
          </div>
        </div>

        {/* Right Main Cards */}
        <div id="settings-main-content" className="col-span-12 md:col-span-9 space-y-6">
          {/* PROFILE SUB-TAB: Exact match to Screenshot */}
          {activeSubTab === "profile" && (
            <>
              {/* Card 1: User Profile */}
              <div
                id="card-user-profile"
                className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
              >
                {/* Card Header */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    User Profile
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage your personal information and how you appear on the platform.
                  </p>
                </div>

                <div className="border-t border-slate-200" />

                {/* Card Body */}
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row items-start gap-8">
                    {/* Avatar Column */}
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <div className="relative group">
                        <img
                          id="profile-avatar-img"
                          src={userProfile.avatarUrl}
                          alt={`${userProfile.firstName} ${userProfile.lastName}`}
                          className="w-24 h-24 rounded-full object-cover ring-4 ring-slate-100 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <button
                        id="btn-change-avatar"
                        type="button"
                        onClick={onOpenAvatarPicker}
                        className="text-sm font-semibold text-[#0b2b80] hover:text-blue-700 hover:underline cursor-pointer"
                      >
                        Change Avatar
                      </button>
                    </div>

                    {/* Inputs Column */}
                    <div className="flex-1 w-full space-y-4">
                      {/* Row 1: First Name & Last Name */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="input-first-name"
                            className="block text-sm font-semibold text-slate-900 mb-1.5"
                          >
                            First Name
                          </label>
                          <input
                            id="input-first-name"
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-all"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="input-last-name"
                            className="block text-sm font-semibold text-slate-900 mb-1.5"
                          >
                            Last Name
                          </label>
                          <input
                            id="input-last-name"
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-all"
                          />
                        </div>
                      </div>

                      {/* Row 2: Email Address */}
                      <div>
                        <label
                          htmlFor="input-email-address"
                          className="block text-sm font-semibold text-slate-900 mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="input-email-address"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer with Save Changes button */}
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between">
                  {savedSuccess ? (
                    <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Changes saved successfully!</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Changes take effect immediately across all sessions.
                    </span>
                  )}

                  <button
                    id="btn-save-profile-changes"
                    type="button"
                    onClick={handleSaveProfile}
                    className="bg-[#0b2b80] hover:bg-[#081e5b] active:scale-[0.98] text-white font-medium px-6 py-2.5 rounded-lg shadow-xs transition-all duration-150 text-sm cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>

              {/* Card 2: Security Settings (Matching Screenshot) */}
              <div
                id="card-security-settings"
                className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
              >
                {/* Header */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    Security Settings
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Ensure your account is protected with strong security measures.
                  </p>
                </div>

                <div className="border-t border-slate-200" />

                {/* Body: 2FA Toggle */}
                <div className="p-6">
                  <div className="flex items-center justify-between gap-6">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900">
                        Two-Factor Authentication (2FA)
                      </h4>
                      <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
                        Add an extra layer of security to your account. We recommend using an authenticator app.
                      </p>
                    </div>

                    {/* Toggle switch matching screenshot */}
                    <button
                      id="toggle-two-factor"
                      type="button"
                      onClick={handleToggle2FA}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#0b2b80] focus:ring-offset-2 ${
                        twoFactorEnabled ? "bg-[#0b2b80]" : "bg-slate-300"
                      }`}
                      role="switch"
                      aria-checked={twoFactorEnabled}
                    >
                      <span className="sr-only">Toggle 2FA</span>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                          twoFactorEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SECURITY SUB-TAB: Detailed authentication & passkeys */}
          {activeSubTab === "security" && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    Security Credentials & Keys
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Configure enterprise encryption, hardware security keys, and session policies.
                  </p>
                </div>
                <div className="border-t border-slate-200" />

                <div className="p-6 space-y-6">
                  {/* Password update */}
                  <div className="flex items-start justify-between pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-slate-600" />
                        Account Password
                      </h4>
                      <p className="text-sm text-slate-500">
                        Last changed 42 days ago. Minimum 12 characters with symbol requirements.
                      </p>
                    </div>
                    <button
                      onClick={() => alert("Password reset link dispatched to " + userProfile.email)}
                      className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg cursor-pointer transition-colors"
                    >
                      Update Password
                    </button>
                  </div>

                  {/* Hardware Security Keys */}
                  <div className="flex items-start justify-between pb-6 border-b border-slate-100">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Key className="w-4 h-4 text-[#0b2b80]" />
                        FIDO2 / WebAuthn Hardware Keys
                      </h4>
                      <p className="text-sm text-slate-500">
                        {userProfile.securityKeyCount} registered YubiKey security tokens attached for vault access.
                      </p>
                    </div>
                    <button
                      onClick={() => alert("Ready to register WebAuthn security key. Touch your device.")}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors"
                    >
                      Add Security Key
                    </button>
                  </div>

                  {/* Active Sessions */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-slate-600" />
                      Active Enterprise Sessions
                    </h4>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            Chrome on macOS (Current Session)
                          </p>
                          <p className="text-xs text-slate-500">
                            San Francisco, CA • IP: 198.51.100.24 • AES-256 Encrypted
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                        Current Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PREFERENCES SUB-TAB */}
          {activeSubTab === "preferences" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="p-6">
                <h3 className="text-xl font-bold text-slate-900">
                  Platform & Radar Preferences
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Tune radar notification lead times, default currency, and AI scan sensitivity.
                </p>
              </div>
              <div className="border-t border-slate-200" />

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Default Expiry Notice Lead Time
                    </label>
                    <select
                      defaultValue="30"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value="14">14 Days Prior</option>
                      <option value="30">30 Days Prior (Recommended)</option>
                      <option value="60">60 Days Prior (Enterprise)</option>
                      <option value="90">90 Days Prior</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Preferred Date Format
                    </label>
                    <select
                      defaultValue="YYYY-MM-DD"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Standard)</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (US Standard)</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY (International)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Timezone
                    </label>
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      AI OCR Confidence Threshold
                    </label>
                    <select
                      defaultValue="90"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900"
                    >
                      <option value="85">85% - Standard Tolerance</option>
                      <option value="90">90% - High Precision (Default)</option>
                      <option value="95">95% - Strict Compliance</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ORGANIZATION SUB-TAB */}
          {activeSubTab === "organization" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Organization & Team Members
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage team access, roles, and enterprise seats for {organizationData.name}.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-[#0b2b80] rounded-full">
                    {organizationData.usedSeats} / {organizationData.totalSeats} Seats Used
                  </span>
                </div>
              </div>
              <div className="border-t border-slate-200" />

              {/* Invite member form */}
              <div className="p-6 bg-slate-50/50 border-b border-slate-200">
                <form onSubmit={handleInviteMember} className="flex flex-wrap items-end gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Invite Colleague
                    </label>
                    <input
                      type="email"
                      placeholder="name@securecorp.ai"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                    />
                  </div>

                  <div className="w-36">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Access Role
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as any)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Editor">Editor</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-sm font-medium rounded-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Send Invite</span>
                  </button>
                </form>
              </div>

              {/* Members Table */}
              <div className="p-6">
                <div className="divide-y divide-slate-100">
                  {organizationData.members.map((member) => (
                    <div
                      key={member.id}
                      className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {member.name}
                          </p>
                          <p className="text-xs text-slate-500">{member.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            member.role === "Admin"
                              ? "bg-purple-100 text-purple-800"
                              : member.role === "Editor"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {member.role}
                        </span>

                        <span className="text-xs text-slate-400 hidden sm:inline">
                          {member.lastActive}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
