# mahjong.com — the chess.com of Mahjong Solitaire

> "Take the most addictive Windows‑era game, give it ratings, a daily challenge, AI review, 1v1 battles, courses, and a Pro tier — make Mahjong Solitaire something you can actually be good at."

Live demo: **[deploy link goes here]**
GitHub: **[repo link goes here]**

---

## What this is

A web-first reinvention of Mahjong Solitaire built as if chess.com had decided to swallow another category. The Mahjong genre is enormous in audience but stuck in a 2010 design language — single board, no rating, no community, no reason to come back tomorrow. This project assumes the opposite: every game tracked, every game ranked, every game reviewable, every day different.

Built for the *nFactorial "Mahjong" task* — completing **Level 4 ("Great")** plus the six bespoke features the assignment asks for.

## Who it's for

- Lapsed Windows-era Mahjong fans who want a reason to play tonight, tomorrow, the day after.
- Competitive mind-game players (chess.com / lichess crowd) who haven't found a "second sport."
- Mobile-first casual players: full board, full game, on a phone.

## Why it could be a real service

| Lever | Why it pulls people back |
|---|---|
| **Ratings per time control** | Bullet/Blitz/Rapid/Classic each have their own ELO — like chess. Every game *means* something. |
| **Daily Challenge** | One identical board, global leaderboard, midnight reset. The defining habit-loop pattern from Wordle / NYT Connections. |
| **AI Review** | Every game gets a Brilliant/Best/Good/Inaccuracy/Mistake/Blunder breakdown. Players come back to *understand* their losses. |
| **1v1 Battles** | Same deal, two boards, race to clear. Pure-skill multiplayer with no luck differential. |
| **Pro subscription** | Sustainable monetization: unlimited AI reviews, exclusive layouts, event boards, premium themes, advanced courses. |
| **City leaderboards** | Local pride loops — "top in Almaty" is a more achievable, shareable identity than "top in the world." |
| **Courses** | Beginner → Mastery curriculum, the same retention engine chess.com proved works at scale. |

---

## Feature checklist vs. the assignment

### Level 4 "Great" — required ✅
- ✅ **Daily Challenge** with a global leaderboard ranked by clearing time
- ✅ **AI Coach** — in-game hint button that explains *why* it picked that pair
- ✅ **Social layer** — global + city-filtered leaderboards (Almaty, Astana, Tokyo, …)
- ✅ **Unique niche** — positioned as "Mahjong as a competitive sport," chess.com analogue
- ✅ **Business mindset** — full Pro upgrade flow with Stripe-style checkout, monthly / yearly / lifetime plans

### Plus the six extras you asked for ✅
1. ✅ **Turtle is the default; the layout is switchable.** 11 layouts shipped (Turtle, Pyramid, Dragon, Fortress, Spider, Bridge, Tea House, Bullet Block, plus Pro: Lucky Cat, Crab, and limited-event Phoenix).
2. ✅ **Bullet / Blitz / Rapid / Classic.** Time limit scales with board size. Each mode keeps its **own ELO rating**. Every win/loss adjusts that mode's rating only.
3. ✅ **1v1 battle.** Both players get the *same* deal (deterministic from seed). First to clear wins. Opponent strength picker (Rookie / Regular / Expert) — backed by a heuristic bot until real-time multiplayer ships.
4. ✅ **AI game review.** Move-by-move analysis after every match. **One free review per day; unlimited on Pro.** Hits the upsell gate hard.
5. ✅ **Layouts** — half free, half Pro. The Phoenix board is marked `EVENT` to demonstrate the event-board concept.
6. ✅ **Courses.** Three-course MVP curriculum (Fundamentals, Strategy, Mastery — last one Pro). Lesson scaffolding ready for real content drop-in. **3 lessons / day on free; unlimited on Pro.**

