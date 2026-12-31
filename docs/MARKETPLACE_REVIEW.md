# KisanMitra marketplace review

## What the public site shows

I reviewed the public interface at [Kisan Market](https://kisanmarkets.in/). The pages show what visitors can see and what the service advertises. I did not register, submit a quote, make a payment, or verify staff response times, user counts, security certifications or private dashboards.

| Buyer or farmer task | Kisan Market | KisanMitra and changes in this update |
| --- | --- | --- |
| Find the right starting point | The homepage separates farmer, buyer and driver journeys. An app tour and spoken instructions help first-time visitors. | The market now includes a short buyer and seller guide with links to Sell, My listings and buyer demand. Voice tools and the farm dashboard remain available. A full guided tour remains open. |
| Find crops locally | Region tabs and state cards feature typical crops with links to search. | Browse by state now uses available listings and links to filtered results. A state without listings does not promise stock. The demo banner identifies sample inventory. |
| Search and sort | [Marketplace](https://kisanmarkets.in/products) has header search, category shortcuts, price sorting and wholesale minimums. | Existing multilingual search, category, crop, grade, state, price and quantity sorting now include a minimum lot filter in kg. A buyer can request 50 kg or 100 kg. No mandatory wholesale cutoff excludes small lots. Global header search and a broader catalog remain possible improvements. |
| Check the price | [Rates](https://kisanmarkets.in/mandi-rates) shows a state ticker, audio, MSP, mandi averages, a direct purchase price and trends. | Existing charts, saved markets and speech remain. A listing now shows full lot value, the latest available matching crop and district modal price, date, source and percentage difference. A district reference may cover a different grade or variety. Live listings exclude demo comparisons. No MSP or guaranteed discount is claimed. |
| Arrange a bulk purchase | [Bulk orders](https://kisanmarkets.in/bulk-orders) collects company, contact, crop, weight, destination and specifications for staff follow-up. | Buyers can filter by minimum quantity, post demand and use groups and matches. A managed procurement desk, tax invoicing, quality certification and staff follow-up are separate services. |
| Join and establish trust | [Registration](https://kisanmarkets.in/register) shows role selection, a phone field and email OTP. The site links to KYC and driver tools. | Supabase accounts support both buying and selling. New listings require an Indian mobile number and consent. Mobile ownership and identity are unverified. OTP verification is a priority before scaling. |
| Negotiate and pay | The homepage promotes escrow, wallet withdrawals, order tracking, OTP delivery and GPS-enabled drivers. | Buyers can reveal an active listing's contact, call, open a WhatsApp draft or submit an offer. No checkout, payment collection, driver dispatch, tracking or settlement was added. |
| Resolve problems | [Help](https://kisanmarkets.in/help) has FAQs, a complaint form and ticket lookup. | Listing reports exist. A ticket dashboard, staffed escalation and support SLA remain open. There is no basis to promise a response time. |
| Get farming advice | The public UI has an AI assistant, audio, a language picker and blog links. Its homepage advertises 23 languages. | KisanMitra keeps English, Hindi and Marathi, weather, crop guides, voice, Crop Doctor, schemes and farm records. The new contact and discovery flows support all three locales. |

## Where messages go

1. The server checks the authenticated seller and publishes the listing and phone in one transaction. The database uses the session user ID as owner. The public listing contains a consent flag. The private contact table holds the number.
2. A signed-in visitor requests the contact for one active listing. The database checks consent and returns the seller's profile display name and listing number. Up to 30 successful reveals per account per hour are allowed. A phone format check cannot prove the number belongs to the seller.
3. Call opens the dialer. WhatsApp creates a draft with crop, quantity, asking price and the listing link. The buyer chooses whether to send it. KisanMitra cannot confirm delivery. Neither action creates an offer.
4. Send offer stores the buyer ID, listing ID, normalized quantity and price, pickup option and optional message in Supabase. The owner opens **My listings → Offers received** under that crop to read it. Refresh to see new offers. There is no automatic SMS, push notification, read receipt or two-way chat. The buyer and listing owner can read the offer.
5. Removing a number deletes the contact. Pausing or selling stops further lookups. This cannot erase numbers already seen by a buyer. Existing listings need a number added in My listings. Demo listings cannot contact anyone.

## Release checklist

The connected Supabase project already has migration `20261231093703`. For a fresh project, apply `supabase/migrations/20261231093703_listing_contacts.sql` once after the previous migrations. The backend directory contains a mirror. Keep the private schema out of the exposed API schemas. The app needs the Supabase project URL and anon key. Without this migration new publications fail safely.

Use two staging accounts and a controlled phone. Check the login and logout transitions on desktop and mobile. Publish an onion lot, confirm its number is absent from search and page source, reveal it as the buyer, inspect the dialer and draft, submit an offer, and refresh My listings as the seller. Revoke the number and repeat. Confirm a third account cannot read the offer. Repeat in all three languages. Check a physical device for Marathi voice and WhatsApp availability.

## Repeatable checks

Run the commands below from the project root using Node 24. The session check expects a local production build without live Supabase settings and starts a temporary server on loopback port 3301. It checks the HTML for synthetic guest and signed-in requests. It does not test the real login provider. The database check uses a disposable PostgreSQL instance and synthetic auth identities.

```sh
npm ci
npm run typecheck
npm test
npm run build
node tests/integration/session.mjs
testdir=$(mktemp -d)
npm install --prefix "$testdir" @electric-sql/pglite@0.6.4
cp tests/integration/contact.mjs "$testdir/contact.mjs"
node "$testdir/contact.mjs"
```

The database check runs the core tables, offer policies and contact migration. It skips Supabase Storage, uses PostgreSQL's built-in UUID generator and simulates `auth.uid()`. A passing result does not verify a hosted instance.
