# UX Audit — Bottom navigation, `apps/mobile` (Store Staff)

**Date:** 2026-12-11 · **Mode:** scoped audit (navigation shell + camera surfaces) · **Status:** report only, no code changed

## 0. Scope, platform, evidence

**Request.** Review the bottom nav of the staff mobile app, specifically: should it stay visible on
the camera? (User: "không nên lúc nào cũng hiện bottom nav, ngay cả khi mở camera lên cũng thấy kì kì.")

**Audited.** The tab shell (`(tabs)/_layout.tsx`), every route that renders inside or over it
(`capture`, `tasks`, `tasks/[taskId]`, `analysis/[captureId]`, `restock`), and the camera screens'
bottom control layout. Not audited: visual polish of each screen, data display, copy, auth.

**Platform.** Native mobile (Expo Router + React Navigation bottom tabs, iOS + Android).

**Evidence.** **Source code only** — no emulator, no device, no screenshot of the running app.
Every claim about what renders is therefore `Observed (code); rendering Inferred`. Contrast values
are `Observed (computed)` from the token hexes with `contrast-check.py`; they assume the values
reach the screen unmodified, which for a plain React Native style they do.

**Audience.** Store staff: non-technical, repeated daily use, one hand, under store lighting.
"SKU", "mã kệ", "châm hàng" are their working vocabulary — not jargon. Stakes are operational
(inventory accuracy, time per shift), not health/money; tone stays sober.

**Deliberate constraint, respected.** `plans/261211-1128-staff-mobile-app/plan.md` Phase 2 and the
earlier audit both lock "3 tab (`Ca`, `Chụp`, `Cần xử lý`)". The findings below audit that choice's
execution and name the cost of keeping it; they do not assume it was made carelessly.

---

## 1. The shell as built (NAV-A)

| Surface                 | In the tab shell?               | Tab bar visible? | Route file                       |
| ----------------------- | ------------------------------- | ---------------- | -------------------------------- |
| `Ca` (shifts)           | yes, tab                        | yes              | `(tabs)/index.tsx`               |
| `Chụp` (capture camera) | yes, tab                        | **yes**          | `(tabs)/capture.tsx`             |
| `Cần xử lý` (tasks)     | yes, tab                        | yes              | `(tabs)/tasks/index.tsx`         |
| Task detail             | inside `(tabs)/tasks` stack     | yes              | `(tabs)/tasks/[taskId].tsx`      |
| Analysis                | root stack, sibling of `(tabs)` | no               | `(app)/analysis/[captureId].tsx` |
| Restock camera          | root stack, `fullScreenModal`   | no               | `(app)/restock.tsx`              |

```text
(shifts) --FAB/shift card--> (tabs)/capture --upload--> (app)/analysis/[captureId]
                                    ^                        |         |
                        "Chụp lại"/"Chụp kệ tiếp"           |         +--"Châm tất cả"--> (app)/restock
                                    |                        +--back---------------------------> (tabs)
(tasks) --> (tabs)/tasks/[taskId] --"Châm ngay"--> (app)/restock
```

Entry points into capture, from code: FAB and shift card `router.push("/(app)/(tabs)/capture")`
(`shifts-screen.tsx:48-56`), analysis "Chụp lại" (`analysis-screen.tsx:70-76`) and "Chụp kệ tiếp"
(`:125`), plus the tab itself.

---

## 2. Executive summary

The instinct is right, and the code shows why: **`capture` is the only immersive screen in the app
that keeps the tab bar.** `restock` and `analysis` already cover it (root-stack modal/push). On
`capture`, the camera preview sits in a screen shrunk by `58 + insets.bottom`, the shutter is
padded for a home indicator the tab bar already owns, and the nav sits inside the thumb zone while
the user is aiming.

Fixing only that leaves a second problem visible: **`Chụp` is a verb in a nav bar of nouns** — an
action occupying a destination slot. That is why the middle tab behaves unlike the other two, and
why hiding the bar on that one tab would make it a tab you cannot leave by tapping the tab bar.
The smallest honest fix depends on which of those two things the team wants: keep 3 tabs (hide the
bar, accept the semantics) or make capture a modal action (2 destinations, no camera with chrome).

