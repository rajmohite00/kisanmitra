# KisanSetu — Product Requirements

**Product:** A multilingual, mobile-first farmer-to-buyer marketplace and practical farming companion for India.
**Audience:** Farmers, produce buyers, agricultural learners and content administrators.
**Initial release:** Free-tier, non-commercial portfolio MVP; design for future scale but do not build production commerce or promise unlimited free hosting.
**Languages:** Marathi (mr-IN), Hindi (hi-IN), English (en-IN).

Read this file alongside README.md, SYSTEM_ARCHITECTURE.md and UI_UX_DESIGN.md. README.md is the execution authority: implement only the currently approved phase. No feature is considered finished without the acceptance tests.

## 1. Outcomes and boundaries

- Farmers can publish real harvest listings and buyers on other accounts/devices can discover them.
- Buyers can make an offer or post a produce requirement. Farmers can manage the listing and respond.
- Farmers can compare **reference** mandi prices, check weather, learn crop-specific practices and ask a multilingual assistant using text, voice or an image.
- Learning content must be simple, sourced, region-aware where possible, and understandable without advanced digital literacy.
- The product is not a marketplace for chemicals, loans, insurance sales, pesticides or other regulated goods; no in-app payments, delivery guarantees, investment/speculation features or financial transactions in the MVP.
- No agricultural diagnosis or guaranteed yield, price or weather prediction. Crop Doctor is decision support, not a substitute for an agricultural expert. Never recommend hazardous chemical mixing, specific pesticide applications, or unsupported dosages.
- Do not attempt to imitate a government portal. Create original branding and UI. Do not claim government endorsement.

## 2. Users and access

| User | What they can do |
|---|---|
| Guest | Browse published marketplace, rates, weather, guides, videos, schemes; choose language; see demo or real-data labels |
| Farmer | All guest features plus create, edit, pause, mark sold and archive own listings; respond to offers/demand; manage own crop plans and farm records |
| Buyer | Browse, filter, save listings, submit offers, create buyer demand posts, manage own offers/replies |
| Administrator/Editor | Moderate reports, manage approved crop guides, translations, curated videos, schemes, and documented mandi imports; cannot read unnecessary private data |

Farmer and buyer capabilities can coexist under one account. Avoid self-assigned admin roles. Make profile completion optional except for information actually needed to publish. Store district/state on public listings, never exact home/farm coordinates by default. Phone/WhatsApp actions require explicit seller consent; do not expose private phone numbers in general listing payloads. Prefer in-app offers for contact; do not publish unverified contact details or invent verification badges.

## 3. Route-level features and acceptance criteria

### P01 — Landing and navigation
- Public home: succinct value proposition, two CTAs (Sell crop, Browse crops), one voice/text search, an independently loaded weather summary, and a small set of useful shortcuts.
- Show only one featured market summary, guide or video preview, not full embedded modules.
- Contextual search takes users to matching marketplace or guide results. Voice input must be reviewable/editable before submission.
- Language switch affects navigation, content labels, messages and forms immediately; persists across reload and route changes. Guest language can be stored locally; authenticated preference can be saved on profile.
- Verify mobile and desktop navigation, browser Back/Forward, direct deep links and keyboard access.

### P02 — Marketplace: /market and /market/[id]
- Cards: crop name (localized), optional variety, actual crop photo, grade, quantity + unit, asking price and unit, district/state, availability/harvest date, farmer display name and status.
- Supported core crops: onion, soybean, wheat, tomato, cotton, sugarcane, rice. Categories: grains, pulses, vegetables, fruits, oilseeds, fibre crops, other produce. A farmer can add a new crop name with validation and moderation.
- Search supports localized names, synonyms, basic spelling variants; filters include crop/category, state, district, price range, grade, available quantity, sort (newest, price, quantity). Provide clear filters and pagination.
- Normalize price conversion: 1 quintal = 100 kg; store quantities in kg and price per kg internally using decimal precision. Display chosen unit consistently. Do not compare unlike varieties, units, dates or markets without caveats.
- Details: photos, quantity available, grade, harvest date, location, description, listing status, reference rate comparison when applicable, Offer button, explicitly consented contact option.
- Only ACTIVE listings are public. Draft/paused/sold/archived items have clear labels and do not accept new offers. Seller owns listing updates. Never let a second account update another seller's listing.
- Make an offer: positive quantity and per-unit price, optional pickup preference/message, buyer confirms; show pending/accepted/declined/cancelled statuses and timestamp. Acceptance records intent, not payment or ownership transfer.
- Provide report listing action and admin moderation. Prevent spam and duplicate submissions. For unavailable or deleted detail URLs, show useful recovery to marketplace.
- Acceptance: farmer A publishes; buyer B independently sees listing; filtering/deep-linking works; buyer B makes offer; farmer A accepts; both see accurate state after refresh. Contact actions are absent when consent is off.

