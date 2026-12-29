# KisanSetu — UI / UX Design Specification

Design a polished, original AgriTech product that is easy for Indian farmers and buyers to learn in one or two visits. It should feel modern, warm and practical, not like a government portal, admin template, or gradient-heavy AI dashboard. Do not put every feature on home. Use a simple route hierarchy, consistent interactions, readable language and real crop imagery.

## 1. Brand and visual language

- Name: KisanSetu. Brand concept: a simple bridge/leaf mark beside the wordmark; use original artwork, not government logos or copied app assets.
- Tone: friendly, plain, direct. Focus on tasks and plain labels. No marketing fluff, imaginary registration numbers, fabricated reviews, badges that mean nothing, or filler copy.
- Color tokens: forest green primary #245C39, cream canvas #F8F5EC, near-white surface #FFFFFF, soil-toned text #182922, muted text #4F6355, border #DCE3D8, warm harvest accent #E9B44C, danger #B42318, info #2B6170. Verify AA contrast for all actual colors, particularly amber (dark text, not white); do not rely on red/green alone.
- Typography: legible modern sans for Latin (system/Inter-like); Noto Sans Devanagari or well-tested fallback for Hindi/Marathi. Self-host/subset if practical. Large body ~16–18 px, clear labels and headings, line-height ~1.5. Allow Devanagari extra vertical space.
- Layout: generous spacing 4/8/12/16/24/32 px; rounded 12–16 px cards, subtle border/shadow, restrained animation. Not every text block needs its own card.
- Realistic, original/licensed photos of Indian fields, fresh crops, farmers only where relevant. Product shots should represent actual crop; demo imagery labelled demo as needed. Compress and provide meaningful alt text.
- Interaction affordance: icons + readable labels; Lucide icons for interface actions, no icon-only essential actions. Use consistent crop icons/photographs. Avoid skeleton layouts that shift content.

## 2. Information architecture

```text
Home /
  Market /market
    Listing /market/[id]
    Buyer demand /market/demand
  Sell /sell
  Learn /guide
    Crop guide /guide/[crop]
    Videos /videos
    Schemes /schemes
  Daily info /rates, /weather
  Assistant /assistant
    Crop Doctor /assistant/doctor
  My account /dashboard
    Listings /dashboard/listings
    Offers /dashboard/offers
    Requests /dashboard/requests
    Crop planner /dashboard/planner
    Expenses /dashboard/expenses
    Saved /dashboard/saved
    Settings /dashboard/settings
```

Routes are defined technically in SYSTEM_ARCHITECTURE.md; navigation should group them for human understanding, not expose the entire tree.

### Desktop shell
- Sticky top bar within content width ~1200–1320 px: logo/home, Market, Rates, Learn (dropdown), Assistant, language switcher, account and a prominent Sell crop CTA. Weather accessible under Daily info or from home, not another overwhelming nav item.
- Dropdown/menus must use working links, keyboard interactions, focus management and close on selection/Escape.
- Logged-in dashboard may have a simple scoped sidebar for personal features, not a global admin sidebar on public pages.
- Header remains usable while individual routes load. Keep active route clearly indicated; language switch at all screen sizes.

### Mobile shell
- Compact top bar: logo, language, account; optional simple search action.
- Sticky bottom navigation (five main destinations): Home, Market, Sell, Learn, Assistant. Add accessible text labels and safe-area padding, never obscure buttons/inputs.
- Weather, Rates, Videos, Schemes available from a contextual Learn/Daily info page or home shortcuts; account menu opens dashboard. Avoid squeezing 10 tabs into the bottom bar.
- Sell has a primary standout action without a bouncing gimmick. On forms, make primary action sticky when useful, while still respecting keyboard and mobile bottom bar. No horizontal scrolling on core pages.
- During early phases, only show implemented navigation destinations. Do not ship buttons that lead to placeholder 404s. Add destinations incrementally as their modules pass gates.

