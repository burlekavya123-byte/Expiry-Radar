import React from "react";
import {
  LayoutGrid,
  FileText,
  Radio,
  Bell,
  History,
  Settings,
  HelpCircle,
  LogOut,
  Upload,
  ShieldAlert,
} from "lucide-react";
import { MainNavTab } from "../types";

interface SidebarProps {
  currentTab: MainNavTab;
  onSelectTab: (tab: MainNavTab) => void;
  onOpenUpload: () => void;
  onOpenHelp: () => void;
  unreadAlertsCount: number;
  expiringCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  onOpenUpload,
  onOpenHelp,
  unreadAlertsCount,
  expiringCount,
}) => {
  const navItems = [
    {
      id: "dashboard" as MainNavTab,
      label: "Dashboard",
      icon: LayoutGrid,
    },
    {
      id: "documents" as MainNavTab,
      label: "Documents",
      icon: FileText,
      badge: expiringCount > 0 ? `${expiringCount}` : undefined,
      badgeColor: "bg-amber-100 text-amber-800",
    },
    {
      id: "radar" as MainNavTab,
      label: "Expiry Radar",
      icon: Radio,
    },
    {
      id: "alerts" as MainNavTab,
      label: "Alerts",
      icon: Bell,
      badge: unreadAlertsCount > 0 ? `${unreadAlertsCount}` : undefined,
      badgeColor: "bg-rose-100 text-rose-700",
    },
    {
      id: "activity" as MainNavTab,
      label: "Activity",
      icon: History,
    },
    {
      id: "settings" as MainNavTab,
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <aside
      id="main-sidebar"
      className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none"
    >
      {/* Top Header & Brand */}
      <div className="p-5">
        {/* Brand Logo & Name */}
        <div
          id="brand-header"
          onClick={() => onSelectTab("dashboard")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          {/* Logo icon matching screenshot */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-blue-900 flex items-center justify-center shadow-xs text-white ring-2 ring-blue-600/20">
            <svg
              className="w-6 h-6 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3a9 9 0 0 1 9 9" opacity="0.6" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
          </div>

          <div className="flex flex-col">
            <span className="text-[17px] font-bold text-slate-900 tracking-tight leading-tight">
              Expiry Radar
            </span>
            <span className="text-xs font-medium text-slate-500">
              Secure Document AI
            </span>
          </div>
        </div>

        {/* Upload Document Primary Button */}
        <button
          id="btn-sidebar-upload-document"
          onClick={onOpenUpload}
          className="w-full mt-6 flex items-center justify-center gap-2 bg-[#0b2b80] hover:bg-[#081e5b] active:scale-[0.99] text-white font-medium py-2.5 px-4 rounded-lg shadow-xs transition-all duration-150 text-sm cursor-pointer"
        >
          <Upload className="w-4 h-4 text-blue-100" />
          <span>Upload Document</span>
        </button>

        {/* Navigation Items */}
        <nav id="sidebar-nav" className="mt-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#dbe7ff] text-[#0b2b80] font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] ${
                      isActive ? "text-[#0b2b80]" : "text-slate-500"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-slate-200 space-y-1">
        <button
          id="btn-sidebar-help-center"
          onClick={onOpenHelp}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-[18px] h-[18px] text-slate-500" />
          <span>Help Center</span>
        </button>

        <button
          id="btn-sidebar-logout"
          onClick={() => {
            if (confirm("Sign out of Expiry Radar secure session?")) {
              window.location.reload();
            }
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-[18px] h-[18px] text-slate-500 hover:text-rose-600" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
