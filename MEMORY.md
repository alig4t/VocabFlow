# MEMORY.md — project decisions, open issues, lessons

This is an ordinary repository file maintained by hand. It is **not** Claude Code's auto-memory (that lives under
`~/.claude/projects/<project>/memory/`, and a repo file named `MEMORY.md` gets no special treatment). It holds durable
knowledge that the code can't tell you: *why* things are the way they are, known defects, unanswered questions, and
lessons from past investigations. For how to work in the repo see `CLAUDE.md`; for detailed references see `docs/`.

Last full reconciliation with the code: **2026-10-04**. Targeted follow-up checks are dated below. Remove entries when they stop being true.

---

## Decisions and why

**Daily SM-2 program replaced the flashcard-only flow (2026-07-09).** Implements the product's "one task per day:
Today's Study" idea. Modules `study`, `plans`, `settings`, `dashboard`; migration `20260709170034_add_learning_system`.

**The learning list is per volume (`learning_plans`), not per book (`watchlist_items`).** The book-level watchlist
was the original driver. `/api/watchlist` now derives "in my list" from active plans. `watchlist_items` is kept on
purpose (still written by POST/DELETE, never read). Don't drop it without asking.

**Two independent per-word tracks (2026-07-09, `add_manual_status`).** `status` + SM-2 columns belong to the daily
program, and `manual_status` to free review (`/vocabulary/review`, the Words-page badge/filter). The Vocabulary page became
browse-only. Deleting a plan resets that volume's SM-2 data but keeps manual marks. The confirm dialog in
`/settings` says so: the manual track is the user's own record.

**Study direction is a setting, not a mode toggle.** `user_settings.study_direction` (default `EN_TO_FA`). Progress is
keyed per review mode, so the two directions schedule independently.

**The day starts at 06:00 local** (`DAY_START_HOUR`), so a 1 a.m. session counts as the previous day and the queue
doesn't reset mid-study.

**`review_events` added (2026-08-13)** because `user_word_progress` holds only current state; growth curves, lapses and
reviews-to-stable need history. The log starts empty on existing installs; `/statistics` says so instead of showing
zeros.

**Android learning is offline by design.** No login or application server; only Poolakey billing queries use the network. That is why
`frontend/src/offline/` duplicates backend logic instead of sharing it.

**Seed encryption is deliberately obfuscation-grade.** `VITE_SEED_SECRET` ships in the JS bundle. The goal was only
to defeat `unzip app.apk && cat words.json`. The runtime DB is separately SQLCipher-encrypted with a random per-device
passphrase in Keystore-backed EncryptedSharedPreferences. Rationale: `docs/SECURITY-REVIEW.md`.

**Native monetization (2026-10-11).** The agreed v1 uses Poolakey without a server: a successful active-subscription
query grants exactly 168 hours from confirmation, not purchase time plus plan duration. Errors preserve the cache
without extending it; a successful empty query revokes only Bazaar access. Six distinct 06:00 study days are tracked
in SQLite `meta`, independently of streak/history, and consumed atomically with a persisted daily/manual answer.
SKIP does not count; Bazaar cache/developer grants freeze trial. The sixth trial day stays usable until the next
06:00 boundary. Old installs get six days without charging past activity. Device-clock high-water/monotonic checks
reduce rollback abuse, but local state cannot guarantee protection after clear-data, reinstall or APK tampering.
The old NestJS/MySQL plan remains unimplemented; Express/Postgres still serves only web. Setup and validation limits
are documented in `docs/ANDROID.md` §8.

