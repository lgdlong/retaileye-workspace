# UX audit — Mobile "Kệ · v3" analysis screen (shift context)

One screen of the staff mobile app, audited 2026-12-12 from a rendered screenshot plus source code, at the user's request: _"mục … ô cần xử lý … không nên ở tại đó; chỗ đó nên dành cho list lượt chấm của ca."_

## 1. Scope & evidence base

**Audited:** the post-capture shelf analysis screen —
`apps/mobile/src/features/staff/components/analysis-screen.tsx`, with the two components it composes
(`shelf-grid.tsx`, `cell-detail-sheet.tsx`). Triggered by the user's report that the
"N ô cần xử lý" band feels wrong and that a step is being skipped.

**Platform:** React Native / Expo mobile app (dark theme, Android-status-bar frame in the screenshot).

**Audience:** mainstream — supermarket floor staff photographing shelves on shift. They are not
domain experts in planogram vocabulary, they are standing in a bright aisle holding the phone one-handed.
**Stakes:** no health, money, or legal exposure, but the screen produces a _compliance record_
("kệ đạt chuẩn / không đạt"). A wrong record is silent and looks like success, which is the
failure mode worth grading hardest here.

**Evidence:**

- Rendered screenshot, 723×1568 (≈390×844 dp), dark theme, one shelf `Kệ 4 · v3 (12/03)`, 12 cells
  with 1 low, 2 unchecked, 9 ok → `ux-audit-analysis-screen-shift-context-2026-12-12-evidence/analysis-screen-390x844-rendered.png`
- Source: `analysis-screen.tsx` (line numbers below), `shelf-grid.tsx`, `cell-detail-sheet.tsx`,
  `status-meta.ts`, `refill-run-screen.tsx`, `shifts-screen.tsx`, `DESIGN.md §2.2.1`
- Contrast: computed with `contrast-check.py` on values read from the source, including the
  alpha-composited cell tints.

**Data layer — mock, and why that matters for every "empty" or "error" claim in this report.** The staff
feature does not call the backend yet: every hook in `use-staff-queries.ts:1–57` goes through the in-memory
`staffService` (`staff-service.ts:97`), whose methods `await wait(...)` and return from `staffStore` — they
never reject (`staff-service.ts:95` even says _"Swap this implementation with apiClient calls once backend
endpoints are ready"_). Two consequences for grading:

1. **"Mock has no data" is not what any finding here is about.** `staffStore.ensureShelfCells`
   (`staff-store.ts:66–70`) synthesises 12 cells for _any_ shelf id, so `[]` is not reachable today — an
   unseeded shelf still renders 12 cells, not the empty state.
2. **A query error is also not reachable today**, because nothing in this path can throw. Where this
   report says "a failure renders as success", that is a _latent_ defect with a named trigger (wiring the
   real API), not something a screenshot or a phone could show right now. STATE-01 is the only finding in
   that class and is graded accordingly; nothing else here depends on the backend.

**Prior audits, and what is new here.** Two staff/mobile audits from 2026-12-11 already cover part of
this ground; this report does not re-count it.

- `docs/ux-audit-staff-mobile-2026-12-11.md:222` — STATE-01: no `isLoading` / `isError` / retry on the
  **web** staff pages, with a forward-looking note about mobile. The new finding here is narrower and worse:
  the mobile analysis screen does handle `isLoading`, and its failure path renders the **success** card
  "Kệ đạt chuẩn" (STATE-01 below is the mobile instance, not a duplicate of the web one).
- `docs/ux-audit-mobile-bottom-nav-2026-12-11.md:114` — A11Y-01: tab labels `#7F838E` / `#3F80EA` at
  3.47 / 3.95:1. Same token family, different surfaces: this report adds the shelf-status text and the
  filled-button background, which the tab audit did not cover.
- New here: missing shift-progress affordance (NAV-01), the redundant issue band (NAV-02), the false
  success state (STATE-01), unread cells with no exit (STATE-02), symbol-only legend (CONTENT-01),
  ratio-without-quantity (DATA-01), and the requested refill list on the shelf screen (NAV-03).

**Correction after the first draft.** The first version read "list lượt chấm của ca" as _the shift's shelf
checklist_ and answered with NAV-01. The requester has since clarified: they mean the **refill/pick list** —
which cell, which product, how many to carry — shown on this screen instead of behind a button. NAV-03 is
that request; NAV-01 survives as a smaller, separate need (progress belongs in the header, not the band).

**Not audited, and why:**

- Other staff screens (capture, refill-run, shifts, tasks) — only read for context, not judged.
- iOS rendering, real device, bright-store conditions, physical touch targets — no device access.
- **Real network behaviour** — the mobile staff feature runs on an in-memory mock (`staffService` →
  `staffStore`); no real request was exercised, so no latency, timeout, rejection or partial response was
  observed anywhere in this report.
- Error / offline states — likewise unreachable in the current mock build (`staffService` never rejects),
  so graded from code only; the one latent case is STATE-01.
- Screen-reader behaviour and dynamic type — no accessibility tree captured.
- Backend data correctness (whether `conf`, `facing`, `status` are right) — out of scope.

No conformance claim is made for accessibility; this is a sampled review of one screen.

## 2. Executive summary

The screen is a good shelf map sitting under a band that doesn't belong to it. The grid is the best
thing here — four columns that mirror the physical shelf, every cell carrying a symbol, a colour and a
count. Directly under it, "1 ô cần xử lý" repeats one grid cell verbatim and offers three buttons that
already exist behind a tap on that cell (the detail sheet) and again in the bottom bar. So the screen has
three doors to the same two actions, and the one band a user's eye lands on is the redundant one.

What belongs in that band is the thing the shopfloor actually needs: **the refill list** — which cell, which
product, how many to carry. It exists already, computed from the captures, and the screen hides it behind a
button labelled "Mở lượt châm của ca", which says neither what is in it nor how much. Two smaller needs sit
around it: the shift's position ("2/5 kệ đã chụp", currently absent for normal shifts) belongs in the header,
and the bottom CTA should follow one ladder — `Chụp Kệ 5 (3/5)` → `Đi lấy hàng (7 món)` → `Châm Kệ 1`. That
is the skipped step the user felt: the picking list is offered before the shift's remaining captures are on
screen, so the first backroom trip happens on half the data and a second one follows.

Two defects are worse than the layout question. The live one is the status palette: the numbers this whole
screen exists to communicate sit at 3.0–4.2:1, below AA at 11–13 px, and `DESIGN.md §2.2.1` already
specifies the replacement values the mobile app doesn't use (though `apps/mobile/AGENTS.md:43` still names
the old ones — a spec conflict to settle first). The other is latent but cheap to close now: the success
card **"Kệ đạt chuẩn"** is gated on `issueCells.length === 0` and not on a successful response, so the day
the mock service is swapped for the real API, a failed cells request will be displayed as a compliant shelf.
That is not reproducible today — `staffService` cannot fail and always synthesises 12 cells — which is
exactly why it is worth fixing before the wiring lands, not after.

