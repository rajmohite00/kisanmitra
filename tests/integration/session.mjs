// Run after a local build without production settings. All fixtures are synthetic.
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
const id = "12345678-1234-1234-1234-123456789abc";
const user = {
  id,
  email: "sample@example.invalid",
  aud: "authenticated",
  role: "authenticated",
  app_metadata: {},
  user_metadata: {},
};
const listing = {
  id,
  contact_consent: true,
  custom_crop_name: null,
  quantity_kg: 1200,
  display_unit: "kg",
  price_per_kg: 28,
  grade: "a",
  state: "Maharashtra",
  district: "Nashik",
  status: "active",
  published_at: new Date().toISOString(),
  crops: {
    slug: "onion",
    category: "vegetables",
    name_en: "Onion",
    name_hi: "प्याज़",
    name_mr: "कांदा",
  },
  profiles: null,
};
const offer = {
  id: crypto.randomUUID(),
  listing_id: id,
  quantity_kg: 400,
  offered_price_per_kg: 27,
  message: "Test offer for Nashik",
  pickup_option: "farm_gate",
  created_at: new Date().toISOString(),
};
let inboxRequested = false;
const service = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  const { pathname, searchParams } = new URL(req.url, "http://127.0.0.1");
  const signed = req.headers.authorization === "Bearer localtest";
  if (pathname === "/auth/v1/user" && signed)
    return res.end(JSON.stringify(user));
  if (pathname === "/rest/v1/listings")
    return res.end(JSON.stringify([listing]));
  if (
    pathname === "/rest/v1/offers" &&
    signed &&
    searchParams.get("listings.owner_id") === "eq." + id
  ) {
    inboxRequested = true;
    return res.end(JSON.stringify([offer]));
  }
  if (pathname === "/rest/v1/rpc/reveal_listing_contact")
    return res.end(
      JSON.stringify({ name: "Test Seller", phone: "9876543210" }),
    );
  res.end("[]");
});
service.listen(0, "127.0.0.1");
await once(service, "listening");
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3301"],
  {
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:" + service.address().port,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-test",
      MANDI_API_KEY: "",
    },
    stdio: ["ignore", "pipe", "inherit"],
  },
);
try {
  let ready = false;
  app.stdout.on("data", (chunk) => {
    if (chunk.toString().includes("Ready in")) ready = true;
  });
  for (let i = 0; i < 300 && !ready && app.exitCode === null; i++)
    await delay(200);
  assert.ok(ready, "Local Next server could not start");
  const cookie =
    "sb-127-auth-token=base64-" +
    Buffer.from(
      JSON.stringify({
        access_token: "localtest",
        refresh_token: "localrefresh",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user,
      }),
    ).toString("base64url");
  for (const locale of ["en", "mr", "hi"]) {
    const d = JSON.parse(
      fs.readFileSync("frontend/i18n/locales/" + locale + ".json"),
    );
    const get = async (path, signed = false) => {
      const res = await fetch("http://127.0.0.1:3301" + path, {
        headers: {
          cookie: "kisanmitra_locale=" + locale + (signed ? "; " + cookie : ""),
        },
      });
      assert.equal(res.status, 200);
      return res.text();
    };
    for (const signed of [false, true, false]) {
      const html = (await get("/market", signed)).replace(
        /<script.*?<\/script>/gs,
        "",
      );
      assert.equal(html.split(d.contact.browse).length, 2);
      assert.ok(html.includes(d.contact.bulk));
      assert.equal(
        html.includes('href="/login"'),
        !signed,
        "login state " + locale + " " + signed,
      );
    }
    const body = await get("/market/" + id);
    assert.ok(body.includes(d.contact.reveal));
    assert.ok(body.includes(d.contact.total));
    assert.ok(!body.includes("9876543210"));
    assert.ok(!body.includes(d.market.demoBadge + " · "));
    inboxRequested = false;
    const dashboard = await get("/dashboard/listings", true);
    assert.ok(inboxRequested);
    assert.ok(dashboard.includes(d.contact.inbox));
    assert.ok(dashboard.includes(offer.message));
    assert.ok(!(await get("/dashboard/listings")).includes(offer.message));
    console.log(
      locale,
      "PASS guest → authenticated → guest, market filters, private phone, seller inbox",
    );
  }
} finally {
  app.kill("SIGTERM");
  service.close();
}
