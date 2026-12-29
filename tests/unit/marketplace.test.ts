import { describe, expect, it } from "vitest";
import {
  priceFromPerKg,
  quantityFromKg,
  roundMoney,
} from "@backend/domain/marketplace";
import { DEMO_LISTINGS } from "@backend/data/demo-listings";
import { filterAndPaginateListings } from "@backend/features/marketplace/repository";

describe("marketplace domain math", () => {
  it("converts kg and quintal accurately", () => {
    expect(quantityFromKg(1200, "quintal")).toBe(12);
    expect(quantityFromKg(450, "kg")).toBe(450);
    expect(priceFromPerKg(26, "quintal")).toBe(2600);
    expect(priceFromPerKg(27.5, "kg")).toBe(27.5);
    expect(roundMoney(10.005)).toBe(10.01);
  });
});

describe("marketplace filtering, sorting, and privacy", () => {
  it("filters by localized synonyms (Hindi / Marathi)", () => {
    const kanda = filterAndPaginateListings(DEMO_LISTINGS, { q: "kanda" }, "demo");
    expect(kanda.total).toBe(2);
    expect(kanda.items.every((item) => item.cropSlug === "onion")).toBe(true);

    const hindi = filterAndPaginateListings(DEMO_LISTINGS, { q: "प्याज़" }, "demo");
    expect(hindi.total).toBe(2);
  });

  it("filters by state and grade", () => {
    const res = filterAndPaginateListings(
      DEMO_LISTINGS,
      { state: "Maharashtra", grade: "a" },
      "demo",
    );
    expect(res.items.length).toBeGreaterThan(0);
    expect(
      res.items.every(
        (item) => item.state === "Maharashtra" && item.grade === "a",
      ),
    ).toBe(true);
  });

  it("sorts by price ascending and descending", () => {
    const asc = filterAndPaginateListings(
      DEMO_LISTINGS,
      { sort: "price_asc", pageSize: 9 },
      "demo",
    );
    expect(asc.items[0]!.pricePerKg).toBeLessThanOrEqual(
      asc.items[asc.items.length - 1]!.pricePerKg,
    );

    const desc = filterAndPaginateListings(
      DEMO_LISTINGS,
      { sort: "price_desc", pageSize: 9 },
      "demo",
    );
    expect(desc.items[0]!.pricePerKg).toBeGreaterThanOrEqual(
      desc.items[desc.items.length - 1]!.pricePerKg,
    );
  });

  it("paginates results safely and clamps out-of-range page numbers", () => {
    const page1 = filterAndPaginateListings(
      DEMO_LISTINGS,
      { page: 1, pageSize: 4 },
      "demo",
    );
    expect(page1.items.length).toBe(4);
    expect(page1.totalPages).toBe(3);

    const page99 = filterAndPaginateListings(
      DEMO_LISTINGS,
      { page: 99, pageSize: 4 },
      "demo",
    );
    expect(page99.page).toBe(3);
    expect(page99.items.length).toBe(1);
  });

  it("never exposes private phone/email/coordinate fields in public listings", () => {
    for (const item of DEMO_LISTINGS) {
      const keys = Object.keys(item);
      expect(keys).not.toContain("phone");
      expect(keys).not.toContain("email");
      expect(keys).not.toContain("latitude");
      expect(keys).not.toContain("longitude");
      expect(item.isDemo).toBe(true);
    }
  });
});