Two measured accessibility defects in the bar itself: both label colors fail AA
(3.47:1 and 3.44:1), and the active tab is signalled by hue alone.

---

## 3. Quick wins

| #   | Change                                                             | Finding | Effort |
| --- | ------------------------------------------------------------------ | ------- | ------ |
| Q1  | `tabBarStyle: { display: "none" }` for the `capture` route         | NAV-01  | S      |
| Q2  | Inactive label `#7F838E`→`#A9ACB3`, active label → `#FFFFFF`       | A11Y-01 | S      |
| Q3  | Stop adding `insets.bottom` in screens that live inside `(tabs)`   | PLAT-01 | S      |
| Q4  | Second active cue: filled icon or 2px indicator on the active item | NAV-03  | S      |

Q1 is a 3-line diff but buys the weakest of the three capture options — read NAV-02 before taking it.

---

## 4. Findings

### NAV-01 — The tab bar stays over the live camera

- **Dimension:** navigation & IA (touches platform conventions, layout)
- **Severity:** **High**
- **Confidence:** Observed (code); rendering Inferred
- **Location:** `apps/mobile/src/app/(app)/(tabs)/_layout.tsx:14-26`;
  `features/staff/components/capture-screen.tsx:161-225`
- **Evidence:** `CameraView` is `StyleSheet.absoluteFill` inside a tab screen; the tab bar is a
  sibling with `height: 58 + insets.bottom`, and no route anywhere sets `display: "none"`. By
  contrast, `restock` is a root-stack `fullScreenModal` (`(app)/_layout.tsx:20-26`) and `analysis`
  is a root-stack sibling of `(tabs)` — both hide the bar. Capture is the only one that does not.
  The capture screen then adds its own `paddingBottom: Math.max(insets.bottom, 16)` on top.
- **Why it matters:** On an iPhone with a home indicator the preview loses 58+34 = ~92px and the
  shutter sits another ~34px above the bar — ~126px of chrome and dead space under the frame guide.
  Worse, the shutter's thumb zone is now adjacent to the nav: a low reach during aiming lands on
  `Cần xử lý`, and tab blur releases the camera (`use-active-camera.ts:15-22`) and resets torch and
  open sheets (`capture-screen.tsx:56-63`). Coming back means re-aiming with the flash off. Nothing
  here is irreversible, but it is the core task and it happens every capture.
- **Recommendation:** Move capture out of tabs: `(app)/capture.tsx` with
  `presentation: "fullScreenModal"`, entered from the shift card/FAB and from analysis; the X calls
  `router.back()` and lands on the screen that opened it. If the IA must stay as-is this sprint,
  hide the bar for `capture` only (Q1) and accept a tab that hides its own bar while active.
- **Effort:** M (route moved) / S (hide only)

### A11Y-01 — Both tab-label states fail WCAG AA contrast

- **Dimension:** accessibility (touches design system)
- **Severity:** **High**
- **Confidence:** Observed (computed)
- **Location:** `(tabs)/_layout.tsx:12-13,22-25`
- **Evidence:** inactive `#7F838E` on `#293042` = **3.47:1**; active `#3F80EA` on `#293042` =
  **3.44:1**. Labels are 11.5px / weight 500 → normal text, AA requires 4.5:1. Both fail.
- **Why it matters:** The label is the only thing naming what each destination is; the icons are
  generic (clipboard, camera, checklist). Under store lighting and for the ~8% of men with a
  colour-vision deficiency, two hues of near-identical luminance at 3.4:1 read as the same grey.
- **Recommendation:** inactive → `#A9ACB3` (already a DESIGN.md body token, 5.79:1); active label →
  `#FFFFFF` (13.16:1) with blue kept for the icon, or lighten the tint to `#599AEA` (4.53:1) if the
  whole item should stay blue. No new colours outside the system.
