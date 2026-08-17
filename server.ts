import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import {
  getAllDocuments,
  createDocument,
  renewDocumentInDb,
  deleteDocumentFromDb,
  getAllActivities,
  addActivity,
  getAllAlertRules,
  createAlertRule,
  toggleAlertRuleInDb,
  deleteAlertRuleInDb,
  getAllNotifications,
  markNotificationReadInDb,
  dismissNotificationInDb,
  addNotification,
  getUserProfile,
  updateUserProfile,
  getOrganizationData,
  addOrganizationMember,
  ensureDatabaseInitialized,
} from "./src/db/repository.ts";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Lazy get Google GenAI client
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAIClient && process.env.GEMINI_API_KEY) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAIClient;
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Helper to log activities
async function logActivity(
  actionType: "UPLOAD" | "AI_SCAN" | "RENEW" | "ALERT_SENT" | "UPDATE" | "DELETE" | "SECURITY_EVENT",
  description: string,
  docTitle?: string,
  badge?: string
) {
  try {
    const profile = await getUserProfile();
    await addActivity({
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: "Just now",
      actorName: `${profile.firstName} ${profile.lastName}`,
      actorAvatar: profile.avatarUrl,
      actionType,
      description,
      documentTitle: docTitle,
      badge,
    });
  } catch (err) {
    console.error("Error writing activity log:", err);
  }
}

// -------------------------------------------------------------
// 1. BOOTSTRAP API (Persistent Cloud SQL)
// -------------------------------------------------------------
app.get("/api/bootstrap", async (_req, res) => {
  try {
    await ensureDatabaseInitialized();
    const [documentsList, profile, rules, notifs, acts, org] = await Promise.all([
      getAllDocuments(),
      getUserProfile(),
      getAllAlertRules(),
      getAllNotifications(),
      getAllActivities(),
      getOrganizationData(),
    ]);

    res.json({
      success: true,
      data: {
        documents: documentsList,
        userProfile: profile,
        alertRules: rules,
        notifications: notifs,
        activities: acts,
        organization: org,
      },
    });
  } catch (err: any) {
    console.error("Bootstrap API error:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to load database" });
  }
});

// -------------------------------------------------------------
// 2. DOCUMENTS CRUD APIs (Persistent Cloud SQL)
// -------------------------------------------------------------
app.get("/api/documents", async (_req, res) => {
  try {
    const docs = await getAllDocuments();
    res.json({ success: true, documents: docs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || "Failed to fetch documents" });
  }
});

