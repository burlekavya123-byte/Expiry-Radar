import React, { useState } from "react";
import {
  History,
  Sparkles,
  Upload,
  RefreshCw,
  Bell,
  Trash2,
  Shield,
  Download,
  Filter,
} from "lucide-react";
import { ActivityLogItem } from "../types";

interface ActivityViewProps {
  activities: ActivityLogItem[];
}

export const ActivityView: React.FC<ActivityViewProps> = ({ activities }) => {
  const [filterType, setFilterType] = useState<string>("ALL");

  const filteredActivities = activities.filter((act) => {
    if (filterType === "ALL") return true;
    return act.actionType === filterType;
  });

  const getActionIcon = (type: ActivityLogItem["actionType"]) => {
    switch (type) {
      case "AI_SCAN":
        return <Sparkles className="w-4 h-4 text-[#0b2b80]" />;
      case "UPLOAD":
        return <Upload className="w-4 h-4 text-blue-600" />;
      case "RENEW":
        return <RefreshCw className="w-4 h-4 text-emerald-600" />;
      case "ALERT_SENT":
        return <Bell className="w-4 h-4 text-amber-600" />;
      case "SECURITY_EVENT":
        return <Shield className="w-4 h-4 text-purple-600" />;
      default:
        return <History className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div id="activity-view-container" className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Compliance Audit & Activity Log
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable log of document uploads, AI extractions, renewal decisions, and security events.
          </p>
        </div>

        <button
          onClick={() => alert("Exporting SOC 2 Compliance Audit Log (CSV)...")}
          className="flex items-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit CSV</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "ALL", label: "All Activity" },
          { id: "AI_SCAN", label: "AI Scans" },
          { id: "UPLOAD", label: "Uploads" },
          { id: "RENEW", label: "Renewals" },
          { id: "ALERT_SENT", label: "Alerts Dispatched" },
          { id: "SECURITY_EVENT", label: "Security Events" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterType(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filterType === f.id
                ? "bg-[#0b2b80] text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Activity Timeline Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filteredActivities.map((act) => (
            <div
              key={act.id}
              className="p-5 flex items-start gap-4 hover:bg-slate-50/70 transition-colors"
            >
              <img
                src={act.actorAvatar}
                alt={act.actorName}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100 shrink-0 mt-0.5"
                referrerPolicy="no-referrer"
              />

              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {act.actorName}
                    </span>
                    <span className="text-xs text-slate-400">• {act.timestamp}</span>
                  </div>

                  {act.badge && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {act.badge}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {act.description}
                </p>

                {act.documentTitle && (
                  <div className="pt-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0b2b80] bg-blue-50 px-2 py-0.5 rounded">
                      {getActionIcon(act.actionType)}
                      <span>{act.documentTitle}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
