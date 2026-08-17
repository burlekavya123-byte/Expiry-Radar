# Expiry Radar - Secure Document AI

Enterprise-grade document lifecycle intelligence platform that detects, tracks, and alerts on contract, license, insurance, and certification expirations with automated OCR, Gemini 3.7 Flash extraction, Cloud SQL PostgreSQL persistence, and early-warning radar analytics.

---

## 📌 Problem Statement

Organizations and enterprises manage hundreds or thousands of critical legal documents, including:
- Vendor & Software Master Services Agreements (MSAs)
- Commercial Real Estate & Equipment Leases
- Corporate Insurance Policies & Underwriting Agreements
- Professional Licenses, Compliance Accreditations (ISO, SOC 2), & Permits
- Employee Certifications & Travel Visas

### The Cost of Inaction:
- **Lapsed Contracts & Penalties:** Overlooked renewal dates cause costly automatic rollovers into unfavorable terms, or sudden service terminations.
- **Compliance & Regulatory Violations:** Expired certifications or insurance coverage trigger non-compliance fines, audit failures, and operational shutdowns.
- **Manual Overhead & Human Error:** Tracking expiration milestones in spreadsheets is error-prone, lacks proactive warning horizons, and provides no auditability.

---

## 💡 Solution

**Expiry Radar** provides an automated, secure document compliance vault and proactive monitoring cockpit:
1. **Intelligent Ingestion & OCR:** Upload PDF agreements or high-resolution document images.
2. **Gemini 3.7 Flash Structured Extraction:** Extracts critical expiry dates, notice period cutoffs, auto-renewal terms, counter-parties, compliance risks, and action items with schema validation.
3. **Proactive Expiry Radar Visualization:** Maps documents across 30-day, 60-day, 90-day, and safe compliance rings with multi-tier urgency horizons.
4. **Automated Alerts & Multi-Channel Dispatch:** Schedules notifications before notice-period deadlines via Email, Slack, SMS, and Webhooks.
5. **Interactive Document AI Assistant:** Ask questions about termination clauses, penalty terms, and renewal conditions directly against any stored agreement.
6. **Enterprise Cloud SQL PostgreSQL Persistence:** Stores documents, audit logs, alert rules, notifications, and organization settings securely with Drizzle ORM.

---

## ✨ Features

- **Expiry Radar Visual Cockpit:** Dynamic radar screen charting all upcoming expiries by urgency radius (≤30 days Critical, ≤60 days Warning, ≤90 days Attention, >90 days Safe).
- **AI Document Analyzer:** Multi-modal analysis parsing contract issuer, holder, issue date, expiration date, notice period days, auto-renewal clause, estimated financial value, and compliance risk level.
- **Document Management Vault:** Comprehensive search, filtering by category (Contracts, Licenses, Insurance, Real Estate, Identity) and risk level, with single-click renewals and CSV export.
- **Automated Alert Rules Engine:** Custom notification triggers with configurable lead times, target channels (Slack, Email, SMS, Webhook), and recipients.
- **Notification Inbox:** Snooze, acknowledge, and resolve alerts with full lifecycle status tracking.
- **Document AI Assistant:** In-drawer contextual chat answering specific legal and compliance questions for any selected agreement.
- **Comprehensive Audit Trail:** Immutable activity logs recording all uploads, AI scans, renewals, deletions, alert dispatches, and security settings changes.
- **Team & Security Management:** Enterprise user profiles, role-based team management (Admin, Editor, Viewer), 2FA status, and session tracking.

---

## 🛠 Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Motion (`motion/react`), Lucide React
- **Backend:** Node.js, Express, TypeScript (`tsx`), esbuild
- **AI Engine:** Google Gemini 3.7 Flash (`@google/genai`) with structured JSON schema output and retry mechanisms
- **Database & ORM:** Cloud SQL (PostgreSQL), Drizzle ORM, Drizzle Kit, `pg` Connection Pool
- **Build System:** Vite 6, Tailwind CSS Vite plugin, TypeScript compiler

---

