import { DocumentItem, DocumentStatus, RiskLevel } from "../types";

/**
 * Calculates remaining days from today until the target date.
 * Positive = upcoming days, 0 = today, Negative = past due.
 */
export function calculateDaysRemaining(targetDateStr: string): number {
  if (!targetDateStr) return 0;
  const target = new Date(targetDateStr);
  if (isNaN(target.getTime())) return 0;

  const now = new Date();
  // Normalize both to start of day in local time for accurate day-level difference
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  return Math.round((targetDay - todayDay) / (1000 * 60 * 60 * 24));
}

/**
 * Computes the effective notice deadline date (expiryDate minus noticePeriodDays).
 */
export function calculateNoticeDeadline(expiryDateStr: string, noticePeriodDays = 30): {
  deadlineDateStr: string;
  daysRemainingToNotice: number;
} {
  const expiry = new Date(expiryDateStr);
  if (isNaN(expiry.getTime())) {
    return { deadlineDateStr: expiryDateStr, daysRemainingToNotice: 0 };
  }

  const deadline = new Date(expiry);
  deadline.setDate(deadline.getDate() - (noticePeriodDays || 0));

  const deadlineDateStr = deadline.toISOString().split("T")[0];
  const daysRemainingToNotice = calculateDaysRemaining(deadlineDateStr);

  return { deadlineDateStr, daysRemainingToNotice };
}

/**
 * Dynamic Document Status Determination based on remaining days.
 */
export function getDocumentStatus(expiryDateStr: string): DocumentStatus {
  const days = calculateDaysRemaining(expiryDateStr);
  if (days < 0) return "expired";
  if (days <= 30) return "expiring_soon";
  return "active";
}

/**
 * Multi-Factor Risk Assessment Engine.
 * Evaluates:
 * 1. Days until actual expiry
 * 2. Days until notice deadline (Auto-renew trap)
 * 3. Category criticality
 * 4. Document value
 */
export function calculateMultiFactorRisk(doc: Partial<DocumentItem>): RiskLevel {
  const daysExpiry = calculateDaysRemaining(doc.expiryDate || "");
  const noticeDays = doc.noticePeriodDays || 30;
  const { daysRemainingToNotice } = calculateNoticeDeadline(doc.expiryDate || "", noticeDays);

  // If already expired
  if (daysExpiry < 0) return "Critical";

  // If notice deadline passed or <= 7 days away and auto-renews (Financial penalty / lock-in trap)
  if (doc.autoRenew && daysRemainingToNotice <= 7) return "Critical";
  if (doc.autoRenew && daysRemainingToNotice <= 21) return "High";

  // Critical category impact
  const isHighImpactCategory =
    doc.category === "Insurance Policies" ||
    doc.category === "Real Estate & Leases" ||
    doc.category === "Legal & Compliance";

  if (daysExpiry <= 14) return isHighImpactCategory ? "Critical" : "High";
  if (daysExpiry <= 30) return isHighImpactCategory ? "High" : "Medium";
  if (daysExpiry <= 60) return isHighImpactCategory ? "Medium" : "Low";

  return doc.riskLevel || "Low";
}

/**
 * Formats a date string into an easily readable format.
 */
export function formatFriendlyDate(dateStr: string): string {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
