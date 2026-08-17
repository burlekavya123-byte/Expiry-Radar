import React, { useState, useRef } from "react";
import {
  X,
  Upload,
  Sparkles,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Calendar,
  ShieldAlert,
  Building,
  Tag,
  ArrowRight,
} from "lucide-react";
import { DocumentCategory, DocumentItem, RiskLevel } from "../types";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDocument: (doc: DocumentItem) => void;
}

const samplePresets = [
  {
    name: "Enterprise Cloud Agreement (AWS)",
    category: "Contracts" as DocumentCategory,
    text: "MASTER SERVICES AGREEMENT between Amazon Web Services and SecureCorp Global. Valid until 2026-08-31. 60-day notice required for non-renewal. Annual value $340,000.",
  },
  {
    name: "ISO 27001 Security Certificate",
    category: "Licenses & Certifications" as DocumentCategory,
    text: "ISO/IEC 27001:2022 Certification of Registration. Issued by BSI Assurance. Valid through 2026-09-14. Annual audit required.",
  },
  {
    name: "Commercial Property Lease",
    category: "Real Estate & Leases" as DocumentCategory,
    text: "Commercial Lease Agreement for 500 Howard St, San Francisco. Expiration Date: 2026-09-30. 90-day renewal option window.",
  },
  {
    name: "Cyber Risk & E&O Insurance Policy",
    category: "Insurance Policies" as DocumentCategory,
    text: "Technology Errors & Omissions Policy #CHB-99214. Effective until 2026-09-24. Underwritten by Chubb.",
  },
];

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onAddDocument,
}) => {
  const [step, setStep] = useState<"upload" | "scanning" | "review">("upload");
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>("");
  const [scanningProgress, setScanningProgress] = useState(0);

  // Extracted/Edited fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("Contracts");
  const [issuer, setIssuer] = useState("");
  const [holderName, setHolderName] = useState("SecureCorp Global Inc.");
  const [issueDate, setIssueDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [noticePeriodDays, setNoticePeriodDays] = useState(30);
  const [autoRenew, setAutoRenew] = useState(false);
  const [renewalTerms, setRenewalTerms] = useState("");
  const [riskLevel, setRiskLevel] = useState<RiskLevel>("Medium");
  const [summary, setSummary] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [confidenceScore, setConfidenceScore] = useState(0.96);
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [isAiGenerated, setIsAiGenerated] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setFileBase64(base64);
      runAiExtraction(file.name, file.type, base64, "");
    };
    reader.readAsDataURL(file);
  };

  const handlePresetSelect = (preset: (typeof samplePresets)[0]) => {
    setSelectedFile(null);
    setFileBase64("");
    runAiExtraction(preset.name, "text/plain", "", preset.text, preset.category);
  };

  const runAiExtraction = async (
    docName: string,
    mimeType: string,
    base64Data: string,
    rawText: string,
    categoryHint?: string
  ) => {
    setStep("scanning");
    setScanningProgress(15);

    const progressInterval = setInterval(() => {
      setScanningProgress((prev) => (prev < 85 ? prev + 12 : prev));
    }, 250);

    try {
      const response = await fetch("/api/analyze-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentName: docName,
          mimeType,
          fileBase64: base64Data,
          rawText,
          categoryHint,
        }),
      });

      const data = await response.json();
      clearInterval(progressInterval);
      setScanningProgress(100);

      const ext = data.extraction;
      setTitle(ext.title || docName);
      setCategory(ext.category || "Contracts");
      setIssuer(ext.issuer || "Counterparty");
      setHolderName(ext.holderName || "SecureCorp Operations");
      setIssueDate(ext.issueDate || new Date().toISOString().split("T")[0]);
      setExpiryDate(ext.expiryDate || "");
      setNoticePeriodDays(ext.noticePeriodDays || 30);
      setAutoRenew(Boolean(ext.autoRenew));
      setRenewalTerms(ext.renewalTerms || "Standard renewal terms apply.");
      setRiskLevel(ext.riskLevel || "Medium");
      setSummary(ext.summary || "Document parsed by Secure Document AI.");
      setTagsString((ext.tags || ["secure-ai"]).join(", "));
      setConfidenceScore(ext.confidenceScore || 0.95);
      setActionItems(ext.actionItems || ["Verify terms with legal advisor"]);
      setIsAiGenerated(Boolean(data.isAiGenerated));

      setTimeout(() => {
        setStep("review");
      }, 500);
    } catch (err) {
      clearInterval(progressInterval);
      setStep("review");
      // Populate defaults
      setTitle(docName);
      setExpiryDate(new Date(Date.now() + 60 * 86400000).toISOString().split("T")[0]);
    }
  };

  const handleSaveToVault = () => {
    const today = new Date();
    const exp = new Date(expiryDate);
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    let status: DocumentItem["status"] = "active";
    if (diffDays < 0) status = "expired";
    else if (diffDays <= 30) status = "expiring_soon";

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      title: title || "Untitled Document",
      category,
      issuer: issuer || "Internal Issuer",
      holderName: holderName || "SecureCorp Global Inc.",
      issueDate: issueDate || today.toISOString().split("T")[0],
      expiryDate,
      noticePeriodDays,
      autoRenew,
      renewalTerms,
      riskLevel,
      status,
      confidenceScore,
      summary,
      tags: tagsString
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      actionItems,
      department: "Legal & Operations",
      documentNumber: `DOC-${Math.floor(100000 + Math.random() * 900000)}`,
      lastReviewedDate: today.toISOString().split("T")[0],
    };

    onAddDocument(newDoc);
    onClose();
    resetState();
  };

  const resetState = () => {
    setStep("upload");
    setSelectedFile(null);
    setFileBase64("");
    setScanningProgress(0);
    setTitle("");
  };

  return (
    <div
      id="upload-modal-overlay"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        id="upload-modal-dialog"
        className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0b2b80] text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5 text-blue-200" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {step === "upload" && "Upload Document to Vault"}
                {step === "scanning" && "AI Expiry Analysis in Progress"}
                {step === "review" && "Verify AI-Extracted Document Intelligence"}
              </h3>
              <p className="text-xs text-slate-500">
                Secure Document AI automatically identifies expiration dates, renewal clauses, and risk factors.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              resetState();
            }}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body based on step */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* STEP 1: Upload Drag & Drop */}
          {step === "upload" && (
            <div className="space-y-6">
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files?.[0]) {
                    handleFileSelect(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  dragOver
                    ? "border-blue-600 bg-blue-50/50 scale-[1.01]"
                    : "border-slate-300 hover:border-[#0b2b80] hover:bg-slate-50/70"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/*,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
                  }}
                />

                <div className="w-14 h-14 mx-auto rounded-full bg-blue-50 text-[#0b2b80] flex items-center justify-center mb-3">
                  <Upload className="w-7 h-7" />
                </div>

                <p className="text-sm font-bold text-slate-800">
                  Drop your contract, license, or policy file here
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports PDF, PNG, JPG, DOCX (Max 25MB). AI OCR will extract key metadata.
                </p>

                <button
                  type="button"
                  className="mt-4 px-4 py-2 bg-[#0b2b80] text-white text-xs font-semibold rounded-lg shadow-xs hover:bg-[#081e5b] pointer-events-none"
                >
                  Browse Computer
                </button>
              </div>

              {/* Sample Presets for Fast Testing */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Or Try Sample Document Presets:
                  </span>
                  <span className="text-[11px] text-blue-700 font-medium">1-Click AI Test</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {samplePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePresetSelect(preset)}
                      className="flex items-center gap-3 p-3 text-left border border-slate-200 rounded-xl hover:border-blue-400 hover:bg-blue-50/40 transition-all cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-blue-100 text-slate-600 group-hover:text-[#0b2b80] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {preset.name}
                        </p>
                        <span className="text-[10px] text-slate-500">{preset.category}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Scanning Animation */}
          {step === "scanning" && (
            <div className="py-12 text-center space-y-5">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-blue-100 border-t-[#0b2b80] animate-spin" />
                <div className="w-full h-full rounded-full flex items-center justify-center text-[#0b2b80]">
                  <Sparkles className="w-8 h-8 animate-pulse text-[#0b2b80]" />
                </div>
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Scanning Document with Gemini AI...
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Extracting legal termination dates, penalty clauses, counterparty entities, and auto-renewal schedules.
                </p>
              </div>

              {/* Progress bar */}
              <div className="max-w-xs mx-auto bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#0b2b80] h-full transition-all duration-300 rounded-full"
                  style={{ width: `${scanningProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* STEP 3: Review Extracted Fields */}
          {step === "review" && (
            <div className="space-y-5">
              {/* Confidence banner */}
              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    AI Confidence Score: <strong>{(confidenceScore * 100).toFixed(0)}%</strong> • {isAiGenerated ? "Gemini 3.7 Flash Verified" : "Rule-Engine Extraction"}
                  </span>
                </div>
                <span className="font-semibold text-[#0b2b80]">Review & Confirm</span>
              </div>

              {/* Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-900 focus:ring-2 focus:ring-blue-600/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-600/30"
                  >
                    <option value="Contracts">Contracts</option>
                    <option value="Licenses & Certifications">Licenses & Certifications</option>
                    <option value="Insurance Policies">Insurance Policies</option>
                    <option value="Legal & Compliance">Legal & Compliance</option>
                    <option value="Identity & Visas">Identity & Visas</option>
                    <option value="Real Estate & Leases">Real Estate & Leases</option>
                    <option value="Warranties & Subscriptions">Warranties & Subscriptions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Issuing Authority / Counterparty
                  </label>
                  <input
                    type="text"
                    value={issuer}
                    onChange={(e) => setIssuer(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Expiration Date *
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-semibold text-rose-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Risk Level
                  </label>
                  <select
                    value={riskLevel}
                    onChange={(e) => setRiskLevel(e.target.value as RiskLevel)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-900"
                  >
                    <option value="Critical">Critical (High Compliance Risk)</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Standard</option>
                    <option value="Low">Low / Optional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Cancellation Notice Required (Days)
                  </label>
                  <input
                    type="number"
                    value={noticePeriodDays}
                    onChange={(e) => setNoticePeriodDays(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900"
                  />
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <input
                    id="chk-auto-renew"
                    type="checkbox"
                    checked={autoRenew}
                    onChange={(e) => setAutoRenew(e.target.checked)}
                    className="w-4 h-4 text-[#0b2b80] rounded-sm focus:ring-[#0b2b80]"
                  />
                  <label htmlFor="chk-auto-renew" className="text-xs font-bold text-slate-800 cursor-pointer">
                    Auto-Renewal Clause Detected
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Summary & Expiration Terms
                  </label>
                  <textarea
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {step === "review" ? (
            <>
              <button
                type="button"
                onClick={() => setStep("upload")}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                ← Back to Upload
              </button>
              <button
                type="button"
                onClick={handleSaveToVault}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-sm font-semibold rounded-lg shadow-xs cursor-pointer"
              >
                <span>Save to Vault & Track on Radar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  resetState();
                }}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