## 📐 Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                        Client (React 19)                      │
│   Dashboard │ Expiry Radar │ Documents Vault │ Alerts │ Admin │
└──────────────────────────────┬────────────────────────────────┘
                               │  REST API (/api/*)
┌──────────────────────────────▼────────────────────────────────┐
│                   Express Backend (Node.js)                   │
│  - Document Ingestion & Multi-modal Payload Handling          │
│  - Retry & Backoff Engine (503/429 Resiliency)                │
│  - Expiry & Notice-Period Calculation Engine                  │
└──────────────┬────────────────────────────────┬───────────────┘
               │                                │
┌──────────────▼──────────────┐   ┌─────────────▼───────────────┐
│     Google Gemini API       │   │  Cloud SQL PostgreSQL       │
│  (Gemini 3.7 Flash Engine)  │   │  (Drizzle ORM + Pool)       │
│  - Structured Extraction    │   │  - Documents & Metadata     │
│  - Document Q&A Assistant   │   │  - Alert Rules & Inboxes    │
│  - Fallback Heuristics      │   │  - Audit Logs & Team Org    │
└─────────────────────────────┘   └─────────────────────────────┘
```

---

## 📂 Project Structure

```
.
├── drizzle/                     # Generated Drizzle migration files
├── src/
│   ├── components/              # Modular UI components
│   │   ├── ActivityView.tsx     # Audit trail & activity logs
│   │   ├── AlertsView.tsx       # Alert rules & notification management
│   │   ├── AvatarPickerModal.tsx# Profile avatar selector
│   │   ├── DashboardView.tsx    # High-level overview & key metrics
│   │   ├── DocumentDrawer.tsx   # Document detail view & AI Assistant Q&A
│   │   ├── DocumentsView.tsx    # Vault table & grid view with filters
│   │   ├── Header.tsx           # Global search & navigation header
│   │   ├── HelpSupportModal.tsx # Enterprise support ticket submission
│   │   ├── RadarView.tsx        # Visual Expiry Radar canvas & rings
│   │   ├── SettingsView.tsx     # Profile, team seats, & security settings
│   │   ├── Sidebar.tsx          # Main navigation bar
│   │   └── UploadModal.tsx      # Multi-modal document upload & AI extraction
│   ├── db/                      # Database & ORM configurations
│   │   ├── drizzle.config.ts    # Drizzle Kit migration config
│   │   ├── index.ts             # PostgreSQL connection pool & Drizzle client
│   │   ├── repository.ts        # Database queries & repository methods
│   │   └── schema.ts            # PostgreSQL relational schema definitions
│   ├── services/
│   │   └── api.ts               # Frontend API client service
│   ├── utils/
│   │   └── expiry.ts            # Date & expiry math utility functions
│   ├── App.tsx                  # Main application orchestrator
│   ├── index.css                # Global Tailwind CSS entrypoint
│   ├── main.tsx                 # React DOM mount entrypoint
│   ├── mockData.ts              # Initial fallback seed data definitions
│   └── types.ts                 # Shared TypeScript interfaces & types
├── .env.example                 # Environment configuration template
├── .gitignore                   # Git ignore specifications
├── metadata.json                # AI Studio application metadata
├── package.json                 # Project dependencies & npm scripts
├── server.ts                    # Express API server & Gemini integration
├── tsconfig.json                # TypeScript compiler configuration
└── vite.config.ts               # Vite bundler configuration
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory modeled after `.env.example`:

```env
# Gemini AI Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Cloud SQL / PostgreSQL Database Connection
SQL_HOST=your_database_host
SQL_USER=your_database_user
SQL_PASSWORD=your_database_password
SQL_DB_NAME=your_database_name

# Cloud SQL / PostgreSQL Admin Credentials (for migrations)
SQL_ADMIN_USER=your_admin_user
SQL_ADMIN_PASSWORD=your_admin_password

# Host Application URL
APP_URL=http://localhost:3000
```

---

## 🚀 Installation & Local Development

### 1. Prerequisites
- **Node.js**: v20.x or higher
- **PostgreSQL**: PostgreSQL 15+ instance (or Cloud SQL instance)
- **Gemini API Key**: Obtainable from [Google AI Studio](https://aistudio.google.com/)

### 2. Clone and Install Dependencies
```bash
# Clone the repository
git clone https://github.com/your-org/expiry-radar.git
cd expiry-radar

# Install dependencies
npm install
```

### 3. Database Setup & Migrations
Ensure your PostgreSQL database is reachable and environment variables are set in `.env`:

```bash
# Generate and apply schema migrations via Drizzle Kit
npx drizzle-kit generate
npx drizzle-kit migrate
```

### 4. Run Development Server
```bash
# Start backend server with tsx and Vite development middleware on port 3000
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 🔨 Build & Production Deployment

```bash
# Compile TypeScript client with Vite and bundle server with esbuild
npm run build

# Start production server
npm start
```

---

## 🤖 AI Functionality

### 1. Multi-modal Extraction
- Supports analyzing PDF documents and image attachments (`image/png`, `image/jpeg`, `image/webp`).
- Utilizes `gemini-3.7-flash` with JSON schema enforcement to output normalized fields:
  - Contract Title & Categorization
  - Counter-Party Issuer & Holder Name
  - Exact Issue Date & Expiry Date (`YYYY-MM-DD`)
  - Notice Period Days & Auto-Renewal Clause Detection
  - Financial Value / Estimated Commitment
  - Risk Level (`Critical`, `High`, `Medium`, `Low`)
  - AI Confidence Score & Recommended Compliance Action Items

### 2. Contextual Document Q&A
- Ask natural language questions in the Document Drawer about legal obligations, notice windows, non-renewal consequences, and fee structures.
- Powered by context-injected Gemini prompts tailored to each specific agreement.

### 3. Resilience & Exponential Backoff
- Built-in retry handler for handling transient API load (HTTP 503 / 429).
- Automatic smart heuristic fallback ensures uninterrupted document workflows even during network degradation.

---

## 🧪 Testing the End-to-End Flow

To verify all system components working together:

1. **Ingest a Document:**
   - Click **+ New Document** in the top navigation or sidebar.
   - Choose a sample document or upload a PDF/image.
   - Click **Extract with Gemini AI**.
   - Verify extracted fields in the live review step and click **Save & Track Document**.
2. **Verify PostgreSQL Persistence:**
   - The document is stored in the `documents` table.
   - An activity log entry is written to the `activities` table.
   - If expiring within 30 days, an urgent alert notification is created in the `notifications` table.
3. **Examine Expiry Radar:**
   - Navigate to the **Radar** tab to see the document mapped on the circular radar grid according to its remaining days.
4. **Ask Document AI:**
   - Click the document to open the detail drawer.
   - Type a question (e.g., *"What is the notice cutoff date and penalty?"*) into the Document AI Assistant chat.
5. **Manage Alerts & Renewals:**
   - Test renewing the document for +12 months from the drawer or documents table and observe automatic date calculations, notification clearances, and audit logs.

---

## 📄 License

This project is licensed under the **Apache-2.0 License**.
