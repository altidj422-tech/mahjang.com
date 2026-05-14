// Mock global leaderboards. In a real deployment these would come from the
// backend. Here we generate believable entries seeded by the date so two
// players see consistent rankings during their session, but inject the local
// user wherever they qualify.

import { mulberry32 } from "./engine";
import type { TimeMode } from "./rating";

export type LBEntry = {
  rank: number;
  name: string;
  city: string;
  country: string;
  rating: number;
  wins: number;
  isYou?: boolean;
};

const FIRST_NAMES = [
  "Aigerim", "Daulet", "Sofia", "Kenji", "Mei", "Yuki", "Lin", "Wei", "Hiroshi",
  "Aruzhan", "Bekzat", "Maya", "Ravil", "Olga", "Anna", "Dmitri", "Sergey",
  "Tatiana", "Nuray", "Bayan", "Jian", "Akira", "Sun-hee", "Min-jun",
  "Hana", "Liu", "Aitana", "Diego", "Lukas", "Klara", "Aron", "Damir",
  "Madina", "Kamila", "Adi", "Adi", "Ada", "Bea", "Cho", "Han", "Mira",
];
const SURNAMES = [
  "Abdrakhmanova", "Ivanov", "Tanaka", "Wang", "Zhang", "Yamamoto", "Kim",
  "Park", "Petrov", "Sokolov", "Saito", "Chen", "Bekova", "Nurpeisova",
  "Lopez", "Müller", "Karimov", "Sembai", "Beksultanov", "Almasy", "Akhmetov",
];
const CITIES = [
  { city: "Almaty", country: "Kazakhstan" },
  { city: "Astana", country: "Kazakhstan" },
  { city: "Shymkent", country: "Kazakhstan" },
  { city: "Moscow", country: "Russia" },
  { city: "Saint Petersburg", country: "Russia" },
  { city: "Tokyo", country: "Japan" },
  { city: "Osaka", country: "Japan" },
  { city: "Beijing", country: "China" },
  { city: "Shanghai", country: "China" },
  { city: "Seoul", country: "South Korea" },
  { city: "Bishkek", country: "Kyrgyzstan" },
  { city: "Tashkent", country: "Uzbekistan" },
  { city: "Berlin", country: "Germany" },
  { city: "Warsaw", country: "Poland" },
  { city: "Istanbul", country: "Turkey" },
];

function dateSeed(date: string): number {
  let h = 5381;
  for (let i = 0; i < date.length; i++) h = ((h << 5) + h + date.charCodeAt(i)) >>> 0;
  return h;
}

export function generateLeaderboard(mode: TimeMode | "all", date: string, count = 50): LBEntry[] {
  const seed = dateSeed(date + ":" + mode);
  const rng = mulberry32(seed);
  const out: LBEntry[] = [];
  let rating = 2400;
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
    const last = SURNAMES[Math.floor(rng() * SURNAMES.length)];
    const loc = CITIES[Math.floor(rng() * CITIES.length)];
    const drop = 6 + Math.floor(rng() * 30);
    rating -= drop;
    out.push({
      rank: i + 1,
      name: `${first} ${last}`,
      city: loc.city,
      country: loc.country,
      rating,
      wins: 30 + Math.floor(rng() * 700),
    });
  }
  return out;
}

export function generateDailyLeaderboard(date: string, count = 30): LBEntry[] {
  const seed = dateSeed(date + ":daily");
  const rng = mulberry32(seed);
  const out: LBEntry[] = [];
  let timeMs = 70000;
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
    const last = SURNAMES[Math.floor(rng() * SURNAMES.length)];
    const loc = CITIES[Math.floor(rng() * CITIES.length)];
    timeMs += 3000 + Math.floor(rng() * 9000);
    out.push({
      rank: i + 1,
      name: `${first} ${last}`,
      city: loc.city,
      country: loc.country,
      rating: timeMs,            // re-used: ms played
      wins: 1450 - i * 12,        // re-used: score
    });
  }
  return out;
}

export function injectMe(lb: LBEntry[], me: LBEntry): LBEntry[] {
  // Insert sorted by `rating` desc (or by ms asc for daily — caller-shaped).
  const out = lb.slice();
  out.push(me);
  out.sort((a, b) => b.rating - a.rating);
  return out.slice(0, lb.length).map((e, i) => ({ ...e, rank: i + 1 }));
}

export const ALL_CITIES = CITIES.map((c) => c.city);
