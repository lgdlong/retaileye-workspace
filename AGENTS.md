# AGENTS.md — RetailEye Workspace Engineering Guide

## SUPREME RULES

### Rule 1 – Questions ≠ Edit Commands

- **Questions, discussions, reviews, "what should we do":** Answer and propose solutions ONLY. Do NOT modify any file, code, UX, or rule.
- **Before any unrequested edit:** Present (1) what to change, (2) why, (3) exact content, and (4) risks, then wait for explicit user approval.
- **Forbidden:** Silent edits, "while I'm here" edits, or editing without user knowledge. Do NOT modify or delete this rule without explicit user permission.

### Rule 2 – Verify Instead of Asking

- **If verifiable locally** (read files, run commands, `git log`/`git diff`, check docs): Verify immediately. Do NOT ask the user.
- **Forbidden:** Claiming "not checked yet" for anything you can verify yourself.

### Rule 3 – Commit & Push

- **Before every commit:** Run `bun run fmt`, `bun run check`, and `bun run build`. If any command fails, STOP, report the error, and propose a fix — do NOT commit with failing checks.
- Use **Conventional Commits**, split into small logical units.
- **Forbidden:** `git push` without asking the user first (even after committing).

### Rule 4 – Session Start

- Run `git fetch origin` before starting any work.

### Rule 5 – Ponytail Ultra

- Run ponytail ultra (`https://github.com/DietrichGebert/ponytail`) for the entire session.

### Rule 6 – Browser Verification Uses `agent-browser`

- Any task that needs a browser (UI check, screenshot, DOM measurement, flow test): use the **`agent-browser` CLI** (skill `agent-browser`), NOT ad-hoc JS/Puppeteer scripts or `browser.eval`.
- Standard loop: `agent-browser set viewport 390 844` → `open <url>` → `wait --fn "…"` → `eval`/`snapshot`/`screenshot` → `close`.

---

This file is the authoritative engineering contract for AI agents working in `retaileye-workspace`.

## 1. Repository Map

```text
retaileye-workspace/
├── DESIGN.md                  # Authoritative UI, Color, Font & Font-Weight specification
├── AGENTS.md                  # Architecture, conventions & verification rules (this file)
├── apps/
│   ├── web/                   # React 19 + Vite + TanStack Router/Query/Table + Tailwind v4 + shadcn/ui
│   └── mobile/                # React Native Expo + Expo Router + TanStack Query
└── packages/
    ├── tsconfig/              # Shared strict TypeScript configs (base, react-web, expo)
    ├── shared/                # Single source of truth for Zod schemas, z.infer TS types & formatters
    └── api-client/            # Shared typed HTTP client with Zod runtime validation
```

### Nested Guides (Mandatory When Applicable)

- **[DESIGN.md](./DESIGN.md)** — Required before writing or modifying any UI component.
- **[apps/web/AGENTS.md](./apps/web/AGENTS.md)** — Required when working inside `apps/web/`.
- **[apps/mobile/AGENTS.md](./apps/mobile/AGENTS.md)** — Required when working inside `apps/mobile/`.

## 2. Standard Commands (Run from Root)

- `bun install` — Install workspace dependencies
- `bun run dev` — Start development servers via Turborepo
- `bun run check` — Typecheck all packages and apps
- `bun run test` — Run unit/component tests (Bun test / Vitest)
- `bun run test:ui --filter=web` — Run Playwright UI tests for web
- `bun run build` — Build all buildable workspaces
- `bun run fmt` — Format code with Bun's built-in formatter (`bunfig.toml`)
- `bun run fmt:check` — Verify formatting without modifying files

## 3. Enterprise Architecture & Module Boundaries

### Monorepo Dependency Direction

- `apps/*` MAY import from `packages/*` (`@retaileye/shared`, `@retaileye/api-client`, `@retaileye/tsconfig`).
- `packages/*` MUST NEVER import from `apps/*`.
- `packages/api-client` MAY import from `packages/shared`, never the reverse.

### Zod-First Data Contracts (Zero Duplicate DTOs)

- Every API request/response payload and domain model MUST be defined as a **Zod schema** in `packages/shared/src/schemas/`.
- TypeScript types MUST be inferred via `z.infer<typeof Schema>` and exported from `packages/shared/src/types/`.
- NEVER hand-write duplicate interface/type DTOs inside `apps/web` or `apps/mobile`.
- All API calls MUST go through `@retaileye/api-client` and be consumed via TanStack Query (`queryOptions` / `useMutation`).

### Feature-Based Architecture (Web & Mobile)

- **Thin Routes:** Files in `apps/web/src/routes/` and `apps/mobile/app/` are ONLY for route declarations, params parsing, auth guards, and rendering feature entry components. Do NOT put business logic, API calls, or complex state in route files.
- **Self-Contained Features:** All domain logic lives in `src/features/<feature-name>/` with subfolders `api/`, `components/`, `hooks/`, and a single public barrel `index.ts`.
- **Public API Rule:** A feature MUST NOT import internal files of another feature (e.g., `@/features/orders/components/OrderCard` is forbidden from outside `orders`). Always import from `@/features/<feature-name>` (`index.ts`).
- `apps/web/src/routeTree.gen.ts` is auto-generated by `@tanstack/router-plugin` — never edit it manually.

## 4. UI, Typography & Font-Weight Rules (`DESIGN.md`)

Read `DESIGN.md` before writing any UI component. Two tiers exist:

1. **Dashboard / App UI (Dark Theme):**
   - Font: `'Poppins'`
   - Canvas: `#202634` | Surface/Card/Sidebar: `#293042` | Elevated: `#343A4B`
   - Primary: `#3F80EA` | Success: `#4BBF73` | Info: `#1F9BCF` | Warning: `#CC8B37` | Danger: `#D9534F`
   - Text: `#FFFFFF` (headings/KPIs), `#A9ACB3` (body), `#7F838E` (muted), `#545968` (border)
   - **Font Weights (STRICT):**
     - Body, table cells (`td`), inputs, sidebar links: **`400` (`font-normal`)** at `13.2px` (`line-height: 1.625`)
     - Page titles (`h1` at `26.4px`), card headers, badges (`10.56px–11px`), buttons: **`500` (`font-medium`)**
     - Table column headers (`th`) ONLY: **`700` (`font-bold`)**
2. **Marketing / Landing UI (Light Theme):**
   - Font: `'Inter'`
   - Canvas: `#FFFFFF` | Tinted surface: `#F7FAFF` | Primary: `#3E6AC8` | Text: `#1E2022` (heading), `#677788` (body)
   - **Font Weights (STRICT):** Body `16px` at **`400`**, Headings `h1`/`h2` (`27.2px–28px`) at **`600` (`font-semibold`)**.

**CRITICAL BAN:** NEVER default to `font-bold` (`700`), `font-extrabold` (`800`), or `font-black` (`900`) on headings, KPI numbers, cards, or buttons. Heavy weights destroy the visual hierarchy defined in `DESIGN.md`.

## 5. Reports & Evidence

- **All reports** (UX audits, business analysis, investigations, research notes, and their evidence/screenshots) MUST be written under `docs/reports/` — never in `docs/` root, feature folders, or workspace root.
- Keep a report's evidence assets (screenshots, measurements) in a sibling `*-evidence/` folder next to the report.

## 6. Pre-Completion Verification Checklist

Before claiming any task complete, run from the workspace root:

```powershell
bun run check; if ($LASTEXITCODE -eq 0) { bun run test }; if ($LASTEXITCODE -eq 0) { bun run build --filter=web }; if ($LASTEXITCODE -eq 0) { bun run fmt:check }
```
