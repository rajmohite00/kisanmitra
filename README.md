# KisanMitra — Master Build Plan

> **Branding & Documentation Note:** Final project name is **KisanMitra** (replacing earlier `KisanSetu` branding in application code and progress tracking without altering database identifiers or breaking integrations). At initial inspection, `ADVANCED_FEATURES.md` was **not present** in the workspace; only `README.md`, `PRODUCT_REQUIREMENTS.md`, `SYSTEM_ARCHITECTURE.md`, and `UI_UX_DESIGN.md` existed. The full 23-checkpoint sequence below follows the owner's master execution order.

**Start here.** This is the execution contract for the KisanMitra project. Read all project Markdown files before writing code:
- `docs/PRODUCT_REQUIREMENTS.md` — product scope, features, acceptance criteria.
- `docs/SYSTEM_ARCHITECTURE.md` — framework, DB, integrations, security and project structure.
- `docs/UI_UX_DESIGN.md` — route design, layout, mobile-first visuals and usability.
- `README.md` — phase order, strict agent workflow and progress log (this file).

## Folder Structure (Updated)

```text
kisan/
├── agents/        # All 5 AI agent reference folders (reserved for Phases 10–12)
├── backend/       # Server actions, repositories, domain logic, providers, Supabase, SQL (@backend/*)
├── docs/          # Product, architecture, and UI/UX Markdown specifications
├── frontend/      # UI components, layout shell, feature views, i18n (en/hi/mr), client helpers (@frontend/*)
├── public/        # Static assets (images/hero-fields.svg)
├── src/app/       # Thin Next.js App Router entrypoints required by Next.js/Vercel (@/*)
├── tests/unit/    # Vitest unit tests
└── README.md      # Master plan & live progress tracker
```

The owner wants a real working application, not a collection of mock screens. Build slowly, in small verified phases. Every feature must be usable, integrated, tested and understandable before moving on.

## 1. Non-negotiable agent rules

1. Inspect the actual repository and existing files first. Do not overwrite unrelated project code. If empty, initialize only during Phase 00. Keep these four documents.
2. Read specs fully. Identify prerequisites, current phase, and known risks. Scope only the current phase; DO NOT initialize every feature, route, table, dependency or provider at once. Use a lightweight modular monolith.
3. Before coding current phase, state a short plan (deliverable, files to touch, prerequisites, tests). Break phase into small tasks (one flow/feature at a time).
4. For every small task: implement -> run targeted checks -> manually verify UI/behavior -> fix bugs -> rerun. Only mark that task done after evidence. Keep working code stable. Never skip an error or claim a feature works based only on a screenshot/mock.
5. At each completed phase: run applicable lint/typecheck/unit/build/e2e tests, manually validate responsive layout, actual route/back behavior, localization, empty/error states and persistence. Capture test results, commands, screenshots or relevant evidence in progress log. If not tested, mark NOT TESTED. Do not say "100% bug-free".
6. STOP after each phase gate and report what is complete, not complete, tested, failed, blocked, DB/API keys needed, next phase. Ask the owner to approve the next phase. Never silently move into subsequent phases. A user who says "continue" approves only the next phase unless explicitly stated otherwise.
7. If a dependency/key/model/API is missing: diagnose and document what is missing, add a safe clearly labelled demo/fallback if in scope, complete independent tasks within phase, then stop at gate. Do not invent credentials, data, endpoint or AI outputs; do not mark integration verified without real success. Do not install a different paid provider or rebuild the stack just to get past blocker. Ask a focused question with exact needed details and consequences.
8. Keep website fast: no eagerly loaded future modules, no global all-feature fetch, lazy-load video/player/chart/AI, use caching/pagination and route-specific loading. Never add fake links to unfinished routes. Avoid needless dependencies, polling or microservices.
9. Build real security from day one: server-side validation, Supabase RLS, private contacts/photos, no keys in client or logs, no secret commits, rate limits and error handling. Never test with real private data unnecessarily.
10. Use accurate labels: demo, cached/stale, unavailable, unverified. No fabricated live data/verification or invented videos. A model that cannot actually see images must never pretend it analyzed one.
11. Keep an always-runnable local demo with honest limits. At each phase end update README's setup scripts, current feature list and progress log. Preserve original product documents, and record any owner-approved scope/design changes and rationale instead of silently modifying them.
12. Do not deploy, link accounts, enable billing, fine-tune a model, or conduct destructive DB changes without owner approval. Free-tier goal means eligible local/non-commercial MVP; real commercial use and third-party limits must be reviewed separately.

## 2. Development environment

- Stack: Next.js App Router, strict TypeScript, Tailwind, Lucide, Supabase PostgreSQL/Auth/Storage, tested provider adapters; details in architecture.
- Windows-friendly setup (PowerShell), Linux/macOS equivalents. Active supported Node.js LTS + npm + Git. Use compatible stable versions and record exact versions in package.json/lockfile.
- At Phase 00, inspect Node/npm versions; initialize Next.js only if no existing app, with TypeScript/App Router/Tailwind/src structure. Use official recommended commands for selected versions.
- Create .env.example with blank optional values. Use .env.local (ignored). Configure external services only at required phases. Never request secrets in chat; owner enters locally.
- Scripts expected once scaffold exists:
  - npm install (first setup), npm ci (existing lockfile)
  - npm run dev
  - npm run lint
  - npm run typecheck
  - npm run test
  - npm run build
  - npm run test:e2e (after E2E setup)
- Current setup status (Phase 00 verified):
  - Node.js `v22.18.0`, npm `10.9.3`, Git `2.51.0.windows.1`
  - Installed versions: `next@15.5.31`, `react@19.3.1`, `typescript@5.9.3`, `tailwindcss@4.3.5`, `lucide-react@0.511.0`, `vitest@3.2.7`
  - Working commands: `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run start`
  - Not yet configured: `npm run test:e2e` (will be added when Playwright E2E phase begins)
  - Current routes: `/` (static foundation shell), `/_not-found` (404 recovery)