- **Related:** `#7F838E` is DESIGN.md's muted text token and fails on `#293042`/`#202634` elsewhere
  too — a token-level fix is **out of scope** here and changes more than the tab bar. If it is done
  at token level, this finding is resolved for free.
- **Effort:** S

### NAV-02 — "Chụp" is an action in a bar of destinations

- **Dimension:** navigation & IA (labeling, shell)
- **Severity:** **Medium**
- **Confidence:** Observed (code)
- **Location:** `(tabs)/_layout.tsx:28-48`
- **Evidence:** Labels are `Ca` (place), `Chụp` (verb), `Cần xử lý` (list). The camera also exists
  as a modal surface (`restock`), i.e. the codebase already treats "open camera" as an action, not a
  place. When the tab loses focus the screen body is just `styles.cameraPaused` — an "active tab"
  showing a paused state.
- **Why it matters:** A bottom bar teaches "these are the places you can go". The middle item
  instead changes the app's mode, cannot be "left" by tapping its own tab, and its back semantics
  are not "close" (NAV-04). Users get a mental model that holds for two of three items.
- **Recommendation:** Choose one, explicitly:
  (a) drop the middle tab → `Ca` + `Cần xử lý`, camera opens as the `restock`-style modal from the
  shift card/FAB and from analysis (cleanest; matches iOS HIG / Material: bar = destinations);
  (b) keep 3 slots but make the middle one a custom `tabBarButton` that opens the modal — visual
  symmetry preserved, no tab state, no chrome over the camera;
  (c) keep the tab and hide the bar while it is focused (smallest diff, keeps the odd semantics).
- **Effort:** M (a/b) / S (c)

### NAV-03 — The active tab is indicated by colour only

- **Dimension:** accessibility / navigation (orientation)
- **Severity:** **Medium**
- **Confidence:** Observed (code)
- **Location:** `(tabs)/_layout.tsx:12-13`
- **Evidence:** Only `tabBarActiveTintColor`. Icon shape, size and `strokeWidth` are identical in
  both states; no indicator, no fill change. (React Navigation does add `accessibilityState`
  selected to screen readers, so this is a sighted-only defect.)
- **Why it matters:** WCAG 1.4.1. With both tints at ~3.4:1 (A11Y-01), the active item is also the
  harder pair to tell apart; "where am I" gets re-derived on every tab switch.
- **Recommendation:** Add one non-colour cue: filled icon on active (`lucide` ships filled
  variants), a 2–3px indicator bar above the active item, or label weight 500→600. One style only,
  applied to all three items.
- **Effort:** S

### PLAT-01 — Screens inside the tabs re-add `insets.bottom` the tab bar already owns

- **Dimension:** platform conventions / layout
- **Severity:** **Medium**
- **Confidence:** Observed (code); rendering Inferred
- **Location:** `capture-screen.tsx:225`, `task-detail-screen.tsx:93,125`
- **Evidence:** The tab bar reserves `58 + insets.bottom` and pads its own bottom with it
  (`(tabs)/_layout.tsx:18-19`). `capture` still pads `max(insets.bottom, 16)` and `task-detail`
  pads its action bar `max(insets.bottom, 12)` plus `+82` in scroll content.
- **Why it matters:** On a gesture-nav phone ~34px of dead band sits between the shutter (or the
  task CTA) and the tab bar, pushing the primary control up out of the comfortable thumb arc; on
  task detail you stack an action bar on top of the tab bar for ~92px + inset. On a small device
  that is a meaningful share of the visible list.
- **Recommendation:** One rule: screens **inside** `(tabs)` do not apply `insets.bottom` (the tab
  bar does); screens **outside** it (`analysis`, `restock`) do. Task detail keeps `insets.bottom`
  in exactly one place (the bottom action bar), and the content padding is computed from that bar's
  height, not a magic `+82`.
- **Effort:** S

### NAV-04 — "Đóng camera" (X) on a tab root has no defined destination

