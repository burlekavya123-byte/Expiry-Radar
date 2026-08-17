import React from "react";
import {
  FileText,
  AlertTriangle,
  Radio,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  Upload,
  ChevronRight,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { DocumentItem, ActivityLogItem, MainNavTab } from "../types";
import { calculateDaysRemaining, formatFriendlyDate } from "../utils/expiry";

interface DashboardViewProps {
  documents: DocumentItem[];
  activities: ActivityLogItem[];
  onSelectDocument: (doc: DocumentItem) => void;
  onNavigateTab: (tab: MainNavTab) => void;
  onOpenUpload: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  documents,
  activities,
  onSelectDocument,
  onNavigateTab,
  onOpenUpload,
}) => {
  const getDaysLeft = (expiryDate: string) => calculateDaysRemaining(expiryDate);

  const totalDocs = documents.length;
  const expiringSoon = documents.filter((d) => {
    const days = getDaysLeft(d.expiryDate);
    return days >= 0 && days <= 30;
  });
  const expiredDocs = documents.filter((d) => getDaysLeft(d.expiryDate) < 0);
  const activeDocs = documents.filter((d) => getDaysLeft(d.expiryDate) > 30);

  // Health score calculation
  const complianceScore = Math.max(
    65,
    Math.round(100 - (expiredDocs.length * 12 + expiringSoon.length * 4))
  );

  // Urgent list sorted by days remaining
  const urgentQueue = [...documents].sort(
    (a, b) => getDaysLeft(a.expiryDate) - getDaysLeft(b.expiryDate)
  );

  // Category counts
  const categoryCounts = documents.reduce((acc, doc) => {
    acc[doc.category] = (acc[doc.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div id="dashboard-view-container" className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Welcome / Hero Bar */}
      <div className="bg-gradient-to-r from-[#0b2b80] via-[#103b9e] to-[#1e40af] rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-xs text-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-blue-200" />
            <span>Secure Document AI Active</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Compliance & Document Expiry Radar
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
            Continuous radar monitoring active across {totalDocs} enterprise agreements, licenses, and insurance policies.
            {expiringSoon.length > 0 && (
              <span className="font-bold text-amber-300 ml-1">
                {expiringSoon.length} documents need attention within 30 days.
              </span>
            )}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigateTab("radar")}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg backdrop-blur-xs transition-colors cursor-pointer"
          >
            Open Expiry Radar
          </button>
          <button
            onClick={onOpenUpload}
            className="px-5 py-2.5 bg-white text-[#0b2b80] hover:bg-blue-50 text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            + Upload Document
          </button>
        </div>
      </div>

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Documents */}
        <div
          onClick={() => onNavigateTab("documents")}
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-blue-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Monitored Vault
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0b2b80] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalDocs}</span>
            <span className="text-xs font-medium text-slate-500">Documents</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>100% Encrypted & AI Verified</span>
          </p>
        </div>

        {/* Expiring Soon */}
        <div
          onClick={() => onNavigateTab("radar")}
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Expiring in 30 Days
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">
              {expiringSoon.length}
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
              Urgent Notice
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Requires renewal or notice waiver</p>
        </div>

        {/* Already Expired */}
        <div
          onClick={() => onNavigateTab("documents")}
          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-rose-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Past Due / Expired
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-rose-600">
              {expiredDocs.length}
            </span>
            <span className="text-xs font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
              Non-Compliant
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Immediate remediation required</p>
        </div>

        {/* Compliance Health Score */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Compliance Health Score
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{complianceScore}%</span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              Audit Ready
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Based on active SLAs & certificates</p>
        </div>
      </div>

      {/* Main Grid: Urgent Attention List & Radar Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Urgent Expirations Table (Left 8 Cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Action Required: Upcoming Expirations
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sorted by impending expiration date and cancellation notice deadlines.
              </p>
            </div>

            <button
              onClick={() => onNavigateTab("documents")}
              className="text-xs font-semibold text-[#0b2b80] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All Documents</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {urgentQueue.slice(0, 5).map((doc) => {
              const days = getDaysLeft(doc.expiryDate);
              const isPast = days < 0;
              const isUrgent = days <= 30;

              return (
                <div
                  key={doc.id}
                  onClick={() => onSelectDocument(doc)}
                  className="p-4 hover:bg-slate-50 flex items-center justify-between gap-4 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3.5 overflow-hidden">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
                        isPast
                          ? "bg-rose-100 text-rose-700"
                          : isUrgent
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-50 text-[#0b2b80]"
                      }`}
                    >
                      <FileText className="w-5 h-5" />
                    </div>

                    <div className="overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">
                          {doc.category}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[11px] text-slate-400 truncate">
                          {doc.issuer}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 truncate group-hover:text-[#0b2b80]">
                        {doc.title}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          isPast
                            ? "bg-rose-100 text-rose-800"
                            : isUrgent
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {isPast ? "EXPIRED" : `${days} Days Left`}
                      </span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">
                        Due: {formatFriendlyDate(doc.expiryDate)}
                      </span>
                    </div>

                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Category Breakdown & Quick Radar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Radar Teaser */}
          <div
            onClick={() => onNavigateTab("radar")}
            className="bg-slate-950 border border-slate-800 rounded-2xl p-6 text-white shadow-md relative overflow-hidden cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  Radar Radar Scan
                </span>
              </div>
              <span className="text-[10px] text-slate-400 group-hover:text-white flex items-center gap-1">
                Full View →
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4">
              Radar actively sweeping across 4 concentric horizon zones.
            </p>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="p-2.5 bg-rose-950/60 border border-rose-800/60 rounded-lg">
                <span className="block text-rose-400 font-bold">{expiringSoon.length} Critical</span>
                <span className="text-[10px] text-rose-500/80">0-30 Days</span>
              </div>
              <div className="p-2.5 bg-blue-950/60 border border-blue-800/60 rounded-lg">
                <span className="block text-blue-400 font-bold">{activeDocs.length} Safe</span>
                <span className="text-[10px] text-blue-500/80">30+ Days</span>
              </div>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Vault Categories
            </h3>

            <div className="space-y-3">
              {Object.entries(categoryCounts).map(([cat, count]) => {
                const countNum = Number(count);
                const pct = Math.round((countNum / Math.max(totalDocs, 1)) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span className="truncate pr-2">{cat}</span>
                      <span className="text-slate-400">{countNum} docs ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#0b2b80] h-full rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