## 3. Quick wins

| ID         | Finding                                                                                                   | Dimension      | Severity        | Effort |
| ---------- | --------------------------------------------------------------------------------------------------------- | -------------- | --------------- | ------ |
| A11Y-01    | Status colours 3.0–4.2:1 at 11–13 px; §2.2.1 replacement values exist and are unused                      | Accessibility  | High            | S      |
| DSYS-01    | Primary button fills use `#3F80EA` (3.83:1) instead of `DESIGN.md`'s `--primary-fill #3266BB` (5.59:1)    | Design system  | Medium          | S      |
| CONTENT-01 | Legend is five symbols and counts with no words (`✓9 ×0 !1 ?0 —2`)                                        | Content & copy | Medium          | S      |
| STATE-01   | Latent: once the real API replaces the mock, a failed cells query renders the "Kệ đạt chuẩn" success card | State coverage | Medium (latent) | S      |

## 4. Findings

### 4.1 Navigation & IA — 5 findings

#### NAV-01 · The screen never says where this shelf sits in the shift

|                |                                                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Navigation & IA (D2), Core task flows (D3)                                                                              |
| **Severity**   | High                                                                                                                    |
| **Confidence** | Observed (code + rendered)                                                                                              |
| **Effort**     | M                                                                                                                       |
| **Location**   | `analysis-screen.tsx:381–397` (bottom bar), `:29` (`shelfId` fallback), `:109–123` and `:383–396` (both `shiftId` uses) |

**Evidence.** The route receives `shiftId`, but the component only ever forwards it as a route param —
into the capture route from "Chụp lại" (`:109–123`) and into refill-run from the bottom CTA (`:383–396`).
Nothing here reads shift data, so the screen has no shelf list, no captured count and no position to show.
For a normal shift the only bottom action rendered is **"Mở lượt châm của ca (N ô)"**. The "Kệ tiếp (n/m)" affordance exists only inside the
`activeTask` branch (lines 306–322) — i.e. only for unannounced spot audits, never for a scheduled shift.
The rendered screenshot, which was reached from a capture, shows no shift name, no `n/m kệ`, no
"chụp kệ tiếp" — the header is `Kệ 4 · v3 (12/03)`, the footer is the refill CTA.

**Why it matters.** A staffer finishes shelf 2 of 5 and the screen offers to open a picking list. Nothing
tells them shelf 3 still has no photo, so the shift's capture record can end incomplete while the app
looks like it advanced. This is the "bị nhảy bước" the user reported: capture → analysis → _refill_,
with the remaining captures silently skipped.

**Superseded by NAV-04**, which carries this plus the two other mechanisms (capture-first primary action, and
the clean card naming the next shelf) needed to make a per-shelf refill list safe. Kept here because it is the
thinnest version of the fix: `shiftShelfIds(shift.shelves)` + `useStaffCapturedShelves()` are already imported
in this feature, and the spot-audit branch (lines 306–322) already renders exactly this pattern — porting it,
not inventing it.

#### NAV-02 · "N ô cần xử lý" is the third door to the same two actions

|                |                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------- |
| **Dimension**  | Navigation & IA (D2), Visual hierarchy (D9)                                                 |
| **Severity**   | High                                                                                        |
| **Confidence** | Observed (code + rendered)                                                                  |
| **Effort**     | M                                                                                           |
| **Location**   | `analysis-screen.tsx:178–292`; `cell-detail-sheet.tsx:51–73`; `analysis-screen.tsx:383–396` |