### P03 — Sell harvest: /sell and /dashboard/listings
Three short steps, no advanced jargon:
1. Crop details — crop/category, variety, positive quantity, unit, quality grade, harvest date and brief condition.
2. Set asking price — positive decimal amount/unit, total preview, reference mandi value + source/date if comparable; farmer can accept or set own price. Voice input may populate proposed text/number only after confirmation.
3. Seller and location — display name, district/state, optional village and consented contact; one or more crop photos with preview, image-size validation and optional description. Review before publish.
- Autosave non-sensitive incomplete drafts locally; do not publish without confirming. On network errors preserve inputs, show retry. An authenticated publish must persist to the shared database, not only localStorage.
- Dashboard lets owners edit, pause, reactivate, mark sold, archive; only allow legitimate status transitions.
- Acceptance: validate each step, support step back without losing input, prevent duplicate publish, show successful listing with direct link; separate browser displays it.

### P04 — Buyer demand board: /market/demand, /dashboard/requests
- Buyer posts required crop, quantity/unit, target price (optional), delivery/pickup district, due date and notes.
- Farmer can send response with relevant listing or text. Buyer can close request. Include expiry and owner-only edits.
- Keep this separate from the seller listing grid (tab/secondary navigation). No automatically accepted contract.
- Acceptance: new demand is shared between accounts; ownership rules, expiry and replies work.

### P05 — Mandi reference: /rates
- Filter commodity, state/district, market, variety; show market, min, max, modal rate, unit, source date and last retrieved time.
- Support 7-day and 30-day line trends using actual dated observations; gaps remain gaps. Daily change only if comparable observations exist.
- Price comparison: farmer asking rate vs comparable mandi modal rate in same unit; below/near/above with date, market and explicit reference-only wording. 'No comparable data' otherwise.
- Use AGMARKNET-derived government data. Start with a documented fixture/CSV labelled DEMO; then plug real feed/import once user obtains access. Never present fabricated prices as current.
- If unavailable: last known source date, stale badge, manual refresh, official source link, demo mode clearly distinguished.
- Acceptance: unit conversion, empty market, missing day, zero/invalid price, stale data and chart switching tested.

### P06 — Weather: /weather and home summary
- Location from district/city picker or optional browser geolocation after user action; manual choice always works. Do not expose precise location publicly.
- Forecast via Open-Meteo during eligible demo use: temperature, humidity, precipitation probability, wind, today/tomorrow and 7-day forecast, measured/forecast timestamps and attribution.
- Rule-based one-line practical suggestions based on forecast, e.g. plan field inspection before rain, protect harvested produce from wet conditions; never prescribe chemical spraying from weather alone.
- Cache with retrieval time; independent widget errors never prevent home from loading. Forecast unavailable state must not look like zero rain or zero temperature.
- Acceptance: success, location denied, slow response, timeout, malformed response and cached/stale data.

### P07 — Farming guide: /guide and /guide/[crop]
- Publish well-reviewed guides for six initially supported crops (onion, wheat, soybean, tomato, cotton, rice), expanding with reviewed content.
- Each guide: region/season context, sowing and harvest window, soil/water considerations, care schedule, common pest/disease signs, preventive best practices, source links, last-reviewed date, and stage/weekly checklist.
- Use short sequential steps, visual aids that are licensed/original, simple terms in three languages. Treat dates as typical ranges, not universal prescriptions.
- Farmer chooses crop + planting date + region; checklist suggestions reference guide stages. Keep only verified content; suggest agriculture extension or Krishi Vigyan Kendra support when uncertain.
- Acceptance: choice switches guide; checklists persist per user; missing translation/source is flagged before publication.

### P08 — Videos: /videos
- Curated YouTube catalog, topic filters (modern techniques, organic farming, drip irrigation, crop protection, government schemes), crop tags, language and source channel.
- Each card: thumbnail, genuine title, channel, language, short context, watch action. Never fabricate video IDs or durations.
- Start with reviewed video IDs and direct YouTube links, no YouTube Data API key required for embedding a known ID. Use click-to-load official embed only when requested; ensure a Watch on YouTube link remains available. If video is private, removed, embed blocked, network fails or screen is unsuitable, open verified watch URL in a new tab.
- Relevance ranking: selected crop + topic + language + editorial quality; show alternate-language results only as such. Assistant may recommend IDs from the catalog, not invent video titles or URLs. If no match, offer a clearly labelled YouTube search link, not a fake curated result.
- Optional later: server-side YouTube Data API discovery with key/quota, cached results and editorial approval; never auto-import unchecked videos or scrape/download/rehost YouTube media.
- Acceptance: actual IDs checked, cards filter, player loads only on click, fallback link works, deleted video can be unlisted.

### P09 — Schemes: /schemes
- PM-KISAN, PMFBY and Soil Health Card as educational summaries from official sources, with eligibility factors (not automatic determinations), dates/last checked date and official portal link.
- Don't collect Aadhaar, bank account, OTP, identity scans or application fees. Don't promise eligibility, insurance coverage or approval.
- Admin can update/suspend outdated summaries. Use simple text with local-language translations. Links must be reviewed.
- Acceptance: source and freshness visible, link and language filters work.

