import React, { useState } from "react";
import {
  X,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  Send,
  RefreshCw,
  Trash2,
  Download,
  Building,
  ShieldAlert,
  Tag,
  ExternalLink,
  Bot,
  CheckSquare,
  Square,
  CalendarPlus,
  DollarSign,
} from "lucide-react";
import confetti from "canvas-confetti";
import { DocumentItem } from "../types";
import {
  calculateDaysRemaining,
  calculateNoticeDeadline,
  formatFriendlyDate,
} from "../utils/expiry";
import {
  generateICalendarForDocument,
  triggerFileDownload,
} from "../utils/export";

interface DocumentDrawerProps {
  document: DocumentItem | null;
  isOpen: boolean;
  onClose: () => void;
  onRenewDocument: (docId: string, additionalMonths: number) => void;
  onDeleteDocument: (docId: string) => void;
}

export const DocumentDrawer: React.FC<DocumentDrawerProps> = ({
  document,
  isOpen,
  onClose,
  onRenewDocument,
  onDeleteDocument,
}) => {
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [completedActions, setCompletedActions] = useState<Record<string, boolean>>({});
  const [renewMonths, setRenewMonths] = useState<number>(12);

  if (!isOpen || !document) return null;

  const diffDays = calculateDaysRemaining(document.expiryDate);
  const { deadlineDateStr, daysRemainingToNotice } = calculateNoticeDeadline(
    document.expiryDate,
    document.noticePeriodDays
  );

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim() || isAskingAi) return;

    setIsAskingAi(true);
    setAiAnswer(null);

    try {
      const res = await fetch("/api/ai/ask-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document,
          question: aiQuestion,
        }),
      });
      const data = await res.json();
      setAiAnswer(data.answer);
    } catch (err) {
      setAiAnswer(
        "AI Assistant is currently offline. Based on document terms, renewal must be initiated before the notice period."
      );
    } finally {
      setIsAskingAi(false);
    }
  };

  const handleRenew = (months = renewMonths) => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
    });
    onRenewDocument(document.id, months);
  };

  const handleCalendarSync = () => {
    const icsData = generateICalendarForDocument(document);
    triggerFileDownload(
      icsData,
      `reminder-${document.id}.ics`,
      "text/calendar"
    );
  };

  const handleExportSingleAudit = () => {
    const auditRecord = [
      "Field,Value",
      `"Document ID","${document.id}"`,
      `"Title","${document.title.replace(/"/g, '""')}"`,
      `"Category","${document.category}"`,
      `"Issuer","${document.issuer.replace(/"/g, '""')}"`,
      `"Holder","${document.holderName.replace(/"/g, '""')}"`,
      `"Issue Date","${document.issueDate}"`,
      `"Expiry Date","${document.expiryDate}"`,
      `"Days Remaining","${diffDays}"`,
      `"Notice Cutoff Date","${deadlineDateStr}"`,
      `"Notice Requirement (Days)","${document.noticePeriodDays}"`,
      `"Auto-Renew","${document.autoRenew ? "Yes" : "No"}"`,
      `"Risk Level","${document.riskLevel}"`,
      `"Status","${document.status}"`,
      `"Estimated Value","${document.estimatedValue || "N/A"}"`,
      `"AI Verification Score","${(document.confidenceScore * 100).toFixed(0)}%"`,
      `"Renewal Terms","${document.renewalTerms.replace(/"/g, '""')}"`,
      `"Executive Summary","${document.summary.replace(/"/g, '""')}"`,
    ].join("\n");

    triggerFileDownload(
      auditRecord,
      `compliance-cert-${document.id}.csv`,
      "text/csv"
    );
  };

  const toggleAction = (idx: number) => {
    setCompletedActions((prev) => ({
      ...prev,
      [`${document.id}-${idx}`]: !prev[`${document.id}-${idx}`],
    }));
  };

  return (
    <div
      id="document-drawer-overlay"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        id="document-drawer-panel"
        className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between">
          <div className="space-y-1 pr-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0b2b80]">
                {document.category}
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  document.riskLevel === "Critical"
                    ? "bg-rose-100 text-rose-800"
                    : document.riskLevel === "High"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {document.riskLevel} Risk
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {document.title}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              ID: {document.documentNumber || document.id} • Issuer: {document.issuer}
            </p>
          </div>

          <button
            id="btn-close-drawer"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Scroll */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Expiry Countdown Card */}
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              diffDays < 0
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : diffDays <= 30
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-blue-50/70 border-blue-200 text-[#0b2b80]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-2xs ${
                  diffDays < 0 ? "bg-rose-600" : diffDays <= 30 ? "bg-amber-600" : "bg-[#0b2b80]"
                }`}
              >
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Radar Expiration Status
                </p>
                <p className="text-sm font-bold">
                  {diffDays < 0
                    ? `EXPIRED (${Math.abs(diffDays)} Days Past Due)`
                    : diffDays === 0
                    ? "EXPIRES TODAY"
                    : `${diffDays} Days Remaining (Due ${formatFriendlyDate(document.expiryDate)})`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleCalendarSync}
                className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer"
                title="Download iCal reminder event"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Sync Cal</span>
              </button>

              <button
                onClick={() => handleRenew(12)}
                className="px-3.5 py-1.5 bg-[#0b2b80] hover:bg-[#081e5b] text-white font-bold text-xs rounded-lg shadow-2xs cursor-pointer"
              >
                +1 Yr Renew
              </button>
            </div>
          </div>

          {/* Key Intelligence Grid */}
          <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Document Intelligence & Rules
            </h4>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">Issue Date</span>
                <span className="font-semibold text-slate-900">{formatFriendlyDate(document.issueDate)}</span>
              </div>

              <div>
                <span className="text-slate-500 block">Expiration Date</span>
                <span className="font-semibold text-rose-700">{formatFriendlyDate(document.expiryDate)}</span>
              </div>

              <div>
                <span className="text-slate-500 block">Notice Cutoff Deadline</span>
                <span className="font-semibold text-amber-900">
                  {formatFriendlyDate(deadlineDateStr)} ({document.noticePeriodDays}d Notice)
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Auto-Renewal Clause</span>
                <span className="font-semibold text-slate-900">
                  {document.autoRenew ? "✅ Yes (Auto-renews)" : "❌ No (Manual Action Required)"}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Holder / Team</span>
                <span className="font-semibold text-slate-900">{document.holderName}</span>
              </div>

              <div>
                <span className="text-slate-500 block">AI OCR Confidence</span>
                <span className="font-bold text-emerald-700">
                  {(document.confidenceScore * 100).toFixed(0)}% Verified
                </span>
              </div>

              {document.estimatedValue && (
                <div className="col-span-2 flex items-center gap-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900">
                  <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">Estimated Contract/Policy Value:</span>
                  <span className="font-bold">{document.estimatedValue}</span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200">
              <span className="text-slate-500 block text-xs mb-1">Renewal Terms</span>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                {document.renewalTerms}
              </p>
            </div>
          </div>

          {/* Document Summary */}
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Executive AI Summary
            </h4>
            <p className="text-xs text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-xl p-3.5">
              {document.summary}
            </p>
          </div>

          {/* Action Checklist */}
          {document.actionItems && document.actionItems.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Compliance Action Checklist
              </h4>
              <div className="space-y-2">
                {document.actionItems.map((item, idx) => {
                  const isDone = completedActions[`${document.id}-${idx}`];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleAction(idx)}
                      className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                        isDone
                          ? "bg-emerald-50/60 border-emerald-200 text-emerald-900 line-through"
                          : "bg-white border-slate-200 hover:border-blue-400 text-slate-800"
                      }`}
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className="font-medium">{item}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ask AI Assistant Widget */}
          <div className="bg-gradient-to-br from-blue-50/70 to-indigo-50/50 border border-blue-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0b2b80]">
              <Sparkles className="w-4 h-4 text-blue-700" />
              <span>Ask Document AI Assistant</span>
            </div>

            <form onSubmit={handleAskAi} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g., What happens if we miss the notice deadline?"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-blue-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
              <button
                type="submit"
                disabled={isAskingAi}
                className="px-3 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isAskingAi ? "..." : <Send className="w-3.5 h-3.5" />}
              </button>
            </form>

            {aiAnswer && (
              <div className="p-3 bg-white rounded-lg border border-blue-100 text-xs text-slate-800 leading-relaxed shadow-2xs animate-in fade-in">
                <p className="font-semibold text-[#0b2b80] mb-1 flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" />
                  Gemini Legal AI:
                </p>
                <p>{aiAnswer}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              if (confirm(`Remove "${document.title}" from Expiry Radar?`)) {
                onDeleteDocument(document.id);
                onClose();
              }
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-800 p-2 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Document</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportSingleAudit}
              className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit</span>
            </button>

            <select
              value={renewMonths}
              onChange={(e) => setRenewMonths(Number(e.target.value))}
              className="px-2.5 py-2 bg-white border border-slate-300 text-xs rounded-lg font-medium text-slate-700 focus:outline-none"
            >
              <option value={6}>+6 Months</option>
              <option value={12}>+1 Year</option>
              <option value={24}>+2 Years</option>
            </select>

            <button
              onClick={() => handleRenew(renewMonths)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Renew Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