- **Dimension:** navigation / orientation
- **Severity:** **Low**
- **Confidence:** Observed (code); runtime behaviour Inferred
- **Location:** `capture-screen.tsx:175-182`
- **Evidence:** The X calls `router.back()`, but `capture.tsx` is a direct child of `Tabs` with no
  stack of its own, so there is no pushed screen to pop; the outcome is decided by the tab
  navigator's back behaviour, not by "close the camera". Entry paths differ: tapping the tab (no
  origin) vs `router.push` from a shift card (`shifts-screen.tsx:48-56`, which carries `shiftId`
  the user expects to return to).
- **Why it matters:** A control labelled "Đóng camera" that can land on a tab the user never came
  from undermines trust in back; if the team later adds capture params (shift, shelf), losing them
  on exit is a real cost.
- **Recommendation:** Moot if capture becomes a modal (NAV-01). If the tab stays: make the X's
  action explicit (`router.navigate("/(app)/(tabs)")`, label "Xong"), or keep an explicit
  `shiftId` return target.
- **Effort:** S

---

## 5. Prioritized backlog

| #   | Do                                                                 | Findings       | Effort | Why this order                                                                       |
| --- | ------------------------------------------------------------------ | -------------- | ------ | ------------------------------------------------------------------------------------ |
| 1   | Decide the IA: capture as modal action vs. tab with hidden bar     | NAV-02         | M      | Decides what #2 looks like; changing it after the fact costs another route migration |
| 2   | Move capture out of `(tabs)` (or hide the bar as the interim)      | NAV-01, NAV-04 | M / S  | Core path, every capture; also removes the double inset there                        |
| 3   | Fix tab label colours to AA                                        | A11Y-01        | S      | Two-line diff; every screen                                                          |
| 4   | Apply the inset ownership rule; de-stack task detail's bottom bars | PLAT-01        | S      | Core-path comfort, small diff                                                        |
| 5   | Add a second active-state cue                                      | NAV-03         | S      | Pairs with #3 (same file)                                                            |
| 6   | Define the capture close action                                    | NAV-04         | S      | Moot if #2 moves capture                                                             |

---

## 6. What's working, and what I left alone

**Working.** Real tab navigator (per-tab state is preserved, no reset on switch); `useActiveCamera`
releases the hardware on blur and background — correct for battery and for a store device
(PLAT-Z); `restock` and `analysis` already present without chrome; tab bar height and per-item
targets clear 44pt; icons are one family (`lucide`, `strokeWidth={2}`) and every control carries an
`accessibilityLabel`; no hamburger hiding primary destinations.

**Left alone, deliberately:**

- **Three tabs is not the defect.** 3 sits inside the mobile 3–5 range; the issue is what the
  middle item _is_, not how many there are.
- **Dark tab bar `#293042`** is DESIGN.md's surface token, not a dark pattern.
- **No notification bell / avatar in the bar** — utilities belong in the screen app bar, and putting
  them in the bar would be the defect.
- **No count badge on `Cần xử lý`** — plausible opportunity, but I have no evidence staff miss the
  tab because of it; not graded.
- **Tab bar always visible on `Ca` and `Cần xử lý`** — that is the bar doing its job.

---

## 7. Open questions

1. **IA:** does the team want 2 destinations + modal camera, 3 slots with a center action button, or
   the interim hidden-bar? This is the only decision blocking the rest.
2. **Capture params:** when entering capture from a shift card, must exit return to that shift
   (`shiftId`), or is landing on `Ca` acceptable?
3. **Live camera across tabs:** is there a reason to keep the camera running while the user checks
   `Cần xử lý` mid-capture? Today it is released on blur, which is the right default.
4. **Token fix:** is changing the muted `#7F838E` a DESIGN.md-level decision (affects all muted text)
   or a tab-bar-only override? Only the latter is in this audit's scope.
5. **Device check:** confirm the rendered tab-bar height and the actual back behaviour of the X on
   both iOS and Android — this report could not run the app.