**Look: flat yellow `#FFD02C` + black + white** (2027-01-01), taken from a reference screen the user chose, over the logo's
navy `#18243C` + gold `#E4A824`, which now live only in the logo. Implemented as HSL theme tokens in `src/index.css` across
light, dark and study modes. Semantic greens (KNOWN) and destructive reds kept on purpose. The admin sidebar accent is
slate to stay distinct from the yellow primary. The `--ink*` tokens (black) paint the sidebar, the landing hero and the
auth panel; `.on-gold` swaps the same tokens to black-on-yellow for the dashboard hero. It follows the user's reference closely: a
line drawing in ink, paper and yellow, then a white sheet with a title, a grey note, step dots and a small black pill. The
drawings are our own (inline SVG, `HeroArt.tsx`) and stay symmetric, which the user asked for after a lopsided walking figure; the reference art is stock and must not be copied into the app. Replaced or
rejected the same day: a sun whose rays show progress, two speech bubbles with eyes, Open Doodles line characters,
a drawn reader on a book pile, a black memory card (2027-01-02; the user wanted the brain with words around it back, on a light card),
stat tiles each in its own colour, a ruled `.stat-grid` sheet for the statistics and session summary (2027-01-02, "looks like a table"; now only in admin), the learner's covers as CSS 3D books, and tile-mosaic, metro-line and dark word-first looks.
English being learned is set in Gabarito (`font-latin`, bundled). Gold is too light for small text on light surfaces; use
`text-accent-foreground` there and `--ink-accent` on ink.

---

## Known defects and inconsistencies (found in the 2026-10-04 audit, not fixed)

These are documented, not fixed. Fixing any of them is a behavior change, so confirm with the user first.