**Evidence.** With one issue cell the band renders one card containing `H1-C3 · Revive`,
`! Sắp hết (1/4)`, and three buttons: **"Châm & chụp After"**, **"Hết kho"**, **"Hệ thống nhận diện sai"**.
Every one of those is already reachable from the grid: tapping the amber cell opens `CellDetailSheet`
with **"Châm ô này"** and **"Hết kho"** (`cell-detail-sheet.tsx:51–73`). The aggregate action is the bottom
CTA. So `Châm & chụp After` (blue, inside the card) and `Mở lượt châm của ca` (blue, bottom bar) are two
primary-blue buttons ~400 px apart in the rendered shot, and they lead to **different** places — a camera
for one cell, versus the refill list.

**Why it matters.** The user has to read two buttons to know which one is "the" next step, and the answer
depends on a rule the UI never states. Picking the card button starts a one-cell restock; picking the bar
button starts the shift's picking run. Both look equally primary, both are correct in some context.
The band also buys nothing else — in the screenshot it ends at y≈1078 on a 1568 px screen, leaving ~300 px
(≈ a fifth of the viewport) of empty canvas before the CTA.

**Recommendation.** Keep the per-cell list for triage — it is genuinely faster than two taps per cell when
there are five issue cells — but make the band earn its place by adding what it can't do today:

- **≥2 issue cells:** keep the list, drop the per-card `Châm & chụp After` (the cell tap + bottom CTA cover it)
  and keep only the two non-destructive secondaries inline; or keep one button and make it the same action
  as the bottom CTA.
- **1 issue cell:** collapse to a single row — `1 ô cần xử lý · H1-C3 Revive` + `Xem` — and give the freed
  band to the shift strip from NAV-01.
  Bottom bar keeps exactly one primary. That is what the user asked for, and it is a smaller change than it sounds.

#### NAV-03 · Put the refill list on this screen, not behind a button

