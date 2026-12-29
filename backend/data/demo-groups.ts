import type { SellingGroup } from "@backend/domain/groups";

/**
 * Clearly labelled DEMO collective selling groups.
 * No real phone numbers or personal IDs.
 */
export const DEMO_SELLING_GROUPS: SellingGroup[] = [
  {
    id: "demo-group-nashik-onion",
    title: "Nashik Red Onion Collective",
    cropSlug: "onion",
    cropNames: { en: "Onion", hi: "प्याज़", mr: "कांदा" },
    targetQuantityKg: 3000,
    targetPricePerKg: 26,
    state: "Maharashtra",
    district: "Nashik",
    status: "open",
    isDemo: true,
    members: [
      { memberId: "m1", farmerName: "Ramesh Patil (Demo)", pledgedKg: 1200, grade: "a" },
      { memberId: "m2", farmerName: "Ganesh More (Demo)", pledgedKg: 900, grade: "a" },
      { memberId: "m3", farmerName: "Kiran Pawar (Demo)", pledgedKg: 450, grade: "b" },
    ],
  },
  {
    id: "demo-group-indore-soybean",
    title: "Indore Yellow Soybean Pool",
    cropSlug: "soybean",
    cropNames: { en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन" },
    targetQuantityKg: 5000,
    targetPricePerKg: 44,
    state: "Madhya Pradesh",
    district: "Indore",
    status: "ready",
    isDemo: true,
    members: [
      { memberId: "m4", farmerName: "Mahesh Verma (Demo)", pledgedKg: 2500, grade: "a" },
      { memberId: "m5", farmerName: "Devendra Joshi (Demo)", pledgedKg: 1500, grade: "a" },
      { memberId: "m6", farmerName: "Kavita Sharma (Demo)", pledgedKg: 1000, grade: "b" },
    ],
  },
  {
    id: "demo-group-nagpur-cotton",
    title: "Nagpur Cotton Growers Group",
    cropSlug: "cotton",
    cropNames: { en: "Cotton", hi: "कपास", mr: "कापूस" },
    targetQuantityKg: 4000,
    targetPricePerKg: 68,
    state: "Maharashtra",
    district: "Nagpur",
    status: "open",
    isDemo: true,
    members: [
      { memberId: "m7", farmerName: "Vijay Kale (Demo)", pledgedKg: 1800, grade: "b" },
      { memberId: "m8", farmerName: "Nitin Raut (Demo)", pledgedKg: 800, grade: "a" },
    ],
  },
];
