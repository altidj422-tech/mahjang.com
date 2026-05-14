"use client";

import { setUser, User } from "./store";

// Demo authentication. No real backend — credentials live in localStorage so
// the project works offline. A real deployment would swap this out for
// Supabase/Firebase/NextAuth.

const ACCOUNTS_KEY = "mahjong:accounts:v1";

type Accounts = Record<string, { user: User; passHash: string }>;

function readAccounts(): Accounts {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeAccounts(a: Accounts) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(a));
}

function tinyHash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16);
}

export function signUp(name: string, email: string, password: string, city: string): { ok: boolean; error?: string } {
  const accs = readAccounts();
  email = email.trim().toLowerCase();
  if (!email || !password || !name) return { ok: false, error: "All fields required" };
  if (accs[email]) return { ok: false, error: "Email already registered" };
  const user: User = {
    id: `u_${Math.random().toString(36).slice(2, 10)}`,
    name,
    email,
    city: city || "Unknown",
    joinedAt: Date.now(),
    pro: false,
  };
  accs[email] = { user, passHash: tinyHash(password) };
  writeAccounts(accs);
  setUser(user);
  return { ok: true };
}

export function signIn(email: string, password: string): { ok: boolean; error?: string } {
  const accs = readAccounts();
  email = email.trim().toLowerCase();
  const rec = accs[email];
  if (!rec) return { ok: false, error: "No account with that email" };
  if (rec.passHash !== tinyHash(password)) return { ok: false, error: "Wrong password" };
  setUser(rec.user);
  return { ok: true };
}

export function signOut() {
  setUser(null);
}

export function upgradeToPro(email: string) {
  const accs = readAccounts();
  const rec = accs[email];
  if (!rec) return;
  rec.user.pro = true;
  rec.user.proSince = Date.now();
  accs[email] = rec;
  writeAccounts(accs);
  setUser(rec.user);
}