|                |                                                                                                                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Navigation & IA (D2), Data display (D11)                                                                                                                                                                                                  |
| **Severity**   | High (this is the requester's actual ask, and the data needs no backend)                                                                                                                                                                  |
| **Confidence** | Observed (code + rendered)                                                                                                                                                                                                                |
| **Effort**     | M                                                                                                                                                                                                                                         |
| **Location**   | `analysis-screen.tsx:178–292` (the band that would be replaced), `:381–397` (the CTA that would change); data source `buildRefillRun` (`packages/shared/src/utils/refill-run.ts:64`), already rendered by `refill-run-screen.tsx:111–167` |

**Evidence.** The refill list is a _derived view_, not stored state: `getRefillRun(shiftId)` reads the shift's
shelf ids plus the captured cells and returns `pickRows` (one row per SKU: `totalNeeded`, and per location
`shelf`, `pos`, `facing`, `neededCount`) and `shelfRows` (per-shelf counts). `refill-run-screen.tsx` already
renders exactly what the requester describes — `Cần lấy: {totalNeeded} món` and chips
`Kệ 4 · H1-C3 (thiếu 3, hiện 1)` — one screen and one tap away. So the content exists; the question is only
whether it belongs on the shelf screen.

**Why it matters.** The screen shows the _smallest_ version of the answer (one cell, `1/4`, no quantity) and
hides the useful one behind a button. The button does carry a number — `Mở lượt châm của ca (1 ô)` — but the
number is **wrong for its destination**: `issueCells.length` counts _this shelf's_ issue cells, while the
screen it opens lists **every captured shelf in the shift**. The two coincide at "1" in the rendered shot and
diverge the moment a second shelf is captured, so the label promises a scope it does not open. On top of
that, nothing tells the reader what is in the list (product names) or how much to carry. A staffer standing
at the shelf has to leave the result they just produced, and come back, to learn "Revive, 3 chai". That is
the "thấy được cần lấy gì" gap, and it is a navigation cost paid on every shelf, every shift.

**Scope trap — the one real risk.** The grid is **one shelf** (`Kệ 4`); the refill run is **the whole shift**
and _excludes uncaptured shelves_ (`buildRefillRun` filters on `capturedShelves`). The visible CTA count is
shelf-scoped (`analysis-screen.tsx:395`), so the same mismatch that makes the label wrong today would be
baked into the embedded list unless the heading states its scope. In the rendered shot both numbers read "1"
so they appear to agree; after three shelves are captured they will not — the list can show 12 cells while
the grid shows 1. Two ways to avoid the confusion, and the choice must be explicit in the UI:

1. **Shift list on the shelf screen** — heading `Lượt châm của ca · 4 kệ` (not "của kệ này"), rows grouped by
   product. Correct when the shift is the unit of work.
2. **This-shelf list only** — filter the run to `shelfId`, heading `Lượt châm Kệ 4 · 3 món`, plus a link
   `Cả ca (12 món)`. Correct when the screen's job is "finish this shelf".

**Decision (2026-12-12), revised — option 1, per shift.** A second constraint from the floor settles it
(NAV-05): a staffer goes to the backroom **once** per shift and carries enough for the whole shift. A
per-shelf list would invite a per-shelf trip, which is the expensive mistake. So the list is always
**shift-wide, grouped by product**, and the phase changes its _status_, not its scope:

| Phase              | List                                                                               | Bottom primary        |
| ------------------ | ---------------------------------------------------------------------------------- | --------------------- |
| Capturing (k/5 kệ) | `Tạm tính từ 2/5 kệ · 4 món` — same rows, muted, with `Chụp hết kệ để gộp đủ hàng` | `Chụp Kệ 5 (3/5)`     |
| All captured       | `Đủ hàng cho ca · 7 món` — bolded                                                  | `Đi lấy hàng (7 món)` |
| Picking done       | `Châm theo kệ: Kệ 1 (4) · Kệ 4 (3)`                                                | `Châm Kệ 1`           |

The shelf screen keeps showing this shift-wide list rather than its own because the basket is packed once;
the shelf strip (NAV-04) makes the wider scope unmistakable, and the current shelf's cells are marked inside
each row (`Revive 7 · Kệ 1 (3) · Kệ 4 (4)`).

**Recommendation.** Replace the issue band with that list, keep it collapsed to 3 rows with `Xem tất cả (N)`
so a 20-item run doesn't push the CTA off-screen,
and keep grouping **by product** rather than by cell — the job is "go and get it", so one line per SKU
(`Revive · 3 chai · H1-C3`) beats one card per cell. Consequences that come with it — one of them is a trap:

- The "1 ô cần xử lý" block is a single row of this list, so it goes (NAV-02).
- The bottom CTA follows the ladder in the decision table above — `Chụp Kệ 5 (3/5)` while shelves remain,
  then `Đi lấy hàng (7 món)`, then `Châm Kệ 1` — and never becomes a second entry point to the same list.
- **Do not delete the band before relocating "Hệ thống nhận diện sai".** The band is the _only_ place that
  action exists (`analysis-screen.tsx:232–288`, with its free-text reason field). `CellDetailSheet` has just
  **two** actions — "Châm ô này" and "Hết kho" (`cell-detail-sheet.tsx:50–74`) — so deleting the band removes
  the floor's only feedback channel into the model, which §6 rates as a deliberate, load-bearing friction.
  Move it into the sheet in the same change (the sheet already prints "Độ tin cậy AI", so the context is
  there), and carry the low-confidence variant with it: a cell with low confidence should offer
  **"Sửa & chụp After"** instead of "Châm & chụp After", as the band does today.
- A regular shift should still show `Kệ 4 · 2/5 kệ đã chụp` — in the header (NAV-04), not the band.

#### NAV-04 · Make "I finished the shift" impossible to believe wrongly

|                |                                                                                         |
| -------------- | --------------------------------------------------------------------------------------- |
| **Dimension**  | Navigation & IA (D2), Core task flows (D3)                                              |
| **Severity**   | High — this is what makes NAV-03's narrower scope safe                                  |
| **Confidence** | Observed (code + rendered)                                                              |
| **Effort**     | M                                                                                       |
| **Location**   | `analysis-screen.tsx:159–176` (clean card), `:296–397` (bottom bar), `:96–124` (header) |

**Evidence.** For a normal shift, two things are true on this screen today: the header shows only
`Kệ 4 · v3 (12/03)` — no position in the shift — and the bottom bar offers the refill CTA regardless of how
many shelves are still uncaptured (`:381–397`). So a staffer who captures shelf 1 of 5 sees a clean,
finished-looking screen whose primary action is picking, not capture. The shift's capture progress is
computed and available (`computeDynamicShift` renders `progress: "2/5 kệ chụp"`, already shown on the shifts
list) but never reaches this screen.

**Correction — the routing is already right, the naming is not.** The clean card _does_ forward `shiftId`
(`:163–175`), and the capture screen filters to that shift's shelves and auto-selects
`shelves.find(s => !isShelfCaptured(s))` (`capture-screen.tsx:127–134`). So the next screen already knows
which shelf is next; the staffer facing "Chụp kệ tiếp" does not. The defect in mechanism 3 is therefore a
**label**, not wiring — and it is mislabelled in a visible way: if Kệ 3 is already captured, the button will
open **Kệ 5**, not the shelf after the current one.

**Why it matters.** NAV-03 puts one shelf's refill list on a screen reached mid-shift. Without an always-on
statement of where the loop is, "this list is everything I have to do" is a reasonable reading — and the
shelf's own completeness (all cells `ok`) reads as the shift's completeness. The cost is an incomplete
capture record that no screen ever asked to finish.

**Recommendation — three mechanisms, cheapest first.**

1. **Position, always visible.** Header becomes `Kệ 4 · v3 · 2/5 kệ` plus a shelf strip under it: five chips,
   `✓` captured · `●` current · `○` pending, tap = capture that shelf. No new data.
2. **Capture is the primary action while any shelf is uncaptured.** Bottom bar: primary
   `Chụp Kệ 5 (3/5)`; secondary `Đi lấy hàng (còn 3 kệ)`, **disabled** with the reason inline. Picking becomes
   the primary only when the last shelf is captured (`Đi lấy hàng (7 món)`, NAV-05) — never a per-shelf
   `Bắt đầu châm Kệ 4`, which would recreate the second backroom trip.
3. **The clean card should name the shelf the button will open** — a copy change plus one derived value, no
   routing work: `Kệ 4 đạt chuẩn` + `Còn 3 kệ chưa chụp (Kệ 3, Kệ 5)` + button **`Chụp Kệ 5`**. Reuse the same
   first-uncaptured-shelf rule the capture screen already applies, so the label and the destination cannot
   disagree. (Today's `Chụp kệ tiếp` + `shiftId` lands on the right shelf, so this is minutes of work, not a
   mechanism.)

4. **Leave-guard — accepted (2026-12-12), and it must not trap anyone.** Leaving with shelves uncaptured
   shows `Còn 3 kệ chưa chụp (Kệ 3, Kệ 4, Kệ 5)` with `Chụp tiếp` / `Để sau`; **`Để sau` always exits**, and
   exit saves state rather than losing it. Exactly **three** exits exist on this screen and all three need
   the guard — `analysis/[captureId]` is a sibling of `(tabs)` in the root `Stack` (`(app)/_layout.tsx:17–39`),
   so there is no tab bar here to switch to: (a) the header ← button, (b) the Android hardware back button,
   (c) the stack's edge-swipe gesture. Missing any one of them makes the guard decorative.

#### NAV-05 · The picking list can be opened before the shift is captured — that is what costs a second backroom trip

|                |                                                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3), Navigation & IA (D2)                                                                                                   |
| **Severity**   | High                                                                                                                                         |
| **Confidence** | Observed (code + rendered)                                                                                                                   |
| **Effort**     | M                                                                                                                                            |
| **Location**   | `analysis-screen.tsx:381–397` (CTA shows at any capture count); `refill-run-screen.tsx:102–110` (only blocks when **zero** shelves captured) |

