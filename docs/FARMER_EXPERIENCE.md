# KisanMitra usability review

## Farmer journeys

| Finding | Change | How to check |
|---|---|---|
| The home page waited for a hardcoded Nashik forecast. The weather route fetched Mumbai while the picker showed Nashik. | Weather starts with a district choice. Only the chosen district slug is remembered in this browser. GPS is optional and is used for the current visit. | Pick Pune, revisit Home, then change the district. Verify the heading, temperature and rain probability belong to the selection. Deny GPS and check manual selection. |
| A partial daily forecast could appear as 0% chance of rain. | Reject incomplete daily observations, allow retry, and ignore responses superseded by another selection. | Simulate a missing rain probability. Check that the unavailable state appears. |
| The trend could combine different varieties and markets. Seven days included eight calendar dates, and the 30-day option had no cutoff. | Group by crop, state, district, market, variety and demo status. Count calendar days back from the newest observation in that group. Show the reference rate per kg alongside the quintal rate. | Compare a crop across different markets in the feed. If there is a single observation, no trend line is drawn. |
| A short follow-up lost its crop, and a guide always started with its first stage. | The current chat sends at most three earlier questions to the assistant. The guide lookup recognizes irrigation, harvest, sowing and flowering. An explicit new crop overrides earlier questions. | Ask about onions and then ask “पानी कब दूँ?” Start a new chat and check that the crop is forgotten. |
| A spoken request could open the wrong view and drop the crop name. | Users can review and edit a transcript, open a suggested page or send the question to chat. Voice handoff uses memory. A supported crop goes directly to its rate selector. | Try “टमाटर का भाव”, “कांद्याचा भाव काय?” and “कल बारिश होगी?” Check missing crop data separately. |
| Login interrupted selling. | Guests can browse. The sign-in and signup links from Sell preserve a fixed return destination. | With an authenticated test account, sign in from Sell and check the saved draft. Normal logins still open Account. |

The app offers spoken instructions and rate readout where browser speech synthesis is available. Speech recognition and pronunciation vary by browser and installed language packs. Navigation uses multilingual phrase matching. Open-ended questions use the assistant, with guide lookup when the model is unavailable.

## Product references

- [eNAM Agmarknet dashboard](https://enam.gov.in/dashboard/agmarknet) shows market, commodity variety, arrival and price fields. KisanMitra now keeps each market and variety separate in its chart. The available choices depend on the provider response.
- [Plantix](https://plantix.net/en/) highlights the path from visible symptoms to specific crop help. The home page links directly to Crop Doctor. The checklist remains available without a vision model.

## Photography

The following representative photos illustrate crop types. They do not establish the identity, quality or availability of any seller's produce. Locally encoded WebP files avoid third-party image requests.

| File | Source |
|---|---|
| harvest.webp | [Unsplash, sunset field](https://images.unsplash.com/photo-1500382017468-9049fed747ef) |
| onion.webp | [Unsplash, onions](https://images.unsplash.com/photo-1508747703725-719777637510) |
| tomato.webp | [Unsplash, tomatoes](https://images.unsplash.com/photo-1592924357228-91a4daadcfea) |
| potato.webp | [Unsplash, potatoes](https://images.unsplash.com/photo-1518977676601-b53f82aba655) |
| wheat.webp | [Unsplash, wheat](https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b) |
| rice.webp | [Unsplash, rice](https://images.unsplash.com/photo-1586201375761-83865001e31c) |
| soybean.webp | [USDA, soybean pods via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Soybean.USDA.jpg) |

[Unsplash license](https://unsplash.com/license)

## Remaining work before a live rollout

1. Exercise login, confirmation, draft recovery, owner-only edits and a second buyer account in a configured staging project. Verify that photos uploaded by sellers actually reach buyers. The current listing cards use representative images.
2. Validate local speech recognition and audio on low-cost Android devices with Hindi and Marathi speakers. Observe whether someone can reach a crop price without reading instructions.
3. Verify the live weather, mandi and AI providers. The current mandi feed requests at most 120 records. Missing crops and sparse market history remain possible. Expand coverage and add a data freshness warning before offering price notifications.
4. Test slow networks and measure page performance on actual devices. Consider a read-only offline collection of selected farming guides. Keep personal records and conversations out of public caches.
