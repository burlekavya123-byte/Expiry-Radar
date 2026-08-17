import React from "react";
import { Search, Bell, ShieldCheck } from "lucide-react";
import { MainNavTab, UserProfile, AlertNotification } from "../types";

interface HeaderProps {
  currentTab: MainNavTab;
  userProfile: UserProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSupport: () => void;
  onOpenNotifications: () => void;
  onNavigateToProfile: () => void;
  notifications: AlertNotification[];
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  userProfile,
  searchQuery,
  onSearchChange,
  onOpenSupport,
  onOpenNotifications,
  onNavigateToProfile,
  notifications,
}) => {
  const getTabTitle = (tab: MainNavTab) => {
    switch (tab) {
      case "dashboard":
        return "Dashboard";
      case "documents":
        return "Documents";
      case "radar":
        return "Expiry Radar";
      case "alerts":
        return "Alerts";
      case "activity":
        return "Activity";
      case "settings":
        return "Settings";
      default:
        return "Expiry Radar";
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header
      id="main-top-header"
      className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 z-10"
    >
      {/* Page Title */}
      <h1
        id="page-header-title"
        className="text-2xl font-bold text-slate-900 tracking-tight"
      >
        {getTabTitle(currentTab)}
      </h1>

      {/* Right Controls */}
      <div className="flex items-center gap-5">
        {/* Search Input Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-64 pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-full text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* Notification Bell */}
        <button
          id="btn-header-notifications"
          onClick={onOpenNotifications}
          className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          title="View Notifications"
        >
          <Bell className="w-5 h-5 text-slate-700" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
          )}
        </button>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* Support Link */}
        <button
          id="btn-header-support"
          onClick={onOpenSupport}
          className="text-sm font-medium text-slate-700 hover:text-[#0b2b80] transition-colors cursor-pointer"
        >
          Support
        </button>

        {/* User Profile Avatar with dropdown tooltip */}
        <div
          id="header-user-avatar"
          onClick={onNavigateToProfile}
          className="relative flex items-center gap-2 cursor-pointer group"
          title={`Signed in as ${userProfile.firstName} ${userProfile.lastName}`}
        >
          <div className="relative">
            <img
              src={userProfile.avatarUrl}
              alt={`${userProfile.firstName} ${userProfile.lastName}`}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-200 group-hover:ring-blue-600 transition-all"
              referrerPolicy="no-referrer"
            />
            {userProfile.twoFactorEnabled && (
              <span
                title="2FA Secured"
                className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center text-white ring-2 ring-white text-[9px]"
              >
                ✓
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