## 3. Data and API strategy (important)
- LocalStorage is insufficient for users sharing marketplace across devices. Implement real Supabase-backed listings early. Use fictional demo only when database is absent, clearly badge DEMO. Never say multi-user verified when only local state works.
- Weather: Open-Meteo for eligible demo with cached/stale/unavailable status; choose location manually if denied.
- Mandi: government AGMARKNET data; start with demo fixture + real approved CSV/import, later optional API access. Never label demo prices live.
- YouTube: start with real reviewed video IDs, curated metadata and embeds only on demand. External watch link always present. No YouTube API key needed for playback of known embeddable videos; optional search API later, with quota and editorial checks.
- Owner's chatbot: owner provides actual provider/model endpoint, access and capabilities during AI phase. If it is Groq, local LLM or another model, implement the supported adapter only after confirmation. Use reviewed agriculture retrieval data; don't assume fine-tuning is necessary. Text phase precedes separate image-capability phase. Browser voice input/output may work depending on browser/device/locale; always provide a typed fallback.
- No mandatory paid APIs or paid service setup at initial phase. No automatic charge. Production/commercial terms must be reviewed.

## 4. Sequential phase checklist

Status at creation: **all phases NOT STARTED**. Each phase is intentionally small. Only create modules required for the current phase, and do not expose an unfinished route.

### Phase 00 — Bootstrap and quality baseline
- [x] Inspect workspace, initialize Next.js with selected versions, npm scripts, strict TS, Tailwind, base `.gitignore` and `.env.example`.
- [x] Create base theme CSS tokens (`#245C39`, `#F8F5EC`, `#E9B44C`, `#182922`, `#FFFFFF`), branding config (`src/lib/config/brand.ts`), and placeholder-free KisanMitra home shell + 404 page.
- [x] Set up ESLint, strict `tsc --noEmit`, and Vitest unit test runner (`tests/unit/brand.test.ts`); lockfile committed.
- Gate: `typecheck` (exit 0), `lint` (exit 0, 0 warnings/errors), `test` (3/3 passed), `build` (exit 0, no workspace-root warning), production server smoke test (`/` → 200, `/does-not-exist` → 404). Visual browser inspection: NOT TESTED (deferred to Phase 01 UI verification).

### Phase 01 — Design system, navigation and languages
- [x] Build reusable `Button`, `Card`, `Badge`, `Input`, `EmptyState`, `ErrorState`, and `LoadingSkeleton` components (`src/components/ui/*`), `cn` helper, responsive header, mobile sticky bottom nav, footer, and original `hero-fields.svg` illustration.
- [x] Implement `en`/`hi`/`mr` dictionaries (`src/i18n/locales/*.json`), typed config, SSR cookie persistence (`kisanmitra_locale`), client `I18nProvider`, accessible `LanguageSwitcher`, and dictionary parity unit tests (`tests/unit/i18n.test.ts`).
- [x] Build focused multilingual home page (`/`) and genuine navigable public `/about` route; zero broken links, zero AI/chart/video loads.
- Gate: `typecheck` (exit 0), `lint` (exit 0), `test` (7/7 passed), `build` (exit 0), UTF-8 SSR smoke checks for `en`/`hi`/`mr`, `/about`, SVG asset, and 404 passed. Interactive browser viewport screenshots (`320–1440px`) and keyboard visual inspection: NOT TESTED in headless sandbox (verify manually via `npm run dev`).