### Also Level 3 covered (transitively)
- ✅ Layout generator (random seed → solvable deal via reverse-removal pairing)
- ✅ History of recent games + per-mode stats
- ✅ Auth & saved progress (demo localStorage auth — Supabase swap is one file)
- ✅ Light/dark + cultural themes (Classic, Sakura, Imperial, Neon, Bamboo)
- ✅ Hints, undo, win-time/score statistics
- ✅ Mobile-responsive board with auto-scaling

---

## Stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** for design tokens (custom colors, themes, animations)
- Client-only state with `useSyncExternalStore` + `localStorage` persistence — zero runtime backend dependencies, so the app works fully offline / on Vercel free tier
- Tiles rendered via the Unicode Mahjong block (U+1F000–U+1F029); no image assets
- Deterministic PRNG (mulberry32) so daily challenges and 1v1 deals are reproducible

### Why no real backend?

To keep the demo deployable in minutes and inspectable end-to-end. Every piece that *would* hit a backend (auth, leaderboards, Stripe, AI review) has an honest stub with a clear seam for swapping in:
- Auth → `lib/auth.ts` — drop in Supabase Auth / NextAuth
- Leaderboards → `lib/leaderboard.ts` — replace `generateLeaderboard` with a query
- Stripe → `app/pro/ProClient.tsx` — `completePurchase()` is where the real Stripe Checkout redirect goes
- AI review → `lib/ai.ts` — replace `reviewGame()` with an Anthropic / OpenAI call; the data shape is identical

---

## Repository structure

```
app/
  page.tsx, LandingClient.tsx           Landing page
  play/                                  Rated solo play (mode picker → game)
  daily/                                 Daily challenge + leaderboard
  battle/                                1v1 battle (same-deal race)
  layouts/                               Layout gallery (free + Pro)
  courses/                               Course catalogue + lesson modal
  pro/                                   Pro upgrade flow (Stripe stub)
  leaderboard/                           Global + city-filtered leaderboards
  profile/                               User stats + recent games
  components/                            GameBoard, Tile, Sidebar, modals, …
lib/
  tiles.ts                               144-tile multiset + matching rules
  layouts.ts                             11 board layouts (Turtle default)
  engine.ts                              Solvable-deal generator, freeness check,
                                         scoring, hints, undo, shuffle, solver
  ai.ts                                  Heuristic "AI Coach" + Game Review
  rating.ts                              ELO + time-mode definitions
  store.ts                               Global state w/ localStorage persistence
  auth.ts                                Demo email/password auth
  leaderboard.ts                         Mock leaderboards (seeded by date)
  courses.ts                             MVP curriculum
  themes.ts                              5 cultural tile themes
```

## Engine notes (the interesting bit)

**Deterministic solvable deals.** A random tile assignment over a layout is solvable only ~50–70% of the time. To guarantee solvability, the engine generates deals by *reverse-removal*: it simulates removing valid pairs from a fully-filled board, recording the order, then assigns matching tile pairs to those position pairs. Replaying in reverse is, by construction, a valid solution path. Code: `lib/engine.ts → dealSolvable`.

**Free-tile check.** A tile is free iff (a) no tile sits in its `z+1` footprint, and (b) at least one of its left/right neighbors at the same `z` is missing. Neighbors are precomputed once per game for O(1) lookups.

**AI review.** For each played move the engine evaluates the resulting position (free tiles, available pairs, stranded groups, remaining count) and compares it to the best alternative move that was available at that decision point. The delta drives the verdict (Brilliant ≥ +3, Blunder ≤ −8).

---

## Running locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

---

## Roadmap (next milestones if this were a real product)

- Replace demo auth with Supabase Auth + server-side session
- Persistent leaderboards in Postgres; daily challenge job; rating decay
- Real-time 1v1 via WebSocket / SSE — currently bot-only
- Live AI Coach using Anthropic Claude with prompt caching for cost control
- Stripe Checkout + webhook → flip `user.pro` on `checkout.session.completed`
- Course content (video + interactive board snippets)
- iOS / Android PWA with offline play

## License

MIT — written for the nFactorial Mahjong task. Use as you like.