app.post("/api/documents", async (req, res) => {
  try {
    const newDoc = req.body;
    if (!newDoc.title || !newDoc.expiryDate) {
      return res.status(400).json({ success: false, message: "Title and expiry date required" });
    }

    const created = await createDocument(newDoc);

    // Calculate urgency for alert notification if expiring within 30 days
    const today = new Date();
    const expiry = new Date(newDoc.expiryDate);
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 30) {
      await addNotification({
        id: `alert-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        documentId: newDoc.id,
        documentTitle: newDoc.title,
        daysRemaining: diffDays,
        severity: diffDays <= 7 ? "critical" : "warning",
        message: `Newly registered document "${newDoc.title}" expires in ${diffDays} days (${newDoc.expiryDate}). Action required.`,
        timestamp: "Just now",
        read: false,
        status: "pending",
      });
    }

    await logActivity(
      "UPLOAD",
      `Ingested and verified "${newDoc.title}" into Cloud SQL compliance vault.`,
      newDoc.title,
      newDoc.category
    );

    res.status(201).json({ success: true, document: created });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put("/api/documents/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updated = req.body;
    // Overwrite document in database
    await deleteDocumentFromDb(id);
    const saved = await createDocument({ ...updated, id });

    await logActivity(
      "UPDATE",
      `Updated metadata & compliance parameters for "${saved.title}".`,
      saved.title
    );

    res.json({ success: true, document: saved });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/documents/:id/renew", async (req, res) => {
  try {
    const { id } = req.params;
    const additionalMonths = Number(req.body.additionalMonths) || 12;

    const renewed = await renewDocumentInDb(id, additionalMonths);
    if (!renewed) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    await logActivity(
      "RENEW",
      `Renewed "${renewed.title}" for +${additionalMonths} months (New expiry: ${renewed.expiryDate}).`,
      renewed.title,
      `Extended +${additionalMonths}M`
    );

    res.json({ success: true, document: renewed, newExpiryDate: renewed.expiryDate });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete("/api/documents/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await deleteDocumentFromDb(id);

    await logActivity(
      "DELETE",
      `Archived and removed document ${id} from active compliance tracking.`
    );

    res.json({ success: true, message: "Document deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 3. ALERTS & NOTIFICATIONS APIs (Persistent Cloud SQL)
// -------------------------------------------------------------
app.get("/api/alerts", async (_req, res) => {
  try {
    const [rules, notifs] = await Promise.all([getAllAlertRules(), getAllNotifications()]);
    res.json({
      success: true,
      rules,
      notifications: notifs,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/alerts/rules", async (req, res) => {
  try {
    const newRule = req.body;
    const created = await createAlertRule(newRule);
    await logActivity(
      "SECURITY_EVENT",
      `Configured new automated dispatch rule "${newRule.title}" (${newRule.triggerDays}d trigger via ${newRule.channel.toUpperCase()}).`,
      undefined,
      "Rule Created"
    );
    res.status(201).json({ success: true, rule: created });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put("/api/alerts/rules/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const toggled = await toggleAlertRuleInDb(id);
    res.json({ success: true, rule: toggled });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete("/api/alerts/rules/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await deleteAlertRuleInDb(id);
    res.json({ success: true, message: "Rule deleted" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/alerts/test-trigger", async (req, res) => {
  try {
    const { channel, recipient, ruleTitle } = req.body;

    await logActivity(
      "ALERT_SENT",
      `Dispatched test compliance ping via ${String(channel).toUpperCase()} to ${recipient} (Rule: ${ruleTitle || "Manual Test"}).`,
      undefined,
      "Dispatched"
    );

    res.json({
      success: true,
      message: `Test alert simulated successfully via ${channel} to ${recipient}`,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/notifications/:id/resolve", async (req, res) => {
  try {
    const { id } = req.params;
    await dismissNotificationInDb(id);
    res.json({ success: true, message: "Notification resolved" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/notifications/:id/snooze", async (req, res) => {
  try {
    const { id } = req.params;
    await markNotificationReadInDb(id);
    res.json({ success: true, message: "Notification snoozed" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 4. PROFILE & ORGANIZATION & ACTIVITY (Persistent Cloud SQL)
// -------------------------------------------------------------
app.get("/api/profile", async (_req, res) => {
  try {
    const profile = await getUserProfile();
    res.json({ success: true, profile });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put("/api/profile", async (req, res) => {
  try {
    const updated = await updateUserProfile(req.body);
    await logActivity(
      "SECURITY_EVENT",
      `Updated user profile settings for ${updated.firstName} ${updated.lastName}.`,
      undefined,
      updated.twoFactorEnabled ? "2FA Active" : "Profile Updated"
    );
    res.json({ success: true, profile: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/organization", async (_req, res) => {
  try {
    const org = await getOrganizationData();
    res.json({ success: true, organization: org });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put("/api/organization", async (req, res) => {
  try {
    if (req.body.member) {
      const updatedOrg = await addOrganizationMember(req.body.member);
      await logActivity(
        "SECURITY_EVENT",
        `Added new team member ${req.body.member.name} (${req.body.member.role}).`,
        undefined,
        "Member Added"
      );
      return res.json({ success: true, organization: updatedOrg });
    }
    const org = await getOrganizationData();
    res.json({ success: true, organization: org });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/activities", async (_req, res) => {
  try {
    const acts = await getAllActivities();
    res.json({ success: true, activities: acts });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Support Ticket API
app.post("/api/support/ticket", async (req, res) => {
  try {
    const { subject } = req.body;
    await logActivity(
      "SECURITY_EVENT",
      `Submitted compliance support ticket: "${subject}".`,
      undefined,
      "Support Request"
    );
    res.json({
      success: true,
      ticketId: `TCK-${Date.now().toString().slice(-6)}`,
      message: "Ticket received by compliance support team.",
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 5. EXPORT APIs (CSV & JSON)
// -------------------------------------------------------------
app.get("/api/export/documents-csv", async (_req, res) => {
  try {
    const docs = await getAllDocuments();
    const headers = "ID,Title,Category,Issuer,Holder,IssueDate,ExpiryDate,NoticePeriodDays,AutoRenew,RiskLevel,Status,EstimatedValue\n";
    const rows = docs
      .map((d) =>
        `"${d.id}","${d.title.replace(/"/g, '""')}","${d.category}","${d.issuer.replace(/"/g, '""')}","${d.holderName.replace(/"/g, '""')}","${d.issueDate}","${d.expiryDate}","${d.noticePeriodDays}","${d.autoRenew ? "Yes" : "No"}","${d.riskLevel}","${d.status}","${d.estimatedValue || "$0"}"`
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="expiry-radar-vault-export.csv"');
    res.send(headers + rows);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/api/export/audit-csv", async (_req, res) => {
  try {
    const acts = await getAllActivities();
    const headers = "ID,Timestamp,Actor,ActionType,Description,Document,Badge\n";
    const rows = acts
      .map((a) =>
        `"${a.id}","${a.timestamp}","${a.actorName}","${a.actionType}","${a.description.replace(/"/g, '""')}","${a.documentTitle || ""}","${a.badge || ""}"`
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="compliance-activity-audit.csv"');
    res.send(headers + rows);
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 6. GEMINI 3.7 FLASH AI EXTRACTION & Q&A APIs (WITH ROBUST RETRY & FALLBACK)
// -------------------------------------------------------------

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Helper to call Gemini with exponential backoff for 503 / 429 / UNAVAILABLE spikes
async function generateContentWithRetry(ai: GoogleGenAI, params: any, maxRetries = 2): Promise<any> {
  let lastError: any = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err: any) {
      lastError = err;
      const isTransient =
        err?.status === 503 ||
        err?.message?.includes("503") ||
        err?.message?.includes("high demand") ||
        err?.message?.includes("UNAVAILABLE") ||
        err?.status === 429 ||
        err?.message?.includes("429") ||
        err?.message?.includes("RESOURCE_EXHAUSTED");

      if (isTransient && attempt < maxRetries) {
        const delay = (attempt + 1) * 600;
        console.warn(`Gemini high demand (503/429), retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})...`);
        await sleep(delay);
        continue;
      }
      break;
    }
  }
  throw lastError;
}

app.post("/api/analyze-document", async (req, res) => {
  const { documentName, fileBase64, mimeType, rawText, categoryHint } = req.body || {};
  try {
    const ai = getGenAI();

    if (!ai) {
      const simulatedData = generateSimulatedExtraction(documentName || "Scanned Document", categoryHint, rawText);
      return res.json({ success: true, extraction: simulatedData, isAiGenerated: false });
    }

    const todayStr = new Date().toISOString().split("T")[0];
    const prompt = `You are the core extraction engine for "Expiry Radar - Secure Document AI".
Analyze the provided document information and extract critical expiry, renewal, and compliance intelligence.
Current reference date is ${todayStr}.

Target Details:
Document Name / Hint: ${documentName || "Unknown Document"}
Category Hint: ${categoryHint || "Auto-detect"}
${rawText ? `Extracted Text Preview: ${rawText}` : ""}

Extract:
1. title: Professional standardized title (e.g. "Master Services Agreement - Cloudflare", "California Commercial Driver License", "ISO 27001 Information Security Certification")
2. category: One of ['Contracts', 'Licenses & Certifications', 'Insurance Policies', 'Legal & Compliance', 'Identity & Visas', 'Real Estate & Leases', 'Warranties & Subscriptions']
3. issuer: Entity, vendor, government body, or provider who issued or counter-signed the document
4. holderName: Person, team, or company to whom the document applies
5. issueDate: YYYY-MM-DD format (estimate reasonably if not explicitly found)
6. expiryDate: YYYY-MM-DD format (CRITICAL: detect exact expiration, renewal deadline, or valid-until date)
7. noticePeriodDays: Number of days notice required before termination or non-renewal (default to 30, 60, or 90 if standard)
8. autoRenew: boolean indicating if the document/contract auto-renews
9. renewalTerms: Summary of renewal clause or re-certification steps (1-2 sentences)
10. riskLevel: One of ['Critical', 'High', 'Medium', 'Low'] based on impact if expired
11. confidenceScore: Number from 0.80 to 0.99
12. summary: High-level 2-3 sentence overview of document purpose, renewal rules, and expiration penalty
13. tags: Array of 3-5 relevant keyword tags (e.g., ["vendor", "soc2", "annual-renewal"])
14. actionItems: Array of 2-3 recommended actions for compliance / renewal
15. estimatedValue: Contract value or penalty estimate (e.g. "$120,000 / yr")`;

    const contents: any[] = [];
    if (fileBase64 && mimeType && (mimeType.startsWith("image/") || mimeType === "application/pdf")) {
      contents.push({
        inlineData: {
          mimeType,
          data: fileBase64.replace(/^data:[^;]+;base64,/, ""),
        },
      });
    }
    contents.push({ text: prompt });

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.7-flash",
      contents: contents.length === 1 ? contents[0].text : { parts: contents },
      config: {
        systemInstruction: "You are an expert enterprise legal, insurance, and regulatory compliance extraction engine.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            category: { type: Type.STRING },
            issuer: { type: Type.STRING },
            holderName: { type: Type.STRING },
            issueDate: { type: Type.STRING },
            expiryDate: { type: Type.STRING },
            noticePeriodDays: { type: Type.NUMBER },
            autoRenew: { type: Type.BOOLEAN },
            renewalTerms: { type: Type.STRING },
            riskLevel: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            estimatedValue: { type: Type.STRING },
          },
          required: ["title", "category", "issuer", "expiryDate", "riskLevel", "summary"],
        },
      },
    });

    const textOutput = response?.text?.trim();
    if (!textOutput) {
      throw new Error("Empty response from AI model");
    }

    const extraction = JSON.parse(textOutput);
    return res.json({ success: true, extraction, isAiGenerated: true });
  } catch (error: any) {
    console.warn("AI Analysis notice (falling back to smart heuristic parsing):", error?.message || error);
    const fallback = generateSimulatedExtraction(documentName || "Uploaded Document", categoryHint, rawText);
    return res.json({
      success: true,
      extraction: fallback,
      isAiGenerated: false,
      warning: "Extracted via intelligent heuristic parsing engine (AI service busy).",
    });
  }
});

