"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import type { TimeMode } from "./rating";

// Tiny pub-sub state container with localStorage persistence. The whole app
// reads from one global store; each slice gets its own key.

const SUBS = new Set<() => void>();
let HYDRATED = false;

function notify() {
  for (const fn of SUBS) fn();
}

export type User = {
  id: string;
  name: string;
  email: string;
  city: string;
  joinedAt: number;
  pro: boolean;
  proSince?: number;
};

export type Stats = {
  gamesPlayed: number;
  wins: number;
  losses: number;
  totalScore: number;
  bestScore: number;
  fastestWinMs: number | null;
  byMode: Record<TimeMode, { games: number; wins: number; rating: number }>;
  recentResults: Array<{
    layoutId: string;
    mode: TimeMode;
    won: boolean;
    score: number;
    durationMs: number;
    ratingBefore: number;
    ratingAfter: number;
    finishedAt: number;
  }>;
};

export type Settings = {
  theme: "classic" | "sakura" | "imperial" | "neon" | "bamboo";
  appearance: "light" | "dark";
  highContrast: boolean;
  showHints: boolean;
  showFreeIndicators: boolean;
  soundOn: boolean;
};

export type DailyClaim = {
  date: string;       // YYYY-MM-DD
  finished: boolean;
  won: boolean;
  bestTimeMs: number | null;
  bestScore: number;
};

export type Quotas = {
  date: string;       // YYYY-MM-DD
  aiReviewsUsed: number;
  lessonsCompleted: number;
};

export type Course = {
  enrolled: string[];
  completedLessons: string[];
};

type AppState = {
  user: User | null;
  stats: Stats;
  settings: Settings;
  daily: DailyClaim | null;
  quotas: Quotas;
  course: Course;
};

const DEFAULT_STATS: Stats = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  totalScore: 0,
  bestScore: 0,
  fastestWinMs: null,
  byMode: {
    bullet: { games: 0, wins: 0, rating: 1200 },
    blitz: { games: 0, wins: 0, rating: 1200 },
    rapid: { games: 0, wins: 0, rating: 1200 },
    classic: { games: 0, wins: 0, rating: 1200 },
  },
  recentResults: [],
};

const DEFAULT_SETTINGS: Settings = {
  theme: "classic",
  appearance: "dark",
  highContrast: false,
  showHints: true,
  showFreeIndicators: true,
  soundOn: true,
};

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

let STATE: AppState = {
  user: null,
  stats: DEFAULT_STATS,
  settings: DEFAULT_SETTINGS,
  daily: null,
  quotas: { date: todayISO(), aiReviewsUsed: 0, lessonsCompleted: 0 },
  course: { enrolled: [], completedLessons: [] },
};

const KEY = "mahjong:state:v1";

function load() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    STATE = {
      user: parsed.user ?? STATE.user,
      stats: parsed.stats
        ? { ...DEFAULT_STATS, ...parsed.stats, byMode: { ...DEFAULT_STATS.byMode, ...(parsed.stats.byMode || {}) } }
        : STATE.stats,
      settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : STATE.settings,
      daily: parsed.daily ?? STATE.daily,
      quotas: parsed.quotas ?? STATE.quotas,
      course: parsed.course ? { ...STATE.course, ...parsed.course } : STATE.course,
    };
  } catch {}
  if (STATE.quotas.date !== todayISO()) {
    STATE = { ...STATE, quotas: { date: todayISO(), aiReviewsUsed: 0, lessonsCompleted: 0 } };
  }
}

function save() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(STATE));
}

function subscribe(fn: () => void) {
  SUBS.add(fn);
  return () => SUBS.delete(fn);
}

function getSnapshot(): AppState {
  return STATE;
}

// The server snapshot must remain stable during hydration — never load from
// localStorage during render. Components gate user-specific content with
// `useHydrated()` until the post-hydration effect below has run.
const INITIAL: AppState = STATE;
function getServerSnapshot(): AppState {
  return INITIAL;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// Mutators — always replace STATE with a fresh object so useSyncExternalStore
// detects the change.
export function setUser(u: User | null) {
  STATE = { ...STATE, user: u };
  save(); notify();
}

export function setSettings(updater: (s: Settings) => Settings) {
  STATE = { ...STATE, settings: updater(STATE.settings) };
  save(); notify();
}

export function setStats(updater: (s: Stats) => Stats) {
  STATE = { ...STATE, stats: updater(STATE.stats) };
  save(); notify();
}

export function setDaily(d: DailyClaim | null) {
  STATE = { ...STATE, daily: d };
  save(); notify();
}

export function setQuotas(updater: (q: Quotas) => Quotas) {
  STATE = { ...STATE, quotas: updater(STATE.quotas) };
  save(); notify();
}

export function setCourse(updater: (c: Course) => Course) {
  STATE = { ...STATE, course: updater(STATE.course) };
  save(); notify();
}

export function resetAll() {
  STATE = {
    user: null,
    stats: DEFAULT_STATS,
    settings: STATE.settings,
    daily: null,
    quotas: { date: todayISO(), aiReviewsUsed: 0, lessonsCompleted: 0 },
    course: { enrolled: [], completedLessons: [] },
  };
  save(); notify();
}

// Helpers ------------------------------------------------------------------
export const FREE_REVIEWS_PER_DAY = 1;
export const FREE_LESSONS_PER_DAY = 3;

export function canUseAiReview(state: AppState): { ok: boolean; reason: string } {
  if (state.user?.pro) return { ok: true, reason: "Pro" };
  if (state.quotas.aiReviewsUsed < FREE_REVIEWS_PER_DAY) return { ok: true, reason: `${FREE_REVIEWS_PER_DAY - state.quotas.aiReviewsUsed} left today` };
  return { ok: false, reason: "Daily limit reached. Upgrade to Pro for unlimited reviews." };
}

export function canTakeLesson(state: AppState): { ok: boolean; reason: string } {
  if (state.user?.pro) return { ok: true, reason: "Pro" };
  if (state.quotas.lessonsCompleted < FREE_LESSONS_PER_DAY) return { ok: true, reason: `${FREE_LESSONS_PER_DAY - state.quotas.lessonsCompleted} left today` };
  return { ok: false, reason: "Daily lesson limit reached. Upgrade to Pro for unlimited courses." };
}

export function bumpAiReview() {
  setQuotas((q) => ({ ...q, aiReviewsUsed: q.aiReviewsUsed + 1 }));
}

export function bumpLesson() {
  setQuotas((q) => ({ ...q, lessonsCompleted: q.lessonsCompleted + 1 }));
}

// Mounted-on-client guard. The first time it runs on a given page, it also
// loads persisted state from localStorage and notifies subscribers. This keeps
// SSR/client render output identical at hydration time.
export function useHydrated(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => {
    if (!HYDRATED) {
      load();
      HYDRATED = true;
      notify();
    }
    setM(true);
  }, []);
  return m;
}

export { todayISO };
