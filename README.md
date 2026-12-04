# Haq Saathi (हक्क साथी / हक साथी)

**"Know the schemes you qualify for. Check your papers before you apply."**

Haq Saathi is a privacy-first, multilingual (English, Marathi, Hindi) government scholarship and farmer welfare discovery platform for Indian citizens.

## Key Capabilities
- **Deterministic Eligibility Engine (`/engine`)**: Pure JavaScript rule evaluator (no AI guessing) supporting `AND`, `OR`, `NOT`, `equals`, `in`, `less_than`, `greater_than`, `between`, `boolean`, `contains_any`, and exclusions. Classifies results into **Eligible**, **Potentially Eligible** (when optional info is missing), **Almost Eligible** (single failed condition), **Not Eligible**, and **Unable to Verify**.
- **PwD, Caste & Merit Independence**: Disability status (`≥40%` / `≥80%`) is evaluated independently of caste and merit so citizens qualify across multiple categories without duplicates.
- **72 Verified Official Schemes (`/data/schemes`)**: 40 Student Scholarships + 32 Farmer & Rural Welfare Schemes grounded in official portals (`scholarships.gov.in`, `myscheme.gov.in`, `mahadbt2.maharashtra.gov.in`, `pmkisan.gov.in`, `disabilityaffairs.gov.in`, `pmfby.gov.in`, `pmkusum.mnre.gov.in`).
- **Official Beneficiary Dataset Ranking (`/data/beneficiary-stats.json`)**: Ranks results by eligibility status, open status, official beneficiary uptake dataset tier/count, estimated annual benefit value, and deadline urgency.
- **End-to-End Encrypted & Privacy-First**:
  - Anonymous checks run 100% locally in the browser with zero server storage.
  - Optional saved user profiles are encrypted client-side using Web Crypto API **AES-256-GCM + PBKDF2-SHA256** (`frontend/src/utils/crypto.js`) before transmission or storage.
  - Never asks for Aadhaar numbers, bank account numbers, OTPs, or document uploads.
- **Hardened Admin Security**:
  - Predictable `/admin`, `/adm`, `/api/admin`, and `/api/adm` routes are unconditionally blocked with **404 Not Found** on both frontend and backend.
  - Scheme governance endpoints exist only at a non-guessable configured slug (`ADMIN_PANEL_SLUG`) protected by `ADMIN_ACCESS_KEY`, timing-safe verification, rate limiting, and signed HMAC-SHA256 bearer tokens.
- **Gemini Flash Assistant + Google Search Grounding**: Explains schemes, papers, and application steps in the user's selected language via `/api/chat` (API key stays strictly on the backend).
- **Voice & Accessibility (WCAG AA)**: Web Speech API (`en-IN`, `hi-IN`, `mr-IN`) for form fill, chat input, and card read-aloud; Light/Dark mode, High Contrast mode, adjustable text size (`A / A+ / A++`), and `Noto Sans Devanagari`.

## Folder Structure
```text
haq-saathi/
├── .env.example
├── package.json
├── README.md
├── data/
│   ├── README.md
│   ├── beneficiary-stats.json
│   └── schemes/              # 72 verified JSON scheme files
├── engine/
│   ├── deadlines.js
│   ├── evaluator.js
│   ├── ranker.js
│   └── evaluator.test.js
├── scripts/
│   ├── audit-schemes.mjs     # Flags schemes >30 days old & validates schema
│   └── generate-schemes.mjs
├── backend/
│   ├── server.js
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── tests/security.test.js
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── public/sw.js          # Offline cache for loaded pages & scheme JSON
    └── src/
```

## Setup & Running Locally

1. **Install dependencies**:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Fill in `GEMINI_API_KEY` (for live Gemini Flash + Google Search grounding), `SESSION_SECRET`, and optionally `ADMIN_PANEL_SLUG` + `ADMIN_ACCESS_KEY` (never `admin` or `adm`).
3. **Run unit & security tests**:
   ```bash
   npm test
   ```
4. **Audit scheme freshness (>30 days) and schema**:
   ```bash
   npm run audit:schemes
   ```
5. **Run backend and frontend in development**:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
6. **Build for production**:
   ```bash
   npm run build
   npm run start:backend
   ```

## Deployment
- **Single-server (Render / Railway / Fly.io / Cloud Run)**: Run `npm run build` so `frontend/dist` is generated, then start `node backend/server.js` (which serves both `/api/*` and the built SPA with HTTPS termination at the platform edge).
- **Split hosting (Vercel + Node/Firebase Functions)**: Deploy `frontend/` to Vercel (`npm run build`, output `dist`) and `backend/` to Node hosting or Firebase Functions, setting `FRONTEND_ORIGIN` and `VITE_API_BASE` accordingly.
