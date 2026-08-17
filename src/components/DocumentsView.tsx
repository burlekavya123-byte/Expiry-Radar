import React, { useState } from "react";
import {
  Search,
  Filter,
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  MoreVertical,
  Plus,
  Download,
  Trash2,
  RefreshCw,
  LayoutGrid,
  List,
  Sparkles,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { DocumentCategory, DocumentItem, DocumentStatus, RiskLevel } from "../types";
import { calculateDaysRemaining } from "../utils/expiry";

interface DocumentsViewProps {
  documents: DocumentItem[];
  onSelectDocument: (doc: DocumentItem) => void;
  onRenewDocument: (docId: string, additionalMonths: number) => void;
  onDeleteDocument: (docId: string) => void;
  onOpenUpload: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  documents,
  onSelectDocument,
  onRenewDocument,
  onDeleteDocument,
  onOpenUpload,
  searchQuery,
  onSearchChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const getDaysLeft = (expiryDate: string) => calculateDaysRemaining(expiryDate);

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.issuer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === "all" || doc.category === selectedCategory;

    const days = getDaysLeft(doc.expiryDate);
    let matchesStatus = true;
    if (statusFilter === "expiring_soon") matchesStatus = days >= 0 && days <= 30;
    else if (statusFilter === "expired") matchesStatus = days < 0;
    else if (statusFilter === "active") matchesStatus = days > 30;

    const matchesRisk = riskFilter === "all" || doc.riskLevel === riskFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesRisk;
  });

  const categories = [
    "all",
    "Contracts",
    "Licenses & Certifications",
    "Insurance Policies",
    "Legal & Compliance",
    "Identity & Visas",
    "Real Estate & Leases",
  ];

  return (
    <div id="documents-view-container" className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Document Repository & Compliance Vault
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {filteredDocuments.length} of {documents.length} documents tracked with automated OCR expiry intelligence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                viewMode === "table"
                  ? "bg-white text-[#0b2b80] shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white text-[#0b2b80] shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onOpenUpload}
            className="flex items-center gap-2 px-4 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search bar inside view */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by title, vendor, tags, or holder..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            />
          </div>

          {/* Status filter buttons */}
          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200">
            {["all", "active", "expiring_soon", "expired"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-white text-[#0b2b80] shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {st === "all"
                  ? "All Status"
                  : st === "expiring_soon"
                  ? "Expiring (<30d)"
                  : st}
              </button>
            ))}
          </div>

          {/* Risk Level Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Risk:</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
            >
              <option value="all">All Risk Tiers</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#0b2b80] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat === "all" ? "All Categories" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Table or Grid */}
      {viewMode === "table" ? (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Document Title & Issuer</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Expiration Date</th>
                  <th className="py-3.5 px-4">Auto-Renew</th>
                  <th className="py-3.5 px-4">Risk Level</th>
                  <th className="py-3.5 px-4">AI Score</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDocuments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="text-sm font-semibold">No documents match your filter.</p>
                      <button
                        onClick={() => {
                          setSelectedCategory("all");
                          setStatusFilter("all");
                          setRiskFilter("all");
                          onSearchChange("");
                        }}
                        className="mt-2 text-xs text-[#0b2b80] font-bold hover:underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredDocuments.map((doc) => {
                    const days = getDaysLeft(doc.expiryDate);
                    const isPast = days < 0;
                    const isUrgent = days >= 0 && days <= 30;

                    return (
                      <tr
                        key={doc.id}
                        className="hover:bg-blue-50/30 transition-colors group cursor-pointer"
                        onClick={() => onSelectDocument(doc)}
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white shrink-0 ${
                                isPast
                                  ? "bg-rose-600"
                                  : isUrgent
                                  ? "bg-amber-600"
                                  : "bg-[#0b2b80]"
                              }`}
                            >
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="overflow-hidden">
                              <p className="font-bold text-slate-900 group-hover:text-[#0b2b80] transition-colors truncate max-w-xs sm:max-w-sm">
                                {doc.title}
                              </p>
                              <span className="text-[11px] text-slate-400 block truncate">
                                Issuer: {doc.issuer}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-medium text-slate-600 whitespace-nowrap">
                          {doc.category}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-bold px-2 py-0.5 rounded ${
                                isPast
                                  ? "bg-rose-100 text-rose-800"
                                  : isUrgent
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {isPast ? "EXPIRED" : `${days}d left`}
                            </span>
                            <span className="text-slate-500 text-[11px]">
                              ({doc.expiryDate})
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              doc.autoRenew
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {doc.autoRenew ? "Auto-renews" : "Manual"}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              doc.riskLevel === "Critical"
                                ? "bg-rose-100 text-rose-800"
                                : doc.riskLevel === "High"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {doc.riskLevel}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-emerald-700 font-bold text-[11px] flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            {(doc.confidenceScore * 100).toFixed(0)}%
                          </span>
                        </td>

                        <td className="py-3.5 px-5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => onRenewDocument(doc.id, 12)}
                              title="Quick Renew +1 Year"
                              className="p-1.5 text-slate-500 hover:text-[#0b2b80] hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onSelectDocument(doc)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-[#0b2b80] hover:text-white text-slate-700 font-semibold rounded text-[11px] transition-colors cursor-pointer"
                            >
                              Inspect
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocuments.map((doc) => {
            const days = getDaysLeft(doc.expiryDate);
            const isPast = days < 0;
            const isUrgent = days >= 0 && days <= 30;

            return (
              <div
                key={doc.id}
                onClick={() => onSelectDocument(doc)}
                className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0b2b80]">
                      {doc.category}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isPast
                          ? "bg-rose-100 text-rose-800"
                          : isUrgent
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {isPast ? "EXPIRED" : `${days}d Left`}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#0b2b80] transition-colors line-clamp-2 leading-snug">
                      {doc.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 truncate">
                      Issuer: {doc.issuer}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {doc.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Due: {doc.expiryDate}</span>
                  <span className="font-bold text-[#0b2b80] group-hover:underline">
                    Inspect & Renew →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