**Evidence.** The refill CTA appears as soon as this shelf has one issue cell, with no regard to how many
shelves in the shift are captured; the refill screen only refuses when `capturedCount === 0` and otherwise
shows `Đã chụp 2/5 kệ` while offering the full picking list for those two shelves. So the app actively
supports "capture shelf 1 → go to the backroom → capture shelf 2 → go to the backroom". The aggregation needs
no new data — `buildRefillRun` already sums `totalNeeded` per SKU across shelves and already sorts shelves
naturally (`Kệ 2` before `Kệ 10`, covered by `refill-run.test.ts:70`).

**Why it matters.** Walking to the backroom is the most expensive action in the shift: it leaves the aisle,
costs minutes, and a second trip usually means the first basket was short. Pick order is also the moment the
two jobs separate — one basket for the shift, one pass down all the shelves. Any UI that lets picking start
on partial data silently doubles that cost, and nothing on screen warns that more shelves are coming.

**Recommendation.** The gate in (1) is the hard rule and the requester has confirmed it: capture completion is
what enforces one backroom trip per shift, so the picking list is shown but unusable until then.

1. **Gate the picking action on capture completion.** While any shelf is uncaptured the primary action is
   `Chụp Kệ 5 (3/5)`; the picking button stays visible but reads `Đi lấy hàng (còn 3 kệ)` and is disabled with
   the reason inline: `Chụp hết 5 kệ để gộp đủ hàng — đi kho 1 lần`.
2. **Aggregate by product, one row per SKU**, quantity = sum across the shift, locations as chips
   (`Revive · 7 chai · Kệ 1 (3) · Kệ 4 (4)`). This is the basket; per-shelf grouping is not the picking view.
3. **Second pass, by shelf, in walking order.** After picking, the same screen flips to `Châm theo kệ` with
   shelves in natural order — the existing queue already builds from `shelfRows` in that order, so the fill
   pass is one loop over shelves, not a per-shelf visit chain.
4. **A picked state that survives the walk, persisted.** The basket needs a "đã lấy" tick per SKU, otherwise a
   missed SKU is discovered at the shelf, which is the second trip again. Lowest-cost version: check rows off
   in the list; no new screen. It **must persist outside the screen** — the leave-guard deliberately allows
   exit (NAV-04.4), so an in-memory tick set is lost on the way to the backroom and the walk restarts blind.
   Captured shelves and cell statuses already live in the store and survive; the tick set is the one new thing
   to persist, keyed by shift + SKU.

### 4.2 State coverage & feedback — 2 findings

#### STATE-01 · Latent: once the real API lands, a failed cells request renders as "Kệ đạt chuẩn"

|                |                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | State coverage (D7), Error prevention (D6)                                                                             |
| **Severity**   | Medium — latent (today unreachable; becomes High the day the staff service stops being the mock)                       |
| **Confidence** | Observed (code); **not observable in the current build**                                                               |
| **Effort**     | S                                                                                                                      |
| **Location**   | `analysis-screen.tsx:51` (`cellsQuery.data ?? []`), `:159` (success-card condition); trigger: `staff-service.ts:95–97` |

**Evidence.** `const cells = cellsQuery.data ?? []` and the success branch is
`!cellsQuery.isLoading && issueCells.length === 0`. There is no `isError` / `isFetching` guard anywhere in
the component — the only states handled are `isLoading` (skeleton, line 139) and success.

**Three states that look identical, and only one of them is "this shelf is fine" — do not conflate them:**

| State                               | Today                                                                                                  | What the screen would show         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| Shelf genuinely compliant           | reachable                                                                                              | **"Kệ đạt chuẩn"** — correct       |
| Mock returns no cells for the shelf | **not reachable** — `ensureShelfCells` (`staff-store.ts:66–70`) always synthesises 12 cells for any id | 12 cells, normal grid              |
| Cells request fails                 | **not reachable** — `staffService` never rejects                                                       | **"Kệ đạt chuẩn"** — false success |