### Example localization (review wording with native speakers before launch)
| English | हिंदी | मराठी |
|---|---|---|
| Home | होम | मुख्यपृष्ठ |
| Market | बाज़ार | बाजार |
| Sell crop | फसल बेचें | पीक विका |
| Browse crops | फसलें देखें | पिके पाहा |
| Mandi rates | मंडी भाव | बाजारभाव |
| Farming guide | खेती मार्गदर्शिका | शेती मार्गदर्शक |
| Ask assistant | सवाल पूछें | प्रश्न विचारा |
| Check crop photo | फसल की फोटो जाँचें | पिकाचा फोटो तपासा |
| My listings | मेरी फसलें | माझी पिके |
| Watch video | वीडियो देखें | व्हिडिओ पाहा |
| Make an offer | कीमत का प्रस्ताव दें | भावाचा प्रस्ताव द्या |
| Next | आगे | पुढे |
| Back | पीछे | मागे |
| Retry | फिर कोशिश करें | पुन्हा प्रयत्न करा |
| Not available | उपलब्ध नहीं | उपलब्ध नाही |

## 3. Page designs

### Home — important first-look screen
Desktop: an airy two-column hero. Left: concise headline (e.g. Sell directly. Farm smarter.), one supporting sentence, Sell crop and Browse crops buttons, compact search field with optional mic. Right: one realistic crop/farmer photo with restrained branding. Mobile: stacked headline, main CTA, then compact photo or image area.
Below:
1. Local weather compact advisory (one current/forecast summary, location picker and View weather), with small independent skeleton/error state.
2. Four useful entry points (market rates, crop guide, crop doctor, learning videos), limited to implemented features.
3. Up to 3–4 featured *actual* listings or explicitly labelled demo samples; View market link.
4. Optional single featured guide or video card (not an iframe) only if content approved. No giant statistics if not backed by data.
Footer: about, privacy, help, official source credits where needed.
Critical: do not fetch full marketplace, 30-day chart, video iframes, map and AI on page load. Home remains readable when external integrations fail. No dozens of widgets, no login wall before browsing.

### Market
- Heading + prominent Sell crop CTA on desktop, search with mic, compact filter row (desktop) or filter bottom sheet (mobile). Search text, crop, district/state, price, category, sort, clear all. Show active filter chips only when useful.
- Responsive listing grid 1–2 columns mobile as space permits, 3 medium, 3–4 wide desktop. Cards share consistent image crop, title, variety/grade, amount/price/unit, district/date and status.
- Price is visually clear e.g. ₹28/kg, 250 kg available; reference tag only if source data is comparable with dates. Never inaccessible color-only badges.
- Clicking card navigates to canonical /market/[id]; use ordinary link so it works in new tab/deep link/Back. If a modal is added later, synchronize with URL and provide full detail page with close/back behavior.
- Detail: image gallery, price/quantity, quality, location, availability, description, offer form/CTA, optional consented call/WhatsApp, report action, source of comparison. No private location pin.
- Empty state: "No crops match these filters" with Clear filters. Pagination or Load more with preserved URL/back scroll when feasible. Don't render sample listing as real.
- Buyer demand is separate tab/link to /market/demand; clearly identify whether browsing produce or requirements.

### Sell crop
- Three steps with progress 1/3, 2/3, 3/3; prominent heading, required fields marked, descriptions simple.
- Mobile form is single column. Large controls with units beside numeric fields rather than hidden in placeholder.
- Visual review with total quantity/price, signed consent option and photo thumbnail; don't require exact home address.
- Back retains entered values; Next validates current step. Prevent leaving unsaved important edits accidentally. Show inline localized errors under fields. Publish button disabled only during submit or when required conditions fail; show clear reason and retry on failure.
- After success show listing summary, View listing and My listings. Never navigate away before DB confirms save.

### Rates
- Select crop, district, market, variety, 7/30 day range. Mobile table can turn into cards or accessible horizontal scroll with essential columns pinned/labeled; no page overflow.
- Clear reference unit, source/date/market, min/modal/max. Daily change includes sign and text. Plot actual observations, mark missing data with gaps.
- Lazy-load chart on rates page. Keep data table as accessible alternative. Empty/no data displays official link, retry, and date status. Demo/stale labels prominent.

### Weather
- Location control with manually searchable district/city and opt-in location button.
- Temperature, rain chance, humidity, wind, last updated, today/tomorrow and compact daily list. Avoid overly detailed meteorological jargon.
- Practical one-line suggestion based on actual returned values, not invented analysis. Denied location or failure must leave manual input usable.

### Learn / Guide
- Crop selection cards with photos and localized names (onion, wheat, soybean, tomato, cotton, rice). Search simple crop names.
- Crop guide page: title + region/season context, sequential steps/accordion with milestone labels (prepare soil, sow, care, harvest), source and reviewed date. Avoid endless text walls; show summaries plus expandable detail.
- Farmer-specific checklist appears once farmer chooses region/planting date; progress text + clear checkboxes. Include link to related reviewed videos and Ask assistant.
- A farmer should learn what to do without opening AI. Keep Videos and Schemes separate pages, linked in learning navigation.

