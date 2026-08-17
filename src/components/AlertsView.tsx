import React, { useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Smartphone,
  Plus,
  Trash2,
  ShieldAlert,
  AlertTriangle,
  Send,
  Sparkles,
} from "lucide-react";
import { AlertNotification, AlertRule, DocumentItem } from "../types";

interface AlertsViewProps {
  notifications: AlertNotification[];
  rules: AlertRule[];
  documents: DocumentItem[];
  onDismissNotification: (id: string) => void;
  onSnoozeNotification: (id: string) => void;
  onToggleRule: (ruleId: string) => void;
  onAddRule: (rule: AlertRule) => void;
  onSelectDocumentById: (docId: string) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  notifications,
  rules,
  documents,
  onDismissNotification,
  onSnoozeNotification,
  onToggleRule,
  onAddRule,
  onSelectDocumentById,
}) => {
  const [showAddRule, setShowAddRule] = useState(false);
  const [ruleTitle, setRuleTitle] = useState("");
  const [triggerDays, setTriggerDays] = useState(30);
  const [channel, setChannel] = useState<AlertRule["channel"]>("email");
  const [recipient, setRecipient] = useState("compliance@securecorp.ai");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleTitle.trim()) return;

    const newRule: AlertRule = {
      id: `rule-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      title: ruleTitle,
      triggerDays,
      channel,
      recipient,
      enabled: true,
      categoryFilter,
    };

    onAddRule(newRule);
    setShowAddRule(false);
    setRuleTitle("");
  };

  return (
    <div id="alerts-view-container" className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Alerts & Automated Dispatch Rules
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time compliance triggers notifying legal, procurement, and executive stakeholders of impending deadlines.
          </p>
        </div>

        <button
          onClick={() => setShowAddRule(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Alert Rule</span>
        </button>
      </div>

      {/* Triggered Notifications Queue */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#0b2b80]" />
              Active Expiry Trigger Queue
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Unresolved automated alerts requiring stakeholder action or confirmation.
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full">
            {notifications.length} Pending
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">All alerts resolved!</p>
              <p className="text-xs text-slate-500">Your compliance vault is currently healthy and clear.</p>
            </div>
          ) : (
            notifications.map((alert) => (
              <div
                key={alert.id}
                className="p-5 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        alert.severity === "critical"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {alert.severity.toUpperCase()}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {alert.documentTitle}
                    </span>
                    <span className="text-[11px] text-slate-400">• {alert.timestamp}</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                    {alert.message}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onSelectDocumentById(alert.documentId)}
                    className="px-3 py-1.5 bg-blue-50 text-[#0b2b80] hover:bg-blue-100 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    View Document
                  </button>
                  <button
                    onClick={() => onSnoozeNotification(alert.id)}
                    className="px-3 py-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Snooze 7d
                  </button>
                  <button
                    onClick={() => onDismissNotification(alert.id)}
                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                    title="Mark Resolved"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Configured Automated Rules */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Configured Expiry Automation Rules
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated notifications scheduled based on days remaining before termination or notice windows.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="p-5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0b2b80] flex items-center justify-center shrink-0">
                  {rule.channel === "email" && <Mail className="w-5 h-5" />}
                  {rule.channel === "slack" && <MessageSquare className="w-5 h-5" />}
                  {rule.channel === "sms" && <Smartphone className="w-5 h-5" />}
                  {rule.channel === "webhook" && <Send className="w-5 h-5" />}
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {rule.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Triggers <strong>{rule.triggerDays} days</strong> prior to expiry • Channel: {rule.channel.toUpperCase()} • Recipient: {rule.recipient}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    rule.enabled
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {rule.enabled ? "Active" : "Paused"}
                </span>

                <button
                  onClick={() => onToggleRule(rule.id)}
                  className="text-xs font-semibold text-[#0b2b80] hover:underline cursor-pointer"
                >
                  {rule.enabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Rule Modal Dialog */}
      {showAddRule && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Create Automated Radar Alert Rule
            </h3>

            <form onSubmit={handleCreateRule} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Rule Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., 45-Day Procurement Review Alert"
                  value={ruleTitle}
                  onChange={(e) => setRuleTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Days Prior to Expiry
                  </label>
                  <input
                    type="number"
                    value={triggerDays}
                    onChange={(e) => setTriggerDays(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Delivery Channel
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value="email">Email Notification</option>
                    <option value="slack">Slack Channel Webhook</option>
                    <option value="sms">SMS Text Alert</option>
                    <option value="webhook">REST API Webhook</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Recipient Address / Channel
                </label>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddRule(false)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0b2b80] hover:bg-[#081e5b] text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Alert Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