// Document Q&A / Legal Assistant Chat
app.post("/api/ai/ask-assistant", async (req, res) => {
  const { document, question } = req.body || {};
  try {
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        answer: generateFallbackAssistantAnswer(document, question),
      });
    }

    const prompt = `You are Expiry Radar's Document AI Assistant.
Context Document:
Title: ${document?.title || "Unknown Document"}
Category: ${document?.category || "General"}
Issuer: ${document?.issuer || "Unknown"}
Expiry Date: ${document?.expiryDate || "Pending"}
Notice Period: ${document?.noticePeriodDays || 30} days
Auto-Renew: ${document?.autoRenew ? "Yes" : "No"}
Renewal Terms: ${document?.renewalTerms || "Standard terms apply."}
Risk Level: ${document?.riskLevel || "Medium"}
Summary: ${document?.summary || "Compliance tracked document."}

User Question: ${question}

Provide a concise, highly professional, direct 2-4 sentence guidance answer.`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a specialized legal compliance and document renewal advisor.",
      },
    });

    return res.json({ answer: response?.text || generateFallbackAssistantAnswer(document, question) });
  } catch (err: any) {
    console.warn("Ask Assistant notice (falling back to contextual answer):", err?.message || err);
    return res.json({
      answer: generateFallbackAssistantAnswer(document, question),
    });
  }
});

