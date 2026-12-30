# Farmer dashboard review

## Product references

We reviewed public web pages and publisher screenshots on Google Play. These sources describe features and show interface choices. They do not measure field usability, model accuracy or task completion.

| Service | What we observed | KisanMitra response |
| --- | --- | --- |
| [Plantix library](https://plantix.net/en/library/plant-diseases/) and [app](https://play.google.com/store/apps/details?id=com.peat.GartenBank) | Crop names in the disease library and photos of affected leaves | Open Crop Doctor with the active crop selected. Keep the manual symptom option. |
| [AgroStar](https://play.google.com/store/apps/details?id=com.ulink.agrostar) | Visual entry points for advisory and photo questions | Place the voice and camera actions together. Keep the transcript editable. |
| [Gramophone](https://play.google.com/store/apps/details?id=agstack.gramophone) | Add a crop for personal advice | Persist an active crop and checklist by crop and stage across all three languages. |
| [DeHaat](https://www.agrevolution.in/solution-for-farmers) and [app](https://play.google.com/store/apps/details?id=app.intspvt.com.farmer) | Local weather and prices, reminders and regional language support | Select a district on Home and plan one dated activity per crop. Dates display on the page without push notifications. |
| [BigHaat](https://www.bighaat.com/collections/tomato) and [app](https://play.google.com/store/apps/details?id=com.BigHaat) | Crop-specific pages and visual navigation | Six photo choices with related guides, rates, health checks and buyer requests. |
| [KhetiGuru](https://play.google.com/store/apps/details?id=com.khetiguru) | Hindi captions with distinct visual subjects | Give each service a dedicated pictogram paired with a short name. |
| [eNAM](https://enam.gov.in/dashboard/agmarknet) | Market, variety, commodity and price date have separate identities | Save up to four precise series and open their individual charts. A missing series is explicitly marked unavailable. |
| [KisanMandi](https://www.kisanmandi.com/index.php/kisanmandi-products/category/view/90-latest-purchase-requirement) | Buyer requests are separate from produce for sale | Add crop and district filters to demand. Hide real requests that have passed their due date. |

## Operational boundaries

- A district match affects ordering only. Every rate retains its market, variety and observation date. A change compares against the previous available observation in the same 30-day window. The upstream feed is limited to 120 observations. Demo series never match production series.
- Browser storage holds only the chosen crop, manual district slug, stage checks, planned dates and favorite market identifiers for these features. Anyone sharing the browser profile can see them. Clearing browser data clears them. They do not sync between devices.
- Reminders are manually set dates. They do not prescribe agronomic schedules. Tasks use the existing guide catalog. Only a deliberate tap on the voice action starts microphone capture on supporting browsers. The user reviews the transcript before navigation or asking the assistant.
- The home shell and weather render independently of the listings and rates requests. Production credentials are required to validate real offers, live mandi coverage, AI and vision. Test Hindi and Marathi recognition with real speakers and check loading times on budget phones before launch.

## Assets

The original landscape and six service illustrations were generated for this interface and encoded as local WebP assets. Crop photographs are illustrative. [USDA cotton photograph, public domain](https://commons.wikimedia.org/wiki/File:CottonPlant.JPG). Other photo credits are in [the prior review](FARMER_EXPERIENCE.md). No competitor graphics are used in the product.