So this is not a mock-data gap and not a real-backend behaviour observed today: it is a missing branch
whose false-positive output is the _worst possible_ one, sitting behind a one-line change
(`staff-service.ts:95`) that the team has already flagged as upcoming.

**Why it matters.** The one message this screen must never send falsely is "this shelf is fine". The day
the service is wired, one weak-signal aisle turns a failed fetch into a compliant shelf plus a one-tap route
to skip it, and the staffer has no way to tell the two apart. Closing it now is a guard on a branch that
doesn't exist yet; closing it later is a production incident on the record that the whole product exists to
produce.

**Recommendation.** Gate the success card on `cellsQuery.isSuccess` and add an error branch:
title `Không đọc được ô của kệ`, body `Kiểm tra kết nối rồi thử lại. Kệ này chưa được chấm.`,
primary `Thử lại` → `cellsQuery.refetch()`. Never show `Kệ đạt chuẩn` without a successful response.

#### STATE-02 · Two "chưa đọc" cells have no way out of that state

|                |                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------- |
| **Dimension**  | State coverage (D7), Content & copy (D8)                                                           |
| **Severity**   | Medium                                                                                             |
| **Confidence** | Observed (code); manager-side consequence Inferred                                                 |
| **Effort**     | M                                                                                                  |
| **Location**   | `analysis-screen.tsx:19` (`ACTIONABLE_STATUSES`), `:52`, `:381–397`; `cell-detail-sheet.tsx:50–74` |

**Evidence.** `ACTIONABLE_STATUSES` is `{empty, wrong, low}`; `unchecked` is excluded from `issueCells`,
from the issue list and from the bottom CTA count. The rendered shot shows `—2` in the legend and two grey
cells (`H3-C3`, `H3-C4`, facing `—`). Tapping one opens `CellDetailSheet`, whose only actions are
**"Châm ô này"** and **"Hết kho"** — neither resolves "the AI could not read this cell". The only recovery
is the header's **"Chụp lại"**, which re-captures the whole shelf.

**Why it matters.** The screen tells the staffer that 2 cells are unread and then offers no action for them,
while the shift workflow treats the shelf as finished. Whoever is supposed to review low-information cells
gets no signal here, and the staffer gets a dead end that reads as "not my job" — or as a bug.

**Recommendation.** Either make `unchecked` actionable (`Chụp lại ô này` → after-camera for that cell), or
state the handoff explicitly under the legend: `2 ô chưa đọc — quản lý sẽ kiểm tra`. Pick one; silently
dropping them from every count is what makes the screen feel incomplete.

### 4.3 Accessibility — 1 finding

#### A11Y-01 · The status numbers sit at 3.0–4.2:1 at 11–13 px

|                |                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility (D12), Design system (D10)                                                                               |
| **Severity**   | High                                                                                                                   |
| **Confidence** | Observed (code + computed)                                                                                             |
| **Effort**     | S                                                                                                                      |
| **Location**   | `status-meta.ts:10–35`; `shelf-grid.tsx:60–65,110–113` (11.5 px on tint); `analysis-screen.tsx:146–154` (legend 13 px) |

**Evidence.** Ratios computed from the source values, cell tints alpha-composited over the `#202634` canvas
(`contrast-check.py`):

| Status text          | On `#293042` card | On its own cell tint | Threshold |
| -------------------- | ----------------- | -------------------- | --------- |
| `#D9534F` (Trống)    | 3.32:1            | 3.08:1               | 4.5       |
| `#1F9BCF` (Sai SKU)  | 4.17:1            | 3.69:1               | 4.5       |
| `#7F838E` (Chưa đọc) | 3.47:1            | 3.15:1               | 4.5       |
| `#CC8B37` (Sắp hết)  | 4.58:1            | 4.00:1               | 4.5       |
| `#4BBF73` (Đủ hàng)  | 5.64:1            | 4.88:1               | 4.5       |

Four of five fail. These are the exact strings the screen exists for: the facing count in each grid cell
(`1/4`, `4/4`, `—`) and the legend counts (`×0 !1 ?0 —2`).

**Why it matters.** Staff read this at arm's length in bright store lighting, one-handed, with the phone
possibly in a case. The two lowest-contrast colours are the ones that mean _something is wrong_ — inverted
from the priority the user actually has. Like DSYS-01, the values that fix this are already written in
`DESIGN.md §2.2.1`; the blocker is that `apps/mobile/AGENTS.md:43` still names the unconverted palette
(see the conflict note in DSYS-01).

**Recommendation.** Apply the values already decided in `DESIGN.md §2.2.1` (`#D97E7A`, `#699BCF`, `#94989B`)
and note that §2.2.1 itself records danger/info text as still 4.20/4.03 on an 8% tint — for a 11.5 px number
on a 20% tint that is not enough, so either lighten the tint to 8% or drop the tint entirely for grid cells
and keep the colour on the symbol only (the symbol already carries the state redundantly).

### 4.4 Content & microcopy — 1 finding

#### CONTENT-01 · The legend is a cipher, not a legend

|                |                                                       |
| -------------- | ----------------------------------------------------- |
| **Dimension**  | Content & copy (D8), Visual hierarchy (D9)            |
| **Severity**   | Medium                                                |
| **Confidence** | Observed (rendered + code)                            |
| **Effort**     | S                                                     |
| **Location**   | `analysis-screen.tsx:145–155`; `status-meta.ts:10–35` |