- **`SEED_VERSION` bump wipes Android progress.** `seed.ts` deletes `progress` + `watchlist` and regenerates all
  ids, which orphans `learning_plans`, `review_events` and `study_sessions`. The code comment says this is intended ("wipe their
  local data"). Earlier docs claimed the opposite. The real fix would be stable ids or a migration of progress by
  `(book, volume, lesson, eng)`.
- Dashboard growth curve still reads `user_word_progress.last_reviewed_at`, not `review_events`.
- The **web** bundle contains SQLite and `VITE_SEED_SECRET` (`App.tsx` statically imports `offline/bootstrap`).
- Offline `repo.deleteWord` cascades by hand but leaves that word's `review_events` behind (Postgres cascades).
- Web logout only clears local state, so the refresh token stays valid server-side. Password change doesn't revoke
  refresh tokens either. `config/index.ts` silently falls back to hard-coded JWT secrets if `.env` lacks them.
- Backend `answer()` still writes progress and `review_events` without a shared transaction. Native `answerStudy` now commits progress, the event and trial consumption together through `withTransaction` (rechecked 2026-10-16); manual marking and trial consumption are atomic too.
- Potential reminder defect (static inspection, 2026-10-08): `App.tsx` reschedules on foreground even while the
  study page is mounted; `rescheduleNotifications()` does not check `sessionDepth`. This can restore reminders
  cancelled by `beginStudySession()`. Device behavior is unverified; no application fix was made.
- `npm run lint` fails (ESLint not installed, no config). `npm run scrap` in `scrap/` points at a missing
  `scraper.js`.
- Validation baseline (2026-10-08): both package type checks passed; frontend `npm run format:check` reported
  pre-existing formatting issues in 23 files. This is not a clean formatting baseline; do not reformat unrelated files.
- `books/` and `frontend/seed-src/` hold the same 26 books but several files differ by a few bytes. Six old-format
  `seed-src/4000-essential-english-words-{1..6}.json` are dead (not in the manifest).
- `docs/DATABASE_SCHEMA.html` predates `review_events`.
- Cosmetic: unused Vazirmatn `@font-face` rules with broken URLs. Inter's unused external stylesheet was removed
  on 2026-10-08 after a render-blocking network delay was observed. `ReactQueryDevtools` is mounted, but the installed
  package exports a null component in production; this is not evidence of an active APK devtools panel.
- TTS cancellation (Android emulator, 2026-10-08): a native `speak()` promise remained pending after `stop()` and
  an additional 1.8 seconds. The installed 5.1.0 plugin clears its utterance callbacks on stop without resolving
  their calls. Long-session callback retention needs a dedicated fix/measurement; do not patch `node_modules`.
- Large study snapshots (2026-10-08): the daily page serializes the entire queue into localStorage on each answer.
  The allowed sum of plan review caps can be much larger than the new-word cap. Measurements and remaining
  performance concerns are in [PERFORMANCE.md](PERFORMANCE.md); no session format or queue-limit change was made.

## Open questions (could not be verified from the repo)

- Which copy of the book JSON (`books/` or `seed-src/`) is canonical?
- Has an APK ever been built on the Windows machine? All recorded builds were on the Linux machine.
- Are the reminders (local notifications) verified on a real device? The implementation log said "not yet".
- Are all migrations applied on the intended local Postgres database? (`npx prisma migrate status` in `backend/`.)

Resolved by file inspection (2026-10-08): both Oxford Word Skills Intermediate JSON copies now contain 80 nonempty
lessons numbered 1–80 and 2,873 words. The earlier 11-lesson shortfall is absent; accuracy against the publisher's
content remains unverified (see `docs/CONTENT_PIPELINE.md`).

---

## Lessons from past bugs (why some code looks the way it does)

- **A startup smoke check is not a visual compatibility check (2026-10-15).** The Chrome 61 compatibility
  attempt opened the app but missed broken spacing/layout; its global CSS rewrite and polyfills were rolled back.
  Verify representative screens visually on the actual WebView before claiming compatibility. Android API level
  alone does not establish WebView/CSS support; current requirements live in `docs/ANDROID.md` §2.
  The later isolated compatibility build must disable Vite's SystemJS CSS injection (`cssCodeSplit: false`);
  otherwise unconverted CSS overrides the selected compatible stylesheet. Keep math metadata quoted until runtime:
  early browser resolution of `env()`/`var()` can invalidate safe-area metadata on old WebViews.

- **Correlated event lookups can pick the wrong useful index (2026-10-08).** Android SQLite 3.39.4 chose the
  mode/date index inside the old hard-today `EXISTS`, repeatedly scanning today's events for candidate words.
  Selecting the eligible word ids once with `IN` removed that repeated scan without changing the result. Inspect
  `EXPLAIN QUERY PLAN` on realistic history before adding indexes. Full evidence: [PERFORMANCE.md](PERFORMANCE.md).

- **SQLCipher open mode.** The first version used `encryption` mode on every first run. On a fresh install there is
  no plaintext file to encrypt, so the device threw `Failed in encryption … not found`. `db.ts` now branches on
  `isDatabase()`. Residual risk: a crash between `setEncryptionSecret` and DB creation leaves a plaintext DB that the
  next launch tries to open with the passphrase. Clearing app data recovers.
- **A rejected startup promise can poison every offline service (2026-10-20).** `getDb()` previously cached a
  rejection until a full app restart, while App rendered routes even after preparation failed. Reproduced with
  injected open/schema failures; initialization now releases failures for retry and keeps routes behind the
  startup gate. `prepareNative()` shares concurrent seed work. A recreated JS SQLite connection map can also
  disagree with connections retained by the native plugin; reconcile before opening. Regression fixtures cover
  these cases, but the user's rare device failure has no captured log and is not confirmed on-device.
- **Index before column.** `idx_progress_due` was created in the top-level DDL before `migrateSchema()` added
  `next_review_at`, which crashed the dashboard on upgraded installs. Indexes on migrated columns live in `migrateSchema()`.
- **Missing native branch.** `bookService.getVolumes()` had no `isNative()` branch, so on device it hit `/api` and got
  `index.html` back (`t.map is not a function`). Any service method reachable on native needs a branch.
- **IPA rendered as tofu (▯).** Roboto Mono in the Android WebView lacks IPA glyphs. Use `.font-ipa`, never `font-mono`.
- **Silent TTS.** The WebView's `speechSynthesis` exposes no voices, and many engines reject `en-US`. Native calls the TTS
  plugin directly with `en` and retries during engine init. The manifest needs the `TTS_SERVICE` `<queries>` block.
- Since 2026-07-23 the native build has been run on physical devices (the SQLCipher bug was diagnosed from logcat).