### Video hub
- Crop/topic/language chips, editorially reviewed cards, thumbnail, channel, title, language and one concise reason to watch.
- Click opens responsive player inline or accessible modal with 16:9 layout where practical. Mount only one player on demand. On tiny/blocked/unavailable embed show obvious Watch on YouTube button (new tab). Always provide external link; no forced sign-in.
- Recommended video cards in assistant/guide reuse same component and verified catalog IDs. If no trusted match, show "Search YouTube" clearly distinguished from recommendation.
- Do not display YouTube API/iframe in a tiny decorative card or load all players simultaneously.

### Assistant and Crop Doctor
- /assistant: one-purpose chat workspace; conversational starter buttons (Ask about crop care, Check crop photo, Find a guide), text field with mic and Submit, clear language label. Not a full ChatGPT interface clone.
- /assistant/doctor: choose crop (optional), take/select photo, preview/remove, add symptoms, region and submit. Show photo consent and preview before upload. Use camera capture only after interaction.
- Results in 4 digestible sections: Observations, Possible causes (uncertain), Safe next steps, Sources/related guides/videos. Ask follow-up question if evidence insufficient.
- Play response/stop button visible only when supported. Transcript editable before asking. No autoplay, no fake listening indicator. Mic permission error points to typing. AI disabled/no API key shows genuine unavailable state and Browse guide action.
- Model never blocks navigation; show cancellable progress and bounded timeout. Don't present speculative output as confirmed disease or treatment.
- Do not put AI chatbot floating over all pages by default; link/contextual CTA instead.

### Personal dashboard
- Simple "My farm" or "My activity" screen limited to important tasks: managing listings/offers, planner, saved content, expenses.
- Tabs/subroutes group tasks. Listing status with Edit/Pause/Mark sold; offer state and response. Buyer sees own requests/offers.
- Farm planner checklist sorted upcoming; clear reminder limitations. Expense screen shows income, expense and difference with appropriate dates; data is private.
- Profile settings language, consented contact preferences, sign out. Do not show unnecessary personal information.

### Schemes / Admin
- Schemes cards with plain explanation, eligibility summary, last reviewed date, official website action. No promise or government impersonation. Don't collect Aadhaar/bank info.
- Admin route visibly separate, protected server-side. Manage draft/published content, reports, video checks, import status. No public administrator links.

## 4. Interaction, routing and states

- Use next/link for internal destinations. Do not use href="#" or fake buttons. Each CTA has purpose, intended destination/action and error behavior. Links to external services open a deliberate new tab with safe rel; internal links stay in app.
- Shared layout stays stable across transitions. Provide route-level loading feedback within content, not full-page blocking spinners. Fast interaction feedback on press, no unwanted animation or motion. Respect prefers-reduced-motion.
- Preserve filter/query state in URL and selected language across routes, refresh and Back/Forward. Use deep-linkable detail routes. Controlled dialogs close with Escape, click close, and restore focus. Avoid misuse of window.location and incorrect history manipulation.
- Use clear disabled states, loading status and retry. Distinguish draft, submitted, published, sold, pending offer, no data, offline and unconfigured provider. No fake success toasts.
- On long list filter/search, debounce and cancel previous queries; maintain visible content while new results arrive. Never make unrelated page content wait for AI/weather.
- Keep touch targets 44–48 px, focus ring, input label, aria-live for dynamic updates, keyboard-operated forms, skip link, and sufficient contrast. For modals focus trap and body lock. Test at 320, 360, 390, 768, 1024, 1440 px and with long translated text. Don't use fixed-width labels that truncate Devanagari.

## 5. Design review acceptance checklist
- [ ] Original coherent design, not generic dashboard/gradient-heavy AI UI.
- [ ] Home only contains focused summaries and clear primary actions; no eager AI/YouTube/chart load.
- [ ] Desktop and mobile shell stable; user can find each implemented module in 1–2 meaningful actions.
- [ ] All current-route links, Back, Forward, close buttons, refresh and deep links work.
- [ ] Marathi/Hindi/English nav, labels, messages and keyboard focus correctly rendered; no missing dictionary keys.
- [ ] Mobile bottom nav and keyboard never hide critical action; no unexpected horizontal overflow.
- [ ] Empty/error/offline/no-permission/integration unavailable cases readable and actionable.
- [ ] Each card has actual purpose, no filler counters, actual/demo data clearly distinguished.
- [ ] Images optimized and appropriate; video iframe appears only after click.
- [ ] Reusable UI components tested with real long labels and screen reader names.
- [ ] Review screenshots on actual page at mobile/desktop; fix overlap, clipping and contrast before phase pass.


