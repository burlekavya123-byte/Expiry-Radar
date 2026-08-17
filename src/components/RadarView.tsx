import React, { useState } from "react";
import {
  Radio,
  Clock,
  ShieldAlert,
  AlertTriangle,
  FileText,
  Calendar,
  Layers,
  ChevronRight,
  Filter,
  Sparkles,
  Search,
  Download,
  Flame,
} from "lucide-react";
import { DocumentCategory, DocumentItem } from "../types";
import { calculateDaysRemaining, calculateNoticeDeadline, formatFriendlyDate } from "../utils/expiry";
import { exportDocumentsToCSV } from "../utils/export";

interface RadarViewProps {
  documents: DocumentItem[];
  onSelectDocument: (doc: DocumentItem) => void;
  onOpenUpload: () => void;
}

export const RadarView: React.FC<RadarViewProps> = ({
  documents,
  onSelectDocument,
  onOpenUpload,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [hoveredDoc, setHoveredDoc] = useState<DocumentItem | null>(null);
  const [viewMode, setViewMode] = useState<"radar" | "timeline">("radar");
  const [urgencyFilter, setUrgencyFilter] = useState<"all" | "critical" | "caution" | "planning" | "safe">("all");

  const getDaysLeft = (expiryDate: string) => calculateDaysRemaining(expiryDate);

  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCategory === "all" || doc.category === selectedCategory;
    if (!matchesCategory) return false;

    const days = getDaysLeft(doc.expiryDate);
    if (urgencyFilter === "critical") return days <= 30;
    if (urgencyFilter === "caution") return days > 30 && days <= 60;
    if (urgencyFilter === "planning") return days > 60 && days <= 90;
    if (urgencyFilter === "safe") return days > 90;
    return true;
  });

  // Calculate radar coordinate (distance & angle)
  const getRadarCoordinates = (doc: DocumentItem, index: number, total: number) => {
    const days = getDaysLeft(doc.expiryDate);
    let radiusPercent = 85;

    if (days <= 0) radiusPercent = 14;
    else if (days <= 30) radiusPercent = 18 + (days / 30) * 15;
    else if (days <= 60) radiusPercent = 38 + ((days - 30) / 30) * 16;
    else if (days <= 90) radiusPercent = 58 + ((days - 60) / 30) * 16;
    else radiusPercent = 78 + Math.min(days - 90, 100) / 10;

    // Distribute angle nicely across 360 degrees with unique offset per index
    const angleDeg = (index * (360 / Math.max(total, 1)) + (index % 2 === 0 ? 15 : -25)) % 360;
    const angleRad = (angleDeg * Math.PI) / 180;

    // Center is (50%, 50%)
    const x = 50 + (radiusPercent / 2) * Math.cos(angleRad);
    const y = 50 + (radiusPercent / 2) * Math.sin(angleRad);

    return { x, y, days, angleDeg };
  };

  const categories = [
    "all",
    "Contracts",
    "Licenses & Certifications",
    "Insurance Policies",
    "Legal & Compliance",
    "Identity & Visas",
    "Real Estate & Leases",
  ];

  const criticalCount = documents.filter((d) => getDaysLeft(d.expiryDate) <= 30).length;
  const cautionCount = documents.filter((d) => {
    const days = getDaysLeft(d.expiryDate);
    return days > 30 && days <= 60;
  }).length;
  const planningCount = documents.filter((d) => {
    const days = getDaysLeft(d.expiryDate);
    return days > 60 && days <= 90;
  }).length;
  const safeCount = documents.filter((d) => getDaysLeft(d.expiryDate) > 90).length;

  return (
    <div id="radar-view-container" className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner / Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0b2b80] text-white flex items-center justify-center shadow-2xs">
              <Radio className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Compliance Expiry Radar
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Visual neural radar detecting contract terminations, certificate deadlines, and renewal notice traps in real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switch */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              onClick={() => setViewMode("radar")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "radar"
                  ? "bg-white text-[#0b2b80] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Radar Scope
            </button>
            <button
              onClick={() => setViewMode("timeline")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "timeline"
                  ? "bg-white text-[#0b2b80] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Horizon Timeline
            </button>
          </div>

          <button
            onClick={() => exportDocumentsToCSV(documents)}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="Download CSV compliance report"
          >
            <Download className="w-3.5 h-3.5" />
            Export Vault
          </button>

          <button
            onClick={onOpenUpload}
            className="px-4 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            + Scan Document
          </button>
        </div>
      </div>

      {/* Category Pills & Urgency Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-3xl">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#0b2b80] text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {cat === "all" ? "All Vault Categories" : cat}
            </button>
          ))}
        </div>

        {/* Quick Urgency Toggles */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => setUrgencyFilter("all")}
            className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
              urgencyFilter === "all" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All ({documents.length})
          </button>
          <button
            onClick={() => setUrgencyFilter("critical")}
            className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
              urgencyFilter === "critical" ? "bg-rose-600 text-white font-bold" : "text-rose-600 hover:bg-rose-50"
            }`}
          >
            Critical ({criticalCount})
          </button>
          <button
            onClick={() => setUrgencyFilter("caution")}
            className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
              urgencyFilter === "caution" ? "bg-amber-500 text-white font-bold" : "text-amber-600 hover:bg-amber-50"
            }`}
          >
            Caution ({cautionCount})
          </button>
        </div>
      </div>

      {/* Main Radar Screen Layout */}
      {viewMode === "radar" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Radar Screen Visualizer */}
          <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center min-h-[540px]">
            {/* Ambient Cyber Grid Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />

            {/* Concentric Radar Circles */}
            <div className="relative w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full border border-slate-800 flex items-center justify-center">
              {/* Outer Ring 4: Safe Horizon (>90 Days) */}
              <div className="absolute inset-0 rounded-full border border-emerald-950/60 bg-emerald-950/10" />
              <span className="absolute top-2.5 text-[10px] font-mono uppercase tracking-widest text-emerald-600">
                Safe Horizon (90+ Days)
              </span>

              {/* Ring 3: Planning Horizon (60-90 Days) */}
              <div className="absolute w-[74%] h-[74%] rounded-full border border-blue-900/60 bg-blue-950/20" />
              <span className="absolute top-[15%] text-[9px] font-mono uppercase tracking-widest text-blue-500">
                Planning (60-90d)
              </span>

              {/* Ring 2: Caution Zone (30-60 Days) */}
              <div className="absolute w-[50%] h-[50%] rounded-full border border-amber-900/60 bg-amber-950/30" />
              <span className="absolute top-[27%] text-[9px] font-mono uppercase tracking-widest text-amber-500 font-bold">
                Caution (30-60d)
              </span>

              {/* Center Ring 1: Critical (0-30 Days) */}
              <div className="absolute w-[28%] h-[28%] rounded-full border-2 border-rose-600/70 bg-rose-950/50 flex items-center justify-center">
                <span className="text-[9px] font-mono uppercase font-black tracking-wider text-rose-400 animate-pulse text-center">
                  CRITICAL<br />0-30d
                </span>
              </div>

              {/* Crosshair Axes */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-slate-800/80 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-slate-800/80 pointer-events-none" />

              {/* Rotating Radar Sweep Line */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none origin-center"
                style={{
                  background:
                    "conic-gradient(from 0deg, rgba(59, 130, 246, 0.45) 0deg, rgba(59, 130, 246, 0) 65deg)",
                  animation: "spin 6s linear infinite",
                }}
              />

              {/* Radar Blips */}
              {filteredDocs.map((doc, idx) => {
                const { x, y, days } = getRadarCoordinates(doc, idx, filteredDocs.length);
                const isCritical = days <= 30;
                const isCaution = days > 30 && days <= 60;
                const isHovered = hoveredDoc?.id === doc.id;

                return (
                  <button
                    key={doc.id}
                    onClick={() => onSelectDocument(doc)}
                    onMouseEnter={() => setHoveredDoc(doc)}
                    onMouseLeave={() => setHoveredDoc(null)}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer focus:outline-none"
                  >
                    {/* Blip Ping Wave */}
                    {isCritical && (
                      <span className="absolute -inset-2 rounded-full bg-rose-500/40 animate-ping" />
                    )}

                    {/* Blip Circle */}
                    <div
                      className={`w-4 h-4 rounded-full border-2 shadow-lg transition-transform ${
                        isHovered ? "scale-150 ring-4 ring-white/50" : "scale-100"
                      } ${
                        days < 0
                          ? "bg-rose-600 border-white text-white"
                          : isCritical
                          ? "bg-rose-500 border-rose-200"
                          : isCaution
                          ? "bg-amber-400 border-amber-100"
                          : "bg-blue-400 border-blue-100"
                      }`}
                    />

                    {/* Miniature Title Label */}
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] font-mono text-slate-300 bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                      {doc.title.slice(0, 22)}... ({days}d)
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Radar Scope Stats Footer */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <span>Critical (0-30d): <strong>{criticalCount}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span>Caution (31-60d): <strong>{cautionCount}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                <span>Planning (61-90d): <strong>{planningCount}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Safe (90+d): <strong>{safeCount}</strong></span>
              </div>
            </div>
          </div>

          {/* Right Inspection & Priority Radar Feed */}
          <div className="lg:col-span-4 space-y-4">
            {/* Active Hover / Focus Preview Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Radar Target Focus
              </h3>

              {hoveredDoc ? (
                <div className="space-y-3 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 text-[#0b2b80]">
                      {hoveredDoc.category}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        getDaysLeft(hoveredDoc.expiryDate) <= 30
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {getDaysLeft(hoveredDoc.expiryDate)} Days Left
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 leading-snug">
                    {hoveredDoc.title}
                  </h4>
                  <p className="text-xs text-slate-500">Issuer: {hoveredDoc.issuer}</p>

                  {/* Notice Deadline Warning */}
                  {hoveredDoc.noticePeriodDays > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">
                          Notice Cutoff: {calculateNoticeDeadline(hoveredDoc.expiryDate, hoveredDoc.noticePeriodDays).deadlineDateStr}
                        </span>
                        <p className="text-[11px] text-amber-700 mt-0.5">
                          Requires {hoveredDoc.noticePeriodDays} days advance notice before termination.
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-700 line-clamp-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {hoveredDoc.summary}
                  </p>

                  <button
                    onClick={() => onSelectDocument(hoveredDoc)}
                    className="w-full py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-xs font-semibold rounded-lg shadow-2xs cursor-pointer"
                  >
                    Inspect Document & Renew
                  </button>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 space-y-2">
                  <Radio className="w-8 h-8 mx-auto text-slate-300 animate-pulse" />
                  <p className="text-xs">Hover or click any blip on the radar scope to preview target details.</p>
                </div>
              )}
            </div>

            {/* High Priority Expirations Queue */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                <span>Urgent Radar Targets</span>
                <Flame className="w-3.5 h-3.5 text-rose-500" />
              </h3>

              <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto">
                {documents
                  .sort((a, b) => getDaysLeft(a.expiryDate) - getDaysLeft(b.expiryDate))
                  .slice(0, 5)
                  .map((doc) => {
                    const days = getDaysLeft(doc.expiryDate);
                    return (
                      <div
                        key={doc.id}
                        onClick={() => onSelectDocument(doc)}
                        className="py-2.5 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg cursor-pointer transition-colors"
                      >
                        <div className="space-y-0.5 overflow-hidden pr-2">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {doc.title}
                          </p>
                          <span className="text-[11px] text-slate-400 block truncate">
                            {doc.issuer}
                          </span>
                        </div>

                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                            days < 0
                              ? "bg-rose-600 text-white"
                              : days <= 30
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {days < 0 ? "EXPIRED" : `${days}d`}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Horizon Linear Timeline Mode */
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900">
            Linear Compliance Horizon Schedule
          </h3>

          <div className="relative pl-6 border-l-2 border-blue-200 space-y-6">
            {filteredDocs
              .sort((a, b) => getDaysLeft(a.expiryDate) - getDaysLeft(b.expiryDate))
              .map((doc) => {
                const days = getDaysLeft(doc.expiryDate);
                const isCritical = days <= 30;
                const { deadlineDateStr, daysRemainingToNotice } = calculateNoticeDeadline(doc.expiryDate, doc.noticePeriodDays);

                return (
                  <div
                    key={doc.id}
                    onClick={() => onSelectDocument(doc)}
                    className="relative bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 p-4 rounded-xl cursor-pointer transition-all group"
                  >
                    {/* Bullet marker */}
                    <div
                      className={`absolute -left-[31px] top-4 w-4 h-4 rounded-full ring-4 ring-white ${
                        isCritical ? "bg-rose-500" : "bg-[#0b2b80]"
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-500">
                            {doc.category}
                          </span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs font-bold text-slate-700">
                            Issuer: {doc.issuer}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-0.5 group-hover:text-[#0b2b80]">
                          {doc.title}
                        </h4>
                        {doc.noticePeriodDays > 0 && (
                          <p className="text-[11px] text-amber-700 mt-1">
                            Notice deadline: {deadlineDateStr} ({daysRemainingToNotice} days remaining)
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            days < 0
                              ? "bg-rose-600 text-white"
                              : isCritical
                              ? "bg-rose-100 text-rose-800"
                              : "bg-blue-100 text-[#0b2b80]"
                          }`}
                        >
                          {days < 0 ? "EXPIRED" : `Due in ${days} Days (${formatFriendlyDate(doc.expiryDate)})`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

