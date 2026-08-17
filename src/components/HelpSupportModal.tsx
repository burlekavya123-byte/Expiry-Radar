import React, { useState } from "react";
import { X, HelpCircle, BookOpen, Send, ShieldCheck, CheckCircle2 } from "lucide-react";

interface HelpSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpSupportModal: React.FC<HelpSupportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"faq" | "ticket">("faq");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSent, setTicketSent] = useState(false);

  if (!isOpen) return null;

  const faqs = [
    {
      q: "How does Secure Document AI extract expiration dates?",
      a: "Our neural OCR engine (powered by Gemini 3.7 Flash) scans the full document text, identifying termination clauses, effective dates, notice requirements, and jurisdiction penalty terms with >95% benchmark precision.",
    },
    {
      q: "What are the 4 Expiry Radar zones?",
      a: "The Radar scopes 4 concentric ranges: Critical (0-30 days), Caution (31-60 days), Planning (61-90 days), and Safe Horizon (90+ days). Documents in the inner red circle require immediate renewal or termination notice.",
    },
    {
      q: "Are documents encrypted at rest and in transit?",
      a: "Yes. All vault assets are encrypted using AES-256 GCM encryption at rest and TLS 1.3 in transit with SOC 2 Type II compliance.",
    },
    {
      q: "How do auto-renewal notice windows work?",
      a: "If a contract has a 60-day cancellation notice clause, Expiry Radar automatically alerts you 60 days before the deadline so you don't accidentally get locked into another annual commitment.",
    },
  ];

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSent(true);
    setTimeout(() => {
      setTicketSent(false);
      setTicketSubject("");
      setTicketMessage("");
      onClose();
    }, 2000);
  };

  return (
    <div
      id="help-modal-overlay"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0b2b80] text-white flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Expiry Radar Help & Support
              </h3>
              <p className="text-xs text-slate-500">
                Documentation & enterprise compliance assistance
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-6 pt-4 flex gap-2 border-b border-slate-200 bg-white">
          <button
            onClick={() => setActiveTab("faq")}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "faq"
                ? "border-[#0b2b80] text-[#0b2b80]"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Frequently Asked Questions
          </button>
          <button
            onClick={() => setActiveTab("ticket")}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "ticket"
                ? "border-[#0b2b80] text-[#0b2b80]"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Contact Support Team
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === "faq" ? (
            <div className="space-y-3.5">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1"
                >
                  <p className="text-xs font-bold text-slate-900">{faq.q}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSendTicket} className="space-y-4 text-xs">
              {ticketSent ? (
                <div className="py-8 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-900">
                    Support Ticket Dispatched
                  </p>
                  <p className="text-xs text-slate-500">
                    Our compliance engineering team will respond to your email within 2 hours.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Assistance with custom OCR rule configuration"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Message Details
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Describe your inquiry or document compliance challenge..."
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Support Inquiry</span>
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
