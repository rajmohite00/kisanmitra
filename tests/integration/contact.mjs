import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
const read = (p) => readFileSync("supabase/migrations/" + p + ".sql", "utf8");
await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select current_setting('test.viewer',true)::uuid$$;
grant usage on schema auth to authenticated,anon;`);
await db.exec(
  read("202612290001_phase02_core_schema")
    .split("-- Supabase Storage")[0]
    .replace('create extension if not exists "pgcrypto";', ""),
);
await db.exec(read("202612300001_phase05_offers_demand"));
await db.exec(read("20261231093703_listing_contacts"));
await db.exec(
  "grant select,insert,update on all tables in schema public to authenticated;grant select on public.listings to anon",
);
const [a, b, c] = [1, 2, 3].map(() => crypto.randomUUID());
for (let id of [a, b, c])
  await db.query(
    "insert into auth.users(id,email) values($1,'test@example.org')",
    [id],
  );
const login = async (id) =>
  db.exec(`reset role;set role authenticated;set test.viewer='${id}';`);
const scalar = async (sql, params = []) =>
  Object.values((await db.query(sql, params)).rows[0])[0];
await login(a);
const publish = (phone, consent) =>
  scalar("select publish_crop($1,$2,$3)", [
    JSON.stringify({
      owner_id: b,
      custom_crop_name: "Onion",
      grade: "a",
      quantity_kg: 100,
      display_unit: "kg",
      price_per_kg: 25,
      state: "Maharashtra",
      district: "Pune",
    }),
    phone,
    consent,
  ]);
await assert.rejects(publish("123", true));
await assert.rejects(publish("9876543210", false));
assert.equal(await scalar("select count(*) from listings"), 0);
const id = await publish("9876543210", true);
assert.equal(await scalar("select owner_id from listings"), a);
const reveal = () => scalar("select reveal_listing_contact($1)", [id]);
await db.exec("reset role;set role anon");
await assert.rejects(reveal(), /permission denied/);
await login(b);
assert.equal((await reveal()).phone, "9876543210");
await assert.rejects(
  db.query("select * from km_private.listing_contacts"),
  /permission denied/,
);
await assert.rejects(
  db.query("select set_listing_phone($1,null,false)", [id]),
  /unavailable/,
);
await db.query(
  "insert into offers(listing_id,buyer_id,quantity_kg,offered_price_per_kg,message) values($1,$2,100,22,'test offer')",
  [id, b],
);
await login(c);
assert.equal(await scalar("select count(*) from offers"), 0);
await login(a);
assert.equal(await scalar("select message from offers"), "test offer");
await db.exec("update listings set status='paused'");
await login(b);
assert.equal(await reveal(), null);
await login(a);
await db.exec("update listings set status='active'");
await db.query("select set_listing_phone($1,null,false)", [id]);
await login(b);
assert.equal(await reveal(), null);
await login(a);
await db.query("select set_listing_phone($1,'8765432109',true)", [id]);
await login(b);
for (let i = 1; i < 30; i++) assert.equal((await reveal()).phone, "8765432109");
assert.equal((await reveal()).limited, true);
console.log(
  "PASS atomic publish, ownership, guest denial, private contacts, owner-only changes, offer isolation, pause, revoke, re-share and limit",
);
await db.close();