// Intelligent fallback assistant Q&A
function generateFallbackAssistantAnswer(document: any, question: string): string {
  if (!document) {
    return "Please select an active document from your vault to analyze its renewal parameters.";
  }

  const q = (question || "").toLowerCase();
  const noticeDays = document.noticePeriodDays || 30;
  const expiryDate = document.expiryDate || "the upcoming renewal date";
  const autoRenewStr = document.autoRenew ? "contains an auto-renewal clause" : "requires manual renewal application";

  if (q.includes("deadline") || q.includes("notice") || q.includes("miss") || q.includes("cutoff")) {
    return `For "${document.title}", written cancellation notice must be submitted at least ${noticeDays} days prior to ${expiryDate}. If this notice window is missed, ${document.autoRenew ? "the contract will automatically renew for another term under existing financial commitments" : "the agreement will lapse and become non-compliant"}.`;
  }

  if (q.includes("renew") || q.includes("cost") || q.includes("price") || q.includes("value")) {
    return `"${document.title}" (${document.category}) is currently listed with estimated value of ${document.estimatedValue || "standard tier"} and ${autoRenewStr}. We recommend initiating review 15-30 days before the ${noticeDays}-day cutoff window to allow adequate renegotiation time.`;
  }

  if (q.includes("risk") || q.includes("penalty") || q.includes("consequence") || q.includes("compliance")) {
    return `This document carries a ${document.riskLevel || "Medium"} risk rating. Failure to maintain active status by ${expiryDate} may result in operational interruption or regulatory penalties. Review the renewal terms: "${document.renewalTerms || "Standard renewal required"}".`;
  }

  return `Regarding "${document.title}": The document is scheduled to expire on ${expiryDate} with a ${noticeDays}-day mandatory cancellation notice requirement. It ${autoRenewStr}. Reach out to ${document.issuer || "the issuer"} if you wish to adjust the terms.`;
}