---

## Redesign Update (2026-12-30) — Homepage, Navigation & Universal Voice Architecture

### Visual System
- **Typography:** `Plus Jakarta Sans` (Latin) paired with `Noto Sans Devanagari` (Hindi/Marathi) via `next/font/google`.
- **Tokens:** Primary Forest Green `#1F4F32` (dark `#163A24`), Warm White `#FAF9F5`, Surface `#FFFFFF`, Harvest Yellow `#F2B705`, Ink `#14241C`.
- **Photography:** Realistic Indian farm hero (`public/images/hero-farmer.jpg`, farmer right-aligned with dark left-to-right gradient scrim for contrast) and real crop photos (`crop-onion.jpg`, `crop-wheat.jpg`, `crop-tomato.jpg`). No cartoon illustrations or development phase badges on user-facing pages.

### Navigation Structure
- **Desktop Sticky Header:** KisanMitra logo + leaf icon | `Market` | `Mandi Rates` | `Learn` dropdown (`Crop Guides`, `Video Hub`, `Government Schemes`) | `AI Assistant` | Single Universal Voice Assistant mic button | Language selector (`EN` / `हिन्दी` / `मराठी`) | Profile icon (`/account`).
- **Mobile Bottom Navigation (5 items):** `Home` | `Market` | `Sell` | `Learn` | `Assistant`.

### Homepage Layout
1. **Hero:** `"Your harvest. Your price."` / `"Sell directly to buyers near you."` with Harvest Yellow primary CTA (`Sell Crop`) and White secondary CTA (`Browse Crops`).
2. **Compact Utility Strip:** `Weather` (`/weather`), `Mandi Rates` (`/rates`), `Crop Doctor` (`/assistant/doctor`), `Crop Guides` (`/guide`) with Lucide icons and subtle dividers.
3. **Fresh from the Farm:** Responsive 4-column real marketplace preview (`getPublicListings({ pageSize: 4 })`) with crop photos, price/unit, district/state, and `View Market` link. Shows honest empty state if no active listings exist (zero fabricated listings/prices).

### Universal Voice Assistant UI Rule
- **Removed** all individual microphone buttons from search bars, listing forms, cards, and subpages.
- **Only two microphone contexts exist:**
  1. **Universal Website Voice Assistant** (single shared button in header opening the shared modal/drawer with editable transcript, live listening/processing/error states, stop/cancel controls, and manual text fallback).
  2. **Chatbot-specific Microphone** (inside `/assistant` only; automatically hides the global header microphone while active so two sessions never run simultaneously).


---

## Final Approved Design Reference (2026-12-30)

Reference image saved at: `docs/design-reference.jpg`.

- **Color Palette:** Primary Forest Green `#14532D`, Dark Heading Green `#10351F`, Primary Button Green `#166534`, Warm Cream Background `#FCF8EF`, Light Cream Cards `#F7F1E4`, Weather Background `#EEF1E3`, Harvest Amber `#F5B637`, Primary Text `#18251D`, Secondary Text `#52594F`, Subtle Border `#E8E3D8`, White `#FFFFFF`.
- **Typography:** `Lora` + `Noto Serif Devanagari` for headings; `Inter` + `Noto Sans Devanagari` for body, navigation, and controls.
- **Desktop Header:** Leaf logo + serif `KisanMitra` | `Market`, `Mandi Rates`, `Learn` dropdown, `Assistant` | Universal mic, Language selector, Harvest Amber `Sell crop` button, Account menu.
- **Mobile Navigation:** Compact top header (logo, mic, language, hamburger menu) + fixed bottom bar (`Home`, `Market`, prominent circular green `Sell` button in center, `Learn`, `Assistant`).
- **Homepage:** Seamless continuous hero (`Farm smarter. Sell directly.`, cream fade into right-aligned Indian farmer holding vegetable basket), compact `#EEF1E3` live Weather Advisory strip, 3 `#F7F1E4` Quick Action cards (`Mandi rates`, `Crop Doctor`, `Crop guide`), and `Fresh crops from farmers` (3-col desktop grid, compact horizontal mobile cards).
