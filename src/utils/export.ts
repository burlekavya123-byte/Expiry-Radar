import { DocumentItem, ActivityLogItem } from "../types";
import { calculateDaysRemaining, calculateNoticeDeadline } from "./expiry";

/**
 * Downloads a text content as a file in the browser.
 */
export function triggerFileDownload(content: string, filename: string, mimeType = "text/csv") {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an RFC 5545 iCalendar (.ics) string for compliance calendar sync.
 */
export function generateICalendarForDocument(doc: DocumentItem): string {
  const expDate = new Date(doc.expiryDate);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  
  const year = expDate.getFullYear();
  const month = String(expDate.getMonth() + 1).padStart(2, "0");
  const day = String(expDate.getDate()).padStart(2, "0");
  const dtStart = `${year}${month}${day}T090000Z`;
  const dtEnd = `${year}${month}${day}T100000Z`;

  const { deadlineDateStr } = calculateNoticeDeadline(doc.expiryDate, doc.noticePeriodDays);

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Expiry Radar//Secure Document AI//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:expiry-${doc.id}@expiryradar.ai`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:⚠️ Expiration Milestone: ${doc.title}`,
    `DESCRIPTION:Document Expiry for ${doc.title}\\nIssuer: ${doc.issuer}\\nCategory: ${doc.category}\\nNotice Cutoff Deadline: ${deadlineDateStr} (${doc.noticePeriodDays} days notice required)\\nAuto-Renew: ${doc.autoRenew ? "Yes" : "No"}\\nSummary: ${doc.summary.replace(/\n/g, " ")}`,
    `LOCATION:${doc.issuer}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-P14D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${doc.title} expires in 14 days!`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return ics;
}

/**
 * Generates and downloads a complete CSV audit bundle of all documents.
 */
export function exportDocumentsToCSV(documents: DocumentItem[]) {
  const headers = [
    "ID",
    "Title",
    "Category",
    "Issuer",
    "Holder",
    "Issue Date",
    "Expiry Date",
    "Days Remaining",
    "Notice Period (Days)",
    "Notice Cutoff Date",
    "Auto-Renew",
    "Risk Level",
    "Status",
    "AI Confidence",
    "Estimated Value",
    "Summary",
  ];

  const rows = documents.map((doc) => {
    const days = calculateDaysRemaining(doc.expiryDate);
    const { deadlineDateStr } = calculateNoticeDeadline(doc.expiryDate, doc.noticePeriodDays);

    return [
      doc.id,
      `"${doc.title.replace(/"/g, '""')}"`,
      `"${doc.category}"`,
      `"${doc.issuer.replace(/"/g, '""')}"`,
      `"${doc.holderName.replace(/"/g, '""')}"`,
      doc.issueDate,
      doc.expiryDate,
      days,
      doc.noticePeriodDays,
      deadlineDateStr,
      doc.autoRenew ? "Yes" : "No",
      doc.riskLevel,
      doc.status,
      `${(doc.confidenceScore * 100).toFixed(0)}%`,
      `"${doc.estimatedValue || "$0"}"`,
      `"${doc.summary.replace(/"/g, '""')}"`,
    ].join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");
  triggerFileDownload(csvContent, `expiry-radar-vault-${new Date().toISOString().split("T")[0]}.csv`, "text/csv");
}

/**
 * Exports the immutable activity audit log.
 */
export function exportActivitiesToCSV(activities: ActivityLogItem[]) {
  const headers = ["Activity ID", "Timestamp", "Actor", "Action Type", "Description", "Document", "Badge"];
  const rows = activities.map((a) => [
    a.id,
    `"${a.timestamp}"`,
    `"${a.actorName}"`,
    `"${a.actionType}"`,
    `"${a.description.replace(/"/g, '""')}"`,
    `"${a.documentTitle || ""}"`,
    `"${a.badge || ""}"`,
  ].join(","));

  const csvContent = [headers.join(","), ...rows].join("\n");
  triggerFileDownload(csvContent, `compliance-audit-trail-${new Date().toISOString().split("T")[0]}.csv`, "text/csv");
}