### P10 — AI crop assistant: /assistant and /assistant/doctor
- One conversational area; tabs or clear actions for Ask a farming question and Check crop photo.
- Text in Marathi, Hindi or English; understand common crop names and spelling variants. Ask clarifying question when crop, region, stage or symptoms are unknown.
- Crop Doctor: accept jpg/png/webp photos via camera/upload, preview, optional symptom text and region, submit only with permission. The assistant can describe visible features, plausible causes, confidence/uncertainty and safe follow-up observations; include source references where available and advise expert review when necessary. Do not claim a confirmed diagnosis or provide chemical instructions.
- Return structured sections: what is visible, possibilities, follow-up questions, safe next steps, guide references and verified related videos.
- Integrate the owner's supplied chatbot/model behind an adapter, assuming no capabilities until verified. Use a verified agriculture knowledge base (retrieval) before considering fine-tuning. Text-only model must not receive images or claim vision. Separate vision-compatible provider or user-approved local model if needed. A provider failure must yield a truthful unavailable message and guide links.
- Voice assistant: speech-to-text, editable recognized transcript, submit on user confirmation; text-to-speech with stop/replay and selected locale where supported. No always-on mic, no voice data logging by default, no auto-play. If unsupported/denied, all tasks remain possible by typing.
- Acceptance: English/Hindi/Marathi fixture tests, photo size/type mismatch, unclear image, model unavailable, no key, timeout, prompt injection in user text/document, unsupported browser, microphone denial and speech stop. Test that output contains no invented rate/video/source, diagnosis guarantee, dangerous chemical directions, or out-of-scope unsafe information.

### P11 — Personal farm tools /dashboard
- Saved listings; own listing and offer management; buyer demand status.
- Crop planner /dashboard/planner: add crop, region, planting date; derive reviewed stage checklist; edit/complete tasks. Use reminders inside app; optional browser notification only after explicit permission (no promised background push without backend).
- Expense tracker /dashboard/expenses: date/category/amount INR, simple income vs expense summary, export CSV. Clearly describe calculations; no bank connections or financial commitments.
- Saved guides/offline: later PWA with offline read-only approved guides, app shell and explicitly selected saved content. Never cache private photos/chat/secure API responses by default. Show offline banner; not all dynamic features work offline.
- Acceptance: account isolation, calculation boundaries, persistence, edit/delete, CSV, empty states, offline limitations.

### P12 — Trust, reporting, admin, accessibility
- Accurate trust labels: e.g. 'Email confirmed' only if confirmed; optional admin review status separately. Do not claim identity verification unless performed.
- Moderation for listings, requests, photos, reports, videos, guides; audit changes and prevent admin self-granting permissions.
- Privacy: do not ask for exact farm address, ID or financial info; optional public contact consent revocable.
- Accessibility: text with icons, keyboard, screen reader labels, focus and language tags, 44–48 px minimum touch targets, readable contrast; no essential interaction available only through voice or color.
- Seed realistic fictional India examples explicitly labelled demo: Nashik/Pune/Nagpur/Indore/Karnal, onions/soybean/wheat/tomato/cotton/sugarcane. Never use real personal phone numbers or fabricated real endorsements.

## 4. Scope priorities
- **MVP:** P01 through P10, essential auth and dashboard, reporting, truthful data status. Implement according to README checkpoints.
- **Final enhancements after stable core:** Full P11 farm tools, PWA/offline, notifications, admin content tools and rating system. Ratings only after a legitimate completed interaction and reversible moderation; do not fake them.
- **Not now:** payments, logistics booking, real-time chat at scale, government application submission, autonomous AI treatment, full model training, unlimited free commercial hosting, large microservice architecture.
- Any new feature must have a specific user problem, route, data ownership, fallback, tests and approved phase. Never add unrelated dashboard widgets.


---

## Product Update (2026-12-30) — Intelligent Universal AI Voice Assistant

- Voice interactions are **NOT** restricted to a fixed list of hardcoded keywords.
- Users may speak naturally in **Hindi, Marathi, English, or mixed languages** (including regional agricultural terms, incomplete sentences, and spelling variations).
- Progressive roadmap for natural-language intelligence:
  - **Phase 10:** NLU, multi-turn conversation context, and structured validated function calling.
  - **Phase 11:** Image understanding and crop assistance.
  - **Phase 12:** Speech recognition and natural spoken responses.
  - **Phase 12A:** Intelligent universal website navigation and natural language queries across all implemented modules.
  - **Phase 12B:** Context-aware form filling, corrections, multi-step conversations, and explicitly confirmed actions.
- **Safety rule:** Sensitive actions (publishing listings, accepting offers, deleting records, modifying important data) always require explicit user confirmation before execution.