**Evidence.** The rendered legend reads `✓9  ×0  !1  ?0  —2`. Only `visual.symbol` and the count are
rendered (`<Text>{visual.symbol}{countByStatus(status)}</Text>`); `visual.label` ("Đủ hàng", "Trống",
"Sắp hết", "Sai SKU", "Chưa đọc") exists in `status-meta.ts` and is used everywhere else — the issue card,
the cell detail sheet — but not in the legend.

**Why it matters.** `?0` reads as "no unknowns" and actually means "no wrong SKU"; `—2` reads as "2 missing"
and actually means "2 the AI couldn't read". A first-week staffer has to reverse-engineer the mapping from
the grid, and the two glyphs that are most confusable are the two that matter least and most respectively.

**Recommendation.** Two lines per item (`✓` over `9 · Đủ hàng`) or one line `9 đủ · 0 trống · 1 sắp hết ·
0 sai SKU · 2 chưa đọc`. Also swap the wrong-SKU glyph: `?` conventionally means unknown, which is exactly
what `—` means here.

### 4.5 Data display — 1 finding

#### DATA-01 · The card shows `1/4` where the staffer needs "lấy 3"

|                |                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Data display (D11)                                                                                                                     |
| **Severity**   | Medium                                                                                                                                 |
| **Confidence** | Observed (rendered + code)                                                                                                             |
| **Effort**     | S                                                                                                                                      |
| **Location**   | `analysis-screen.tsx:190–192` (`({cell.facing})`); `refill-run-screen.tsx:123,128` (`computeNeededCount` already used in this feature) |

**Evidence.** The issue card renders `! Sắp hết (1/4)`, and the grid cell renders the same `1/4` as its
bottom line. The refill list computes and prints the actionable number — `Cần lấy: {row.totalNeeded} món`
and `thiếu {loc.neededCount}` — but that number never reaches this screen, even though `computeNeededCount`
is imported and used elsewhere in the feature.

**Why it matters.** Standing in the aisle, `1/4` requires knowing the cell's minimum facing to convert into
"how many do I carry". The user has to open the refill list to answer the only question they have. That is
the "không thấy được cần lấy gì" half of the complaint, and it costs one number that already exists.

**Recommendation.** Card line becomes `! Sắp hết · còn 1/4, cần lấy 3`; grid cell keeps the ratio (space is
tight) and gains nothing. Do not add a second badge — extend the existing status line.

### 4.6 Design system — 1 finding

#### DSYS-01 · Primary button fills ignore the repo's own contrast override

|                |                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Design system consistency (D10), Accessibility (D12)                                                                                                    |
| **Severity**   | Medium                                                                                                                                                  |
| **Confidence** | Observed (code + computed)                                                                                                                              |
| **Effort**     | S                                                                                                                                                       |
| **Location**   | `analysis-screen.tsx:582–589` (`fillBtn`), `:627–637` (`primaryCta`), `:686–696` (`reasonConfirm`); `cell-detail-sheet.tsx:64,121`; `DESIGN.md:126,132` |

**Evidence.** Every filled button in this screen uses `backgroundColor: "#3F80EA"` with white 13.5–15 px
text → **3.83:1** (computed). `DESIGN.md §2.2.1` states: `--primary-fill: #3266BB` (5.59:1) for button
backgrounds with white text, and keeps `#3F80EA` only for "link, viền, icon, thanh tiến trình".

**Why it matters.** The mobile app uses the unsolved fill in **20 places across 12 files** (3 in this screen:
`:586`, `:631`, `:689`; `grep "backgroundColor: \"#3F80EA\""` over `apps/mobile/src`), so today every primary
action in the staff app is under AA. The fix is one token, not a redesign — but see the conflict note below,
because it is a spec conflict first.

**Recommendation.** Add the fill token to the mobile theme (`#3266BB`) and use it for `backgroundColor` on
filled buttons only; leave `#3F80EA` on borders, icons and text links (e.g. the header "Chụp lại" is _text_
on canvas — that one is 3.95:1 and also fails as text).

**Conflict to resolve, not a plain violation.** `apps/mobile/AGENTS.md:43` still instructs
"`#3F80EA` primary … `#7F838E` text", while root `DESIGN.md:121` says its §2.2.1 overrides **replace** table
2.2 for repo UI. Two repo-level specs disagree, so the fix is not "change 20 call sites to `#3266BB`" —
it is one line in `apps/mobile/AGENTS.md:43` pointing at §2.2.1, then the token. Resolve the spec before
touching the code, otherwise a fixer appears to break the mobile guide.

## 5. Prioritized backlog