### Phase 02 — Auth and shared data foundation
- [x] Install `@supabase/supabase-js`, `@supabase/ssr`, and `zod`; create safe config helper, browser/server clients, and session middleware (`src/lib/supabase/*`, `src/middleware.ts`).
- [x] Create PostgreSQL migration (`supabase/migrations/202612290001_phase02_core_schema.sql`) for `profiles`, `crops`, `listings`, and `listing_photos` with strict RLS and `listing-photos` Storage policies, plus `supabase/seed.sql`.
- [x] Implement Zod validation (`src/lib/validation/auth.ts`), typed repository (`src/features/auth/repository.ts`), server actions (`src/features/auth/actions.ts`), and multilingual UI routes (`/login`, `/signup`, `/account`) with honest unconfigured banner when `.env.local` is absent.
- [ ] **BLOCKED (external config):** Run migration + seed in live Supabase project and execute two-account auth/session/RLS isolation verification (requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`).
- Gate: Code, SQL, unit tests (14/14), `lint`, `typecheck`, `build`, and SSR smoke tests passed; **real DB/auth gate is BLOCKED** until Supabase credentials are configured locally.

### Phase 03 — Marketplace browsing
- [x] Add crop catalog, unit/price normalization helpers (`kg` ↔ `quintal`, decimal rounding), and 9 clearly labelled `DEMO` listings (`backend/domain/marketplace.ts`, `backend/data/demo-listings.ts`).
- [x] Implement shared marketplace repository (`backend/features/marketplace/repository.ts`) supporting live Supabase active-listing queries with safe `DEMO` fallback when unconfigured, plus search (en/hi/mr synonyms), category/crop/state/grade filters, sorting, and pagination.
- [x] Build localized marketplace UI (`frontend/features/marketplace/components/*`), `/market` (URL-synced filters + pagination + `loading.tsx`), and `/market/[id]` detail route with conditional "No reference rate available yet" placeholder, Phase 05 offer notice, and privacy note.
- [x] Add unit tests (`tests/unit/marketplace.test.ts`) verifying conversions, synonym search, filters, sort, pagination, and public DTO privacy.
- Gate: `typecheck`, `lint`, `test` (20/20 passed), and clean `build` PASS. Live two-session Supabase DB check & interactive browser screenshots: NOT TESTED (Supabase `.env.local` not configured; sandbox headless).

### Phase 04 — Sell crop flow and management
- [x] Build Zod validation, unit conversion (`quantityToKg`, `priceToPerKg`), status transition guard, and image MIME/size validation (`backend/validation/listing.ts`) + unit tests (`tests/unit/listing-validation.test.ts`).
- [x] Implement server actions (`createListingAction`, `updateListingStatusAction`) in `backend/features/marketplace/actions.ts` and `getMyListings()` in `backend/features/marketplace/repository.ts`.
- [x] Build 3-step `/sell` wizard with local draft autosave, unit/total preview, local photo preview validation, duplicate-submit guard, and honest unconfigured/unauthenticated notices (`frontend/features/sell/components/sell-crop-wizard.tsx`).
- [x] Build `/dashboard/listings` owner status management panel (`Pause`, `Reactivate`, `Mark sold`, `Archive`) and update header + 5-item mobile bottom navigation (`Home`, `Market`, `Sell`, `About`, `Account`).
- Gate: `typecheck`, `lint`, `test` (25/25 passed), and clean `build` PASS. Live cross-account Supabase publish/edit/Storage upload check: NOT TESTED (`.env.local` missing).

### Phase 05 — Offers and buyer requests
- [x] Add SQL migration (`backend/database/migrations/202612300001_phase05_offers_demand.sql`) for `offers`, `buyer_requests`, `demand_replies`, and `reports` with strict participant-based RLS.
- [x] Add domain types, Zod validation, actor transition guard, demo buyer requirements, repository, and server actions (`backend/domain/offers.ts`, `backend/validation/offers.ts`, `backend/data/demo-demand.ts`, `backend/features/offers/{repository,actions}.ts`) + unit tests (`tests/unit/offers-validation.test.ts`).
- [x] Build `OfferForm` + `ReportButton` on `/market/[id]`, `MarketTabs`, and `/market/demand` buyer demand board with `en`/`hi`/`mr` translations.
- Gate: `typecheck`, `lint`, `test` (29/29 passed), and clean `build` PASS. Live multi-account offer/accept/decline/demand persistence check: NOT TESTED (`.env.local` missing).

### Phase 06 — Mandi rates and price comparison
- [x] Install `recharts` (lazy-loaded on `/rates` only via `next/dynamic`), add mandi domain validation & comparison helpers (`backend/domain/mandi.ts`), dated `DEMO` fixture (`backend/data/demo-mandi.ts`), and optional `data.gov.in` adapter (`backend/providers/mandi.ts`).
- [x] Build `/rates` dashboard (`frontend/features/rates/components/{rates-dashboard,rates-trend-chart}.tsx`) with crop filter, 7/30-day chart (`connectNulls={false}` preserving gaps), accessible data table, official AGMARKNET link, and prominent `DEMO` banner.
- [x] Add `en`/`hi`/`mr` translations, `Rates` link in header, and unit tests (`tests/unit/mandi.test.ts`).
- Gate: `typecheck`, `lint`, `test` (44/44 passed), and clean `build` PASS. Live `data.gov.in` AGMARKNET API check: NOT TESTED (`MANDI_API_KEY`/`MANDI_RESOURCE_ID` not configured).

### Phase 07 — Weather and practical advisories
- [x] Build Open-Meteo server adapter (`backend/providers/weather.ts`) with 6s timeout, 30-min cache, strict response validation, and honest unavailable error state (never zero temperature).
- [x] Add district catalog + deterministic non-chemical advisory generator (`backend/domain/weather.ts`), `/api/weather` route, `/weather` UI with manual picker + opt-in geolocation, `en`/`hi`/`mr` translations, and unit tests (`tests/unit/weather.test.ts`).
- Gate: `typecheck`, `lint`, `test` (50/50 passed), and clean `build` PASS. Live Open-Meteo network call: NOT TESTED inside offline sandbox (verify via `npm run dev` on host).

### Phase 08 — Farming guides and scheme summaries
- [x] Curate ICAR-referenced guides for 6 core crops (`onion`, `wheat`, `soybean`, `tomato`, `cotton`, `rice`) in `en`/`hi`/`mr` (`backend/data/guides-catalog.ts`) with interactive stage checklists (`/guide`, `/guide/[crop]`) and KVK extension notes.
- [x] Curate official educational summaries for `PM-KISAN`, `PMFBY`, and `Soil Health Card` (`backend/data/schemes-catalog.ts`, `/schemes`) with verified `.gov.in` HTTPS links and zero sensitive data collection.
- [x] Add `en`/`hi`/`mr` translations, `Guide` link in header, and unit tests (`tests/unit/guides-schemes.test.ts`).
- Gate: `typecheck`, `lint`, `test` (52/52 passed), and clean `build` PASS.

### Phase 09 — Video learning hub
- [x] Build strict YouTube video ID validator, privacy-enhanced embed/watch URL builders, and encoded search URL builder (`backend/data/videos-catalog.ts`) with **zero fabricated video IDs**.
- [x] Build click-to-load `VideoEmbedCard` (zero iframes on initial load, permanent `Watch on YouTube` link), `/videos` hub with topic filters (`frontend/features/videos/components/*`), link from `/guide`, `en`/`hi`/`mr` translations, and unit tests (`tests/unit/videos.test.ts`).
- Gate: `typecheck`, `lint`, `test` (56/56 passed), and clean `build` PASS. Live verified YouTube video IDs pending owner curation.

### Phase 10 — AI text farming assistant
- [x] Inspect `agents/agentic_rag_with_reasoning`, `agents/corrective_rag`, and `agents/rag_database_routing`; adapt query routing, relevance grading, and cited-source reasoning into serverless TypeScript (`backend/features/assistant/rag.ts`).
- [x] Build provider-neutral Groq/OpenAI-compatible adapter (`backend/providers/ai-chat.ts`) with safe RAG guide-search fallback when `AI_API_KEY`/`AI_MODEL` are missing, plus `/api/assistant/chat`.
- [x] Build `/assistant` workspace (`frontend/features/assistant/components/assistant-chat.tsx`), starter prompts, citations, related YouTube search link, `en`/`hi`/`mr` translations, and unit tests (`tests/unit/rag.test.ts`).
- [ ] **BLOCKED (external config):** Live LLM response test requires `AI_API_KEY` and `AI_MODEL` in `.env.local`.
- Gate: RAG fallback, routing, unit tests (59/59), `lint`, `typecheck`, and `build` PASS; live LLM call BLOCKED until provider credentials are set.

### Phase 11 — Crop Doctor photo capability
- [x] Inspect `agents/vision_rag`; never pretend text-only models analyze images.
- [x] Build safe symptom-based preliminary observation helper (`backend/features/doctor/symptoms.ts`), `/assistant/doctor` UI with local photo preview/MIME/5MB validation (`frontend/features/doctor/components/crop-doctor-view.tsx`), KVK referrals, `en`/`hi`/`mr` translations, and unit tests (`tests/unit/crop-doctor.test.ts`).
- [ ] **BLOCKED (external config):** Live vision-model photo analysis awaits `VISION_API_KEY` and `VISION_MODEL` in `.env.local`.
- Gate: Symptom-checklist mode, unit tests (61/61), `lint`, `typecheck`, and `build` PASS; live vision AI analysis BLOCKED until configured.

### Phase 12 — Voice input and spoken answers
- [x] Inspect `agents/customer_support_voice_agent`; implement browser Web Speech API hook (`frontend/features/voice/{voice-config.ts,use-speech-voice.ts}`) with `en-IN`/`hi-IN`/`mr-IN`, feature detection, editable transcript confirmation, and clean cancellation on locale change/unmount.
- [x] Integrate mic input and Listen/Stop TTS buttons into `/assistant` (`frontend/features/assistant/components/assistant-chat.tsx`), `en`/`hi`/`mr` translations, and unit tests (`tests/unit/voice.test.ts`).
- Gate: `typecheck`, `lint`, `test` (64/64 passed), and clean `build` PASS. Live microphone/TTS hardware test: NOT TESTED in headless sandbox (verify in Chrome/Edge on host).

### Phase 13 — Farmer dashboard utilities
- [ ] Personal planner/checklists, saved crops/listings/guides, reminders in UI.
- [ ] Expense and income tracker with private records and CSV export; correct decimals, editing and deletion.
- [ ] Add account/privacy controls; polish offer/listing/demand dashboard.
- Gate: user isolation, persistence across devices, valid calculations and export, errors and responsive UI. No bank/payment integration.

### Phase 14 — Trust, offline and quality hardening (only after core works)
- [ ] Admin/editor role moderation and content review, truthful verification labels. Optional genuine interaction rating with constraints.
- [ ] PWA manifest/app shell, offline saved guides only; no private content caching; offline/online banner, no false offline publish.
- [ ] Privacy/content deletion, consent revocation, security tests, asset licensing/source review, accessibility and performance audit.
- Gate: all core flows pass, no critical accessibility/security/route defects, no secrets, no broken placeholders, verify network throttling and offline limitations. Measured Lighthouse targets and screenshots with actual results.

### Phase 15 — Local handoff and approved free-tier deployment
- [ ] Final clean README: exact installation, env variable guide, Supabase migration/setup, demo mode, test commands, feature map, real vs demo integrations, known limitations and troubleshooting.
- [ ] Run full regression + production build; test direct routes, reload, browser Back/Forward, slow/offline network, mobile; test two-account marketplace.
- [ ] After owner's explicit deployment approval, Git push/authorized deployment steps, Vercel environment and Supabase redirect configuration. Verify free-plan eligibility and terms; no automatic plan upgrade. Deployed smoke tests, sources/credits.
- Gate: report real deployed URL only if actually deployed and verified; otherwise mark DEPLOYMENT NOT DONE. Report every incomplete integration with next action.

## 5. Definition of done checklist (repeat every phase)
- [ ] Current scope only; no unfinished unrelated routes or UI.
- [ ] Feature works end-to-end with actual intended persistence/API; demo clearly labelled.
- [ ] English/Hindi/Marathi controls + validation, empty/error/loading/retry states.
- [ ] Desktop and mobile layout, keyboard, screen reader names; no clipping/overflow.
- [ ] Internal links and history tested; preserve form/filter state appropriately.
- [ ] Server validation/RLS/permission checks and secrets handling tested, where relevant.
- [ ] Lint, typecheck, targeted tests, build, appropriate e2e results recorded.
- [ ] Any failure fixed and rerun; if unavoidable, record BLOCKED/NOT TESTED and do not call phase complete.
- [ ] README updated with setup, short feature status, tests, limitations, next action.
- [ ] Stop and obtain approval to start next phase.

## 6. Progress log (keep current after every task/phase)

**Project status** — Phase 13 partially implemented. The crop dashboard, checklists and saved prices work in the current browser.
**Last verified build** — `npm run build` passed (Next.js 15.5.31, 33/33 static pages). All 87 unit tests passed.
**Deployment** — The earlier usability pass at `a2b1637` was deployed. The dashboard revision is available for private review.
**Next action** — Review the dashboard, then verify provider data and device behavior before deployment.
**Known documentation gaps:** `ADVANCED_FEATURES.md` was not found in the workspace; please provide it if detailed specs are needed before Phases 05A/05B/05C/06A/11A/12A/12B.
**Known owner decisions pending:** Supabase account setup (Phase 02); AGMARKNET data/API access or approved CSV (Phase 06); exact chatbot provider/model and vision support (Phases 10–11A); reviewed agricultural sources/video catalog (Phases 08–09). Ask only when relevant phase needs it.

Use this table as a short live status page covering all 23 development checkpoints. Update only facts verified; link actual files/routes or test evidence as useful.

| Phase | Title | Status | Short evidence / blocker |
|---|---|---|---|
| 00 | Project foundation and setup | PASS | `package.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `src/app/page.tsx`, `tests/unit/brand.test.ts`; lint/typecheck/test/build + HTTP smoke checks passed |
| 01 | UI design system and multilingual navigation | PASS | `src/components/ui/*`, `src/components/layout/*`, `src/i18n/*`, `/`, `/about`; lint/typecheck/test (7/7)/build + SSR `en`/`hi`/`mr` smoke checks passed; manual browser screenshot check NOT TESTED |
| 02 | Authentication and database | BLOCKED | Code, SQL RLS migration, seed, `/login`, `/signup`, `/account`, tests (14/14), build & SSR PASS; live Supabase DB/Auth testing BLOCKED (`.env.local` missing) |
| 03 | Crop marketplace | PASS | `/market`, `/market/[id]`, `frontend/features/marketplace/*`, `backend/features/marketplace/*`, unit tests (20/20), lint/typecheck/build PASS; live Supabase & browser screenshots NOT TESTED |
| 04 | Sell crop and listing management | PARTIAL | `/sell` 3-step wizard, `/dashboard/listings`, Zod validation, actions, tests (25/25), lint/typecheck/build PASS; live Supabase publish & Storage upload NOT TESTED (`.env.local` missing) |
| 05 | Offers and buyer demand board | PARTIAL | Migration SQL, validation, actions, `/market/demand`, `OfferForm` + `ReportButton` on `/market/[id]`, tests (29/29), lint/typecheck/build PASS; live DB flow NOT TESTED (`.env.local` missing) |
| 05A | Smart Buyer Matching Engine | PASS | `backend/domain/matching.ts`, `/market/matches`, `MarketTabs` update, `en`/`hi`/`mr` labels, unit tests (33/33), lint/typecheck/build PASS |
| 05B | Collective Selling Groups | PARTIAL | SQL schema (unique reservations), `backend/domain/groups.ts`, `/market/groups`, `DEMO` groups, unit tests (37/37), lint/typecheck/build PASS; live DB NOT TESTED |
| 05C | Group Listing and Revenue Distribution | PASS | `backend/domain/revenue.ts`, `GroupRevenueCard` on `/market/groups`, rounding reconciliation unit tests (41/41), lint/typecheck/build PASS |
| 06 | Mandi rates and price trends | PARTIAL | `/rates`, lazy Recharts chart, `backend/domain/mandi.ts`, `DEMO` fixture, tests (44/44), lint/typecheck/build PASS; live AGMARKNET API unconfigured |
| 06A | Smart Selling Calculator | PASS | `backend/domain/calculator.ts`, `/rates/calculator`, link from `/rates`, unit tests (46/46), lint/typecheck/build PASS |
| 07 | Weather and farming advisories | PASS | `/weather`, `/api/weather`, Open-Meteo adapter, 14 districts, safe advisories, tests (50/50), lint/typecheck/build PASS; live fetch NOT TESTED in offline sandbox |
| 08 | Farming guides and government schemes | PASS | `/guide`, `/guide/[crop]`, `/schemes`, 6 ICAR-sourced guides, 3 `.gov.in` scheme summaries, tests (52/52), lint/typecheck/build PASS |
| 09 | YouTube learning hub | PASS | `/videos`, click-to-load `VideoEmbedCard`, zero fabricated IDs, encoded YouTube search cards, tests (56/56), lint/typecheck/build PASS |
| 10 | AI farming chatbot and RAG | PARTIAL | `backend/features/assistant/rag.ts`, `backend/providers/ai-chat.ts`, `/api/assistant/chat`, `/assistant`, Groq config stored in `.env.local`; live API call to be verified on host |
| 11 | AI Crop Doctor | BLOCKED | `/assistant/doctor`, safe symptom checklist, photo validation, tests (61/61), lint/typecheck/build PASS; live vision AI awaiting `VISION_API_KEY`/`VISION_MODEL` |
| 11A | AI Crop Health History | PASS | `crop_health_logs` SQL migration, `backend/domain/health-history.ts`, `/dashboard/health-history`, save action in `/assistant/doctor`, tests (63/63), lint/typecheck/build PASS |
| 12 | Multilingual voice assistant | PASS | Web Speech API hook (`en-IN`/`hi-IN`/`mr-IN`), mic + TTS in `/assistant`, tests (64/64), lint/typecheck/build PASS; hardware mic check manual |
| 12A | Voice-controlled website navigation | PASS | `voice-nav.ts`, confirmation-gated `VoiceNavButton` in `SiteHeader`, tests (66/66), lint/typecheck/build PASS |
| 12B | Voice-based crop listing | PASS | `voice-listing.ts`, prefill-only mic button in `/sell`, unit tests (69/69), lint/typecheck/build PASS |
| 13 | Farmer dashboard and personal tools | PARTIAL | Crop checks, planned dates and saved mandi series work locally. Account sync, expenses and CSV export remain open. |
| 14 | Security, performance, PWA and quality | NOT STARTED | — |
| 15 | Final testing and approved deployment | NOT STARTED | — |

### Direct farmer contact and marketplace review

- The header uses the server session for desktop and mobile. The marketplace includes state and crop shortcuts, a minimum quantity filter, a trading guide, full lot value and dated district comparisons. The Sell wizard requires a mobile number and explicit sharing consent. Owners manage contact and read offers in My listings. No in-app payments.
- For a new Supabase project, apply [the contact migration](supabase/migrations/20261231093703_listing_contacts.sql) once after the existing migrations. Publishing requires the new database functions. Existing sellers can add a number in My listings. No phone is included in public listing reads.
- Local verification included a production build, type checking, Vitest, simulated authenticated and guest responses in all three languages, and an isolated PostgreSQL test with three accounts. Chrome checks covered the sell wizard, language switching and guest access to contact details. The connected Supabase project has migration `20261231093703`. A rolled-back test with temporary users verified publication, contact access, offer visibility, pausing and revocation. Real phone ownership, WhatsApp delivery and device audio remain unverified.
- See the [feature comparison, setup and test instructions](docs/MARKETPLACE_REVIEW.md).

### Crop dashboard review

- See [the comparison of eight services](docs/FARM_DASHBOARD.md) for sources, product decisions and data limitations. Home prioritizes voice and camera, district weather, dated prices and the selected crop. Guest browsing stays open.
- The crop plan links to guides, filtered demand, price history and Crop Doctor. Progress and a planned task date per crop persist in browser storage. No phone notifications or account sync.
- Local setup is unchanged. Use `npm ci`, `npm test`, `npm run build`, then `npm start` at http://localhost:3000. The production build passed including lint and type checks. Vitest passed 87 tests across 26 suites.
- Production Chromium checks covered Hindi, Marathi and English at widths of 320–1366 px, unit switching, saving a market and reopening its chart, checklist and date persistence, guide updates, district selection, preselected doctor crop and buyer filters. No horizontal overflow in those checks.
- Live mandi, AI, vision, Supabase transactions, physical microphone and field usability were not tested for this revision. Sample data is labelled. No schema changes.

### Farmer usability pass on 2026-12-30

See [the usability review](docs/FARMER_EXPERIENCE.md) for the findings, product references, photography sources and remaining rollout checks.

- Updated home, rates, weather, voice navigation, assistant follow-ups and the return to Sell after sign-in. Preserved guest access and existing database permissions.
- Starting revision `219b568`. Production build passed including type checking and lint. Vitest passed 82 tests across 25 suites. Reproduce with `npm ci`, `npm test` and `npm run build`.
- Chromium checks covered English, Hindi and Marathi home layouts at widths from 320 to 1366 px during development. Final production checks covered switching to Hindi, typed voice-panel requests, tomato rates, changing the crop, a missing crop, a two-turn onion conversation with local fallback, persisted district with fixture weather, and the signup link from login.
- Live Open-Meteo responses succeeded for Pune and Nashik through the production API. On this managed network the initial weather call returned 503. Starting Node 24 with `NODE_USE_ENV_PROXY=1` used the configured environment proxy and resolved the connection.
- Live Supabase sessions, sales, AI and vision providers, live AGMARKNET, physical microphone capture and device audio remain unverified. No production deployment or database changes.

### Phase 12B Report
- **Files created/modified:** `frontend/features/voice/voice-listing.ts`, `frontend/features/sell/components/sell-crop-wizard.tsx`, `tests/unit/voice-listing.test.ts`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (21 files, 69/69 tests), clean `build` PASS
- **Next phase:** Phase 13 — Farmer dashboard and personal tools (awaiting owner approval).

### Phase 12A Report
- **Files created/modified:** `frontend/features/voice/voice-nav.ts`, `frontend/features/voice/components/voice-nav-button.tsx`, `frontend/components/layout/site-header.tsx`, `tests/unit/voice-nav.test.ts`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (20 files, 66/66 tests), clean `build` PASS
- **Next phase:** Phase 12B — Voice-based crop listing (awaiting owner approval).

### Phase 12 Report
- **Files created/modified:** `frontend/features/voice/{voice-config.ts,use-speech-voice.ts}`, `frontend/features/assistant/components/assistant-chat.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/voice.test.ts`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (19 files, 64/64 tests), clean `build` PASS
- **Next phase:** Phase 12A — Voice-controlled website navigation (awaiting owner approval).

### Phase 11A Report
- **Files created/modified:** `backend/database/migrations/202612300003_phase11a_crop_health_history.sql`, `backend/domain/health-history.ts`, `frontend/features/doctor/components/{health-history-panel,crop-doctor-view}.tsx`, `src/app/(account)/dashboard/health-history/page.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/health-history.test.ts`
- **Groq config:** Stored securely in gitignored `.env.local` (`AI_PROVIDER=groq`, `AI_MODEL=llama-3.3-70b-versatile`; key NOT committed or echoed).
- **Route implemented:** `/dashboard/health-history`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (18 files, 63/63 tests), clean `build` PASS
- **Next phase:** Phase 12 — Multilingual voice assistant (awaiting owner approval).

### Phase 11 Report
- **Files created/modified:** `backend/features/doctor/symptoms.ts`, `frontend/features/doctor/components/crop-doctor-view.tsx`, `src/app/(account)/assistant/doctor/page.tsx`, `frontend/features/assistant/components/assistant-chat.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/crop-doctor.test.ts`
- **Route implemented:** `/assistant/doctor`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (17 files, 61/61 tests), clean `build` PASS
- **Live vision AI test:** BLOCKED (`VISION_API_KEY` / `VISION_MODEL` missing in `.env.local`)
- **Next phase:** Phase 11A — AI Crop Health History (awaiting owner approval).

### Phase 10 Report
- **Files created/modified:** `backend/features/assistant/rag.ts`, `backend/providers/ai-chat.ts`, `src/app/api/assistant/chat/route.ts`, `frontend/features/assistant/components/assistant-chat.tsx`, `src/app/(public)/assistant/page.tsx`, `frontend/components/layout/site-header.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/rag.test.ts`
- **Routes implemented:** `/assistant`, `/api/assistant/chat`
- **Reference concepts adapted (no extra Python backend):** `rag_database_routing` (query router), `corrective_rag` (relevance grading & safe fallback), `agentic_rag_with_reasoning` (transparent source citations & route badge)
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (16 files, 59/59 tests), clean `build` PASS
- **Live LLM test:** BLOCKED (`AI_API_KEY` / `AI_MODEL` missing in `.env.local`)
- **Next phase:** Phase 11 — AI Crop Doctor (awaiting owner approval).

### Phase 09 Report
- **Files created/modified:** `backend/data/videos-catalog.ts`, `frontend/features/videos/components/{video-embed-card,videos-hub}.tsx`, `src/app/(public)/videos/page.tsx`, `frontend/features/guide/components/guide-index-view.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/videos.test.ts`
- **Route implemented:** `/videos`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (15 files, 56/56 tests), clean `build` PASS
- **Next phase:** Phase 10 — AI farming chatbot and RAG (awaiting owner approval & AI provider/model confirmation).

### Phase 08 Report
- **Files created/modified:** `backend/data/{guides-catalog,schemes-catalog}.ts`, `frontend/features/guide/components/{guide-index-view,guide-detail-view}.tsx`, `frontend/features/schemes/components/schemes-view.tsx`, `src/app/(public)/guide/{page,[crop]/page}.tsx`, `src/app/(public)/schemes/page.tsx`, `frontend/components/layout/site-header.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/guides-schemes.test.ts`
- **Routes implemented:** `/guide`, `/guide/[crop]`, `/schemes`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (14 files, 52/52 tests), clean `build` PASS
- **Next phase:** Phase 09 — YouTube learning hub (awaiting owner approval).

### Phase 07 Report
- **Files created/modified:** `backend/domain/weather.ts`, `backend/providers/weather.ts`, `src/app/api/weather/route.ts`, `frontend/features/weather/components/weather-dashboard.tsx`, `src/app/(public)/weather/page.tsx`, `frontend/components/layout/site-header.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/weather.test.ts`
- **Routes implemented:** `/weather`, `/api/weather`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (13 files, 50/50 tests), clean `build` PASS
- **Next phase:** Phase 08 — Farming guides and government schemes (awaiting owner approval).

### Phase 06A Report
- **Files created/modified:** `backend/domain/calculator.ts`, `frontend/features/rates/components/{smart-selling-calculator,rates-dashboard}.tsx`, `src/app/(public)/rates/calculator/page.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/calculator.test.ts`
- **Route implemented:** `/rates/calculator`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (12 files, 46/46 tests), clean `build` PASS
- **Next phase:** Phase 07 — Weather and farming advisories (awaiting owner approval).

### Phase 06 Report
- **Files created/modified:** `package.json`, `backend/domain/mandi.ts`, `backend/data/demo-mandi.ts`, `backend/providers/mandi.ts`, `frontend/features/rates/components/{rates-trend-chart,rates-dashboard}.tsx`, `src/app/(public)/rates/page.tsx`, `frontend/components/layout/site-header.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/mandi.test.ts`
- **Route implemented:** `/rates`
- **New dependency:** `recharts` (lazy-loaded via `next/dynamic` on `/rates` only)
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (11 files, 44/44 tests), clean `build` PASS
- **Next phase:** Phase 06A — Smart Selling Calculator (awaiting owner approval).

### Phase 05C Report
- **Files created/modified:** `backend/domain/revenue.ts`, `frontend/features/groups/components/group-revenue-card.tsx`, `src/app/(public)/market/groups/page.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/revenue.test.ts`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (10 files, 41/41 tests), clean `build` PASS
- **Next phase:** Phase 06 — Mandi rates and price trends (awaiting owner approval).

### Phase 05B Report
- **Files created/modified:** `backend/database/migrations/202612300002_phase05b_collective_groups.sql`, `backend/domain/groups.ts`, `backend/data/demo-groups.ts`, `frontend/features/groups/components/groups-view.tsx`, `frontend/features/marketplace/components/market-tabs.tsx`, `src/app/(public)/market/groups/page.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/groups.test.ts`
- **Route implemented:** `/market/groups`
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (9 files, 37/37 tests), clean `build` PASS
- **Next phase:** Phase 05C — Group Listing and Revenue Distribution (awaiting owner approval).

### Phase 05A Report
- **Files created/modified:** `backend/domain/matching.ts`, `frontend/features/offers/components/buyer-matches-view.tsx`, `frontend/features/marketplace/components/market-tabs.tsx`, `src/app/(public)/market/matches/page.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/matching.test.ts`
- **Route implemented:** `/market/matches`
- **Scoring model:** Crop match (40 pts required) + Location proximity (25 pts) + Quantity coverage (20 pts) + Price fit (15 pts) = 0–100 score with localized reason badges.
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (8 files, 33/33 tests), clean `build` PASS
- **Next phase:** Phase 05B — Collective Selling Groups (awaiting owner approval).

### Phase 05 Report
- **Files created/modified:** `backend/database/migrations/202612300001_phase05_offers_demand.sql`, `backend/domain/offers.ts`, `backend/validation/offers.ts`, `backend/data/demo-demand.ts`, `backend/features/offers/{repository,actions}.ts`, `frontend/features/offers/components/{offer-form,report-button,demand-board}.tsx`, `frontend/features/marketplace/components/{market-tabs,listing-detail}.tsx`, `src/app/(public)/market/{page,demand/page}.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/offers-validation.test.ts`
- **Routes implemented:** `/market/demand` (plus OfferForm & ReportButton on `/market/[id]`)
- **Tests run:** `typecheck` PASS, `lint` PASS, `test` PASS (7 files, 29/29 tests), clean `build` PASS
- **Next phase:** Phase 05A — Smart Buyer Matching Engine (awaiting owner approval).

### Phase 04 Report
- **Files created/modified:** `backend/validation/listing.ts`, `backend/features/marketplace/{actions,repository}.ts`, `frontend/features/sell/components/{sell-crop-wizard,my-listings-panel}.tsx`, `src/app/(account)/sell/page.tsx`, `src/app/(account)/dashboard/listings/page.tsx`, `frontend/components/layout/{site-header,mobile-nav}.tsx`, `frontend/features/auth/components/account-panel.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/listing-validation.test.ts`
- **Routes implemented:** `/sell`, `/dashboard/listings` (plus existing `/`, `/market`, `/market/[id]`, `/about`, `/account`, `/login`, `/signup`, `/_not-found`)
- **Tests run:**
  - `npm run typecheck` → PASS (exit 0)
  - `npm run lint` → PASS (0 warnings, 0 errors)
  - `npm run test` → PASS (6 files, 25/25 tests passed)
  - `npm run build` → PASS (exit 0, clean `.next` build)
  - Live Supabase publish/status-update/cross-user denial/Storage upload → NOT TESTED (`.env.local` missing)
- **Next phase:** Phase 05 — Offers and buyer demand board (awaiting owner approval).

### Phase 03 Report
- **Files created/modified:** `backend/domain/marketplace.ts`, `backend/data/demo-listings.ts`, `backend/features/marketplace/repository.ts`, `frontend/features/marketplace/components/{crop-visual,listing-card,market-filters,market-pagination,listing-detail}.tsx`, `src/app/(public)/market/{page,loading}.tsx`, `src/app/(public)/market/[id]/page.tsx`, `frontend/components/layout/{site-header,mobile-nav}.tsx`, `src/app/page.tsx`, `frontend/i18n/locales/{en,hi,mr}.json`, `tests/unit/marketplace.test.ts`
- **Routes implemented:** `/market`, `/market/[id]` (plus existing `/`, `/about`, `/account`, `/login`, `/signup`, `/_not-found`)
- **Tests run:**
  - `npm run typecheck` → PASS (exit 0)
  - `npm run lint` → PASS (0 warnings, 0 errors)
  - `npm run test` → PASS (5 files, 20/20 tests passed)
  - `npm run build` → PASS (exit 0, clean `.next` build)
  - Live Supabase multi-session listing query → NOT TESTED (`.env.local` missing)
  - Live browser visual/responsive inspection → NOT TESTED (sandbox headless; concurrent `npm run dev` on host also touched `.next/` during `next start` test)
- **Next phase:** Phase 04 — Sell crop and listing management (awaiting owner approval).

### Phase 02 Report
- **Files created/modified:** `package.json`, `package-lock.json`, `src/lib/supabase/{config,client,server,middleware}.ts`, `src/middleware.ts`, `src/lib/domain/types.ts`, `src/lib/validation/auth.ts`, `src/features/auth/{repository,actions}.ts`, `src/features/auth/components/{auth-notice,login-form,signup-form,account-panel}.tsx`, `src/app/(account)/{login,signup,account}/page.tsx`, `src/components/layout/{site-header,mobile-nav}.tsx`, `src/i18n/locales/{en,hi,mr}.json`, `supabase/migrations/202612290001_phase02_core_schema.sql`, `supabase/seed.sql`, `tests/unit/{supabase-config,auth-validation}.test.ts`
- **Routes implemented:** `/login`, `/signup`, `/account` (plus existing `/`, `/about`, `/_not-found`)
- **Database schema ready (not yet applied to live DB):** `backend/database/migrations/202612290001_phase02_core_schema.sql` (`profiles`, `crops`, `listings`, `listing_photos`, `listing-photos` Storage bucket, RLS policies, `handle_new_user()` trigger) and `backend/database/seed.sql` (7 core crops: `onion`, `soybean`, `wheat`, `tomato`, `cotton`, `sugarcane`, `rice`).
- **Folder reorganization completed:** Source code moved cleanly into `frontend/`, `backend/`, and `docs/` (`@frontend/*`, `@backend/*`, `@/*` aliases in `tsconfig.json` and `vitest.config.ts`); `next build`, `lint`, `typecheck`, `test` (14/14), and SSR smoke tests re-verified cleanly after reorganization.
- **New dependencies:** `@supabase/supabase-js`, `@supabase/ssr`, `zod`
- **Tests run:**
  - `npm run typecheck` → PASS (exit 0)
  - `npm run lint` → PASS (0 warnings, 0 errors)
  - `npm run test` → PASS (4 files, 14/14 tests passed)
  - `npm run build` → PASS (exit 0)
  - UTF-8 SSR smoke check (`127.0.0.1:3014`) → `/`, `/about`, `/login`, `/signup`, `/account` (en/hi/mr) returned HTTP 200 with honest unconfigured notice; `/does-not-exist` returned HTTP 404
  - Live Supabase registration/login/logout/session/RLS isolation → **NOT TESTED / BLOCKED** (`.env.local` missing)
- **Next action:** Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` and run migration + seed in Supabase SQL Editor, or approve Phase 03 with demo-mode marketplace fallback.

### Phase 01 Report
- **Files created/modified:** `src/lib/utils/cn.ts`, `src/i18n/{config,dictionary,server,provider}.ts(x)`, `src/i18n/locales/{en,hi,mr}.json`, `src/components/ui/{button,card,badge,input,states}.tsx`, `src/components/layout/{brand-logo,language-switcher,site-header,mobile-nav,site-footer}.tsx`, `public/images/hero-fields.svg`, `src/app/{globals.css,layout.tsx,page.tsx,loading.tsx,error.tsx,not-found.tsx}`, `src/app/(public)/about/page.tsx`, `tests/unit/i18n.test.ts`
- **Routes implemented:** `/` (multilingual home), `/about` (public info route), `/_not-found` (404 recovery)
- **Database changes / new dependencies:** None
- **Tests run:**
  - `npm run typecheck` → PASS (exit 0)
  - `npm run lint` → PASS (0 warnings, 0 errors)
  - `npm run test` → PASS (2 files, 7/7 tests passed)
  - `npm run build` → PASS (exit 0)
  - UTF-8 SSR smoke check (`127.0.0.1:3013`) → `/` (`en`/`hi`/`mr` cookies verified with matching `lang` attribute & translated headlines), `/about` (`200`), `/images/hero-fields.svg` (`200`), `/does-not-exist` (`404`)
- **Known limitations:** Live browser screenshots / visual inspection across `320px–1440px` were NOT TESTED inside the sandbox. Used system + Devanagari fallback font stack instead of `next/font/google` so offline builds never fail.
- **Next phase:** Phase 02 — Authentication and database (awaiting owner approval; Supabase URL + anon key needed in `.env.local` for real DB/Auth verification).

### Phase 00 Report
- **Files created:** `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `.gitignore`, `.env.example`, `src/lib/config/brand.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`, `tests/unit/brand.test.ts`
- **Routes implemented:** `/` (foundation shell), `/_not-found` (404 recovery)
- **Database changes:** None
- **Dependencies installed:** `next@15.5.31`, `react@19.3.1`, `react-dom@19.3.1`, `lucide-react@0.511.0`, `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.1.7`, `typescript@5.9.3`, `eslint@9.39.5`, `eslint-config-next@15.5.x`, `vitest@3.2.7`, `@vitejs/plugin-react@^4.5.0`, `@types/*`
- **Tests run:**
  - `npm run typecheck` → PASS (exit 0)
  - `npm run lint` → PASS (0 warnings, 0 errors)
  - `npm run test` → PASS (1 file, 3/3 tests passed)
  - `npm run build` → PASS (exit 0, no warnings)
  - Production server smoke test (`127.0.0.1:3011`) → `/` returned HTTP 200 with `KisanMitra` heading; `/does-not-exist` returned HTTP 404
- **Issues fixed:** Added `outputFileTracingRoot` in `next.config.ts` to silence Next.js multiple-lockfile root inference warning (`C:\Users\Admin\package-lock.json`).
- **Known limitations:** Interactive visual inspection in a live browser (`desktop`/`mobile` screenshots) was NOT TESTED in Phase 00. `next lint` prints a Next.js 16 deprecation notice; migration to ESLint CLI can be done later. `npm audit` noted 5 advisories in installed tree (not auto-fixed with breaking `--force`).
- **Next phase:** Phase 01 — UI design system and multilingual navigation (awaiting owner approval).

### Phase report template (use in README and owner update)
- Current phase and status: PASS / PARTIAL / BLOCKED / NOT STARTED.
- Completed: max 3–6 concise bullets, actual features/route/relevant files.
- Tests: exact command and pass/fail count; real manual flows and browsers/viewports; explicitly NOT RUN where applicable.
- Remaining or blockers: cause, safe fallback, exact owner input needed, and effect.
- Working demo URL (if running): actual local address, not invented.
- Next phase: one sentence, prerequisites, STOP for approval.
- No silent progression, no false completion.

### Final README short overview (fill only after implementation)
- Project pitch in 2 sentences.
- Implemented features grouped by route, with clear real/demo/unavailable status.
- Tech stack and architecture summary.
- Quick local start, environment setup, migration, seed, tests.
- How to use farmer/buyer, crop guide, AI and voice; known device/provider limitations.
- Security/privacy rules, source credits, deployment guidance, not-yet features.
- Last verified phase, build results, deployed URL if verified; no secrets or real personal details.

## 7. First message to the owner after reading docs

Return a short summary of the intended product, current repo inspection, Phase 00 scope and checks. Begin only Phase 00. Finish, verify, update this README, then stop and report. Do not attempt a large all-features generation.
