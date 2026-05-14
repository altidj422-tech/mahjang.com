"use client";

import { useState } from "react";
import { signIn, signUp } from "@/lib/auth";
import { ALL_CITIES } from "@/lib/leaderboard";

type Props = {
  mode: "signin" | "signup";
  onClose: () => void;
  onSwitch: (mode: "signin" | "signup") => void;
};

export default function AuthModal({ mode, onClose, onSwitch }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [city, setCity] = useState("Almaty");
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (mode === "signup") {
      const r = signUp(name, email, pw, city);
      if (!r.ok) setErr(r.error || "Sign up failed");
      else onClose();
    } else {
      const r = signIn(email, pw);
      if (!r.ok) setErr(r.error || "Sign in failed");
      else onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div className="card max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-2xl mb-1">
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </h2>
        <p className="text-sm text-white/60 mb-4">
          {mode === "signin"
            ? "Sign in to keep your rating and history."
            : "Your rating, daily streak, and reviews — all kept under one name."}
        </p>
        <form onSubmit={submit} className="flex flex-col gap-3">
          {mode === "signup" && (
            <input
              required
              className="bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-brand"
              placeholder="Your display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            required
            type="email"
            className="bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-brand"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            required
            type="password"
            className="bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-brand"
            placeholder="Password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          {mode === "signup" && (
            <select
              className="bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-brand"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              {ALL_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              <option value="Unknown">Other / prefer not to say</option>
            </select>
          )}
          {err && <p className="text-ruby-light text-sm">{err}</p>}
          <button type="submit" className="btn-primary">
            {mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
        <div className="mt-4 text-sm text-white/60 text-center">
          {mode === "signin" ? (
            <>New here? <button className="text-brand hover:underline" onClick={() => onSwitch("signup")}>Create an account</button></>
          ) : (
            <>Already have one? <button className="text-brand hover:underline" onClick={() => onSwitch("signin")}>Sign in</button></>
          )}
        </div>
        <p className="text-[11px] text-white/40 mt-3 text-center">
          Demo authentication — your data is stored locally in your browser.
        </p>
      </div>
    </div>
  );
}