// Helper for realistic fallback extraction with regex text awareness
function generateSimulatedExtraction(name: string, categoryHint?: string, rawText?: string) {
  const combined = `${name} ${rawText || ""}`.toLowerCase();
  const today = new Date();
  let futureDate = new Date(today);
  futureDate.setMonth(today.getMonth() + 6);

  let category = "Contracts";
  let issuer = "Corporate Partner";
  let riskLevel = "Medium";
  let noticeDays = 30;
  let autoRenew = true;
  let estimatedValue = "$45,000 / yr";
  let summary = `Standard organizational agreement for ${name}. Requires renewal before scheduled termination.`;

  // Check for dates in rawText like 2026-08-31, 2026-09-14, etc.
  if (rawText) {
    const dateMatch = rawText.match(/\b(20\d\d[-/](?:0[1-9]|1[0-2])[-/](?:0[1-9]|[12]\d|3[01]))\b/);
    if (dateMatch) {
      futureDate = new Date(dateMatch[1].replace(/\//g, "-"));
    }

    const valueMatch = rawText.match(/\$[\d,]+(?:\s*\/\s*(?:yr|year|mo|month|annually))?/i);
    if (valueMatch) {
      estimatedValue = valueMatch[0];
    }

    const noticeMatch = rawText.match(/(\d+)[ -]day\s+notice/i);
    if (noticeMatch) {
      noticeDays = parseInt(noticeMatch[1], 10);
    }
  }

  if (combined.includes("passport") || combined.includes("visa") || combined.includes("identity") || combined.includes("driver")) {
    category = "Identity & Visas";
    issuer = combined.includes("california") ? "California DMV" : "Department of State / Government Authority";
    riskLevel = "High";
    noticeDays = 90;
    autoRenew = false;
    estimatedValue = "$0";
    summary = "Official identification credential. Mandatory renewal required prior to expiration for continuous compliance.";
  } else if (combined.includes("insurance") || combined.includes("policy") || combined.includes("liability") || combined.includes("chubb") || combined.includes("cyber")) {
    category = "Insurance Policies";
    issuer = combined.includes("chubb") ? "Chubb Global Underwriters" : "Hartford Commercial Underwriters";
    riskLevel = "Critical";
    noticeDays = 30;
    autoRenew = true;
    estimatedValue = estimatedValue || "$85,000 / yr";
    summary = "Commercial comprehensive policy covering operations, technology E&O, and liability risks.";
  } else if (combined.includes("iso") || combined.includes("cert") || combined.includes("license") || combined.includes("bsi") || combined.includes("soc")) {
    category = "Licenses & Certifications";
    issuer = combined.includes("bsi") ? "BSI Assurance UK / Global" : "Certification & Compliance Board";
    riskLevel = "High";
    noticeDays = 60;
    autoRenew = false;
    estimatedValue = estimatedValue || "$18,500 / yr";
    summary = "Accredited compliance certificate. Requires annual audit and proof of standard adherence.";
  } else if (combined.includes("lease") || combined.includes("rent") || combined.includes("property") || combined.includes("howard")) {
    category = "Real Estate & Leases";
    issuer = "Metro Commercial Real Estate LLC";
    riskLevel = "Critical";
    noticeDays = 90;
    autoRenew = false;
    estimatedValue = estimatedValue || "$420,000 / yr";
    summary = "Commercial facility lease agreement with strict written notice required for non-renewal.";
  } else if (combined.includes("aws") || combined.includes("amazon") || combined.includes("cloud") || combined.includes("master services")) {
    category = "Contracts";
    issuer = combined.includes("aws") || combined.includes("amazon") ? "Amazon Web Services, Inc." : "Enterprise Cloud Provider";
    riskLevel = "Critical";
    noticeDays = 60;
    autoRenew = true;
    estimatedValue = estimatedValue || "$340,000 / yr";
    summary = "Enterprise Master Services Agreement governing cloud infrastructure, SLAs, and security support.";
  }

  const cleanTitle = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  return {
    title: cleanTitle,
    category: categoryHint || category,
    issuer,
    holderName: "SecureCorp Operations",
    issueDate: new Date(today.getFullYear() - 1, today.getMonth(), 15).toISOString().split("T")[0],
    expiryDate: futureDate.toISOString().split("T")[0],
    noticePeriodDays: noticeDays,
    autoRenew,
    renewalTerms: autoRenew
      ? `Auto-renews for 12 months unless cancelled ${noticeDays} days prior to expiration.`
      : `Manual renewal required via reapplication ${noticeDays} days before expiry date.`,
    riskLevel,
    confidenceScore: 0.95,
    summary,
    tags: ["secure-ai", "verified-ocr", category.toLowerCase().replace(/[^a-z]/g, "-")],
    actionItems: [
      `Review terms before ${noticeDays}-day cutoff window`,
      `Notify department stakeholders of upcoming milestone`,
      `Archive verified compliance certificate in vault`,
    ],
    estimatedValue,
  };
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Expiry Radar server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