| #   | ID                | What to do                                                                                                                                                                               | Severity        | Effort | Why it's here                                                                                                  |
| --- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| 1   | NAV-03 + NAV-05   | Replace the issue band with the shift's picking list (one row per product, summed quantity, cell chips), collapsed to 3 rows; keep it visible but disabled until every shelf is captured | High            | M      | The requester's ask plus the one-backroom-trip constraint; data and sort order already exist                   |
| 2   | NAV-04            | Header position + shelf strip, capture as the primary CTA until the last shelf is captured, and the clean card names the next shelf                                                      | High            | M      | Keeps the screen pointing at the next capture, so the shift-wide list cannot be mistaken for "all done"        |
| 3   | A11Y-01 + DSYS-01 | Apply §2.2.1 colours to status text and button fills                                                                                                                                     | High            | S      | One token change; makes the numbers readable in-store (settle the `apps/mobile/AGENTS.md:43` conflict first)   |
| 4   | NAV-02            | Delete the issue band once NAV-03 lands — **but only after moving "Hệ thống nhận diện sai" (+ reason) and the "Sửa & chụp After" low-confidence variant into `CellDetailSheet`**         | High            | M      | It is now one row of the refill list; deleting it as-is would silently drop the only floor→model feedback path |
| 5   | CONTENT-01        | Word the legend; rename the wrong-SKU glyph                                                                                                                                              | Medium          | S      | `?0` currently means the opposite of what it reads as                                                          |
| 6   | DATA-01           | Absorbed by NAV-03 — the list carries `cần lấy N` per row; do it there, not on a card that is being deleted                                                                              | Medium          | S      | The only number the staffer acts on; no separate fix needed                                                    |
| 7   | STATE-02          | Give `unchecked` cells an action or an explicit handoff line                                                                                                                             | Medium          | M      | Two dead-end cells per shelf is a routine state, not an edge case                                              |
| 8   | STATE-01          | Gate "Kệ đạt chuẩn" on `isSuccess`; add an error + retry branch                                                                                                                          | Medium (latent) | S      | Not a live defect today — do it in the same PR that swaps `staffService` for `apiClient`, not later            |

Ordering note: NAV-03 and NAV-02 are the same edit — the band is replaced, not restructured — so they land
together, and NAV-01 shrinks to a header line in the same pass. Doing them separately means moving the same
pixels twice.
STATE-01 is last _because it cannot happen yet_, not because it matters least: it must land in the same PR
that replaces `staffService` with `apiClient` (`staff-service.ts:95`), since after that swap it is the
screen's worst possible lie.

## 6. What's working, and what I left alone

**What's working.** The grid is the strongest element on the screen and should survive any redesign: four
columns that match the physical shelf, `pos` + SKU + facing + symbol in a 68 px card, and status carried
three ways at once (border, tint, glyph) so it reads without relying on colour alone. `CellDetailSheet`
is a clean, single-purpose drill-down. And the "Kệ đạt chuẩn" card — icon, one line, one green CTA — is
exactly the right shape for a success terminal state, and the grid's 12-cell rendering is not affected by
the mock-data question at all; the card only needs a success gate once the real API is in.

**What I left alone, and why.**

- **Grid density and 68 px cells** — deliberate: it mirrors the shelf and fits 12 cells above the fold on a
  390 dp screen. I couldn't name a cost.
- **The header's "Chụp lại"** — a real escape hatch for a bad photo, correctly separated from the primary flow.
- **The bottom-bar pattern itself** — thumb-reachable, always one primary; the problem is what's in it, not the pattern.
- **`Hệ thống nhận diện sai` with a free-text reason** — looks heavy-handed at first, but it is the only
  feedback channel from the floor into the model, so the friction is buying something. It also exists in
  exactly one place today, so NAV-03 must **move** it into the cell sheet, never delete it with the band.

## 7. Open questions

- **The floating blue gear at the top-right of the screenshot** covers the right end of the header, where
  "Chụp lại" sits (`Ch|` is visible). I could not find it in `analysis-screen.tsx` or `src/app/_layout.tsx`.
  **Hypothesis:** a dev-only overlay (Expo dev menu / debug FAB). If it ships, it is a Blocker — an overlay
  covering a screen control — and needs a ticket today. Can someone confirm from a release build?
- **Is this screen ever reached without `shiftId`?** Free capture from "Chụp nhanh" (`shifts-screen.tsx:58–72`)
  passes no shift. If so, the NAV-01 shift strip needs a defined absence state (`Chụp tự do`), and the refill
  CTA's meaning changes.
- **Should `unchecked` cells appear in the shift's refill list?** `refill-run-screen.tsx` counts only cells
  with a computable shortage; if managers expect unread cells in the run, the gap is in the service layer,
  not the screen — out of scope here, but it would change STATE-02's recommendation.
- **How many cells does a typical shelf have in production?** The 12-cell mock makes the issue band look
  redundant. At 30 cells the per-cell list may be the right primary surface, which would flip NAV-02.
- **Is the shift or the shelf the unit of work?** NAV-03 picks "shift" (the list spans all captured shelves
  in the ca). If staff actually work shelf-by-shelf and never pick across shelves, option 2 in NAV-03 is
  the better fit — that answer changes the heading, the filter and the CTA label.

## Appendix — evidence log

```
SEEN
  analysis screen, rendered    723x1568 (≈390x844 dp), dark, Kệ 4, 1 low / 2 unchecked / 9 ok   2026-12-12
  analysis-screen.tsx:1-702    code
  shelf-grid.tsx:1-114         code
  cell-detail-sheet.tsx:1-134  code
  status-meta.ts:1-35          code (colours measured via contrast-check.py)
  refill-run-screen.tsx:1-183  code, for the CTA's destination
  shifts-screen.tsx:1-300      code, to confirm where shift context does exist
  DESIGN.md:98-136             design system + contrast overrides

NOT SEEN
  iOS / real device           no device access
  error & offline states      not rendered; graded from code
  other staff screens         read for context only, not judged
  accessibility tree / SR     not captured
  release build vs dev build  cannot tell from a paste
```
