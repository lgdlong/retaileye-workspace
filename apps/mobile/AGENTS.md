# AGENTS.md — Mobile App (`apps/mobile`)

Inherits all rules from root `AGENTS.md` and `DESIGN.md`.

## 1. Stack & Tooling

- **Runtime/Framework:** Expo SDK 58 (`expo@~58.1.2`), React Native (`0.88.2`), React (`19.3.0`), Expo Router (`~58.0.35`, `typedRoutes: true`, `reactCompiler: true`).
- **State & Validation:** `@tanstack/react-query`, `zod`, `@retaileye/shared`, `@retaileye/api-client`.
- **UI & Icons:** `lucide-react-native`, `react-native-svg`, `react-native-reanimated`, `react-native-gesture-handler`, `@expo/ui`.
- **Monorepo Metro Config:** `metro.config.js` configures `watchFolders` (monorepo root) and `nodeModulesPaths` (`apps/mobile/node_modules` + root `node_modules`). Do NOT remove these when editing Metro config.

## 2. Internal Architecture

```text
apps/mobile/src/
├── app/                     # Expo Router file-based routes — THIN wrappers only
│   ├── _layout.tsx          # RootLayout: QueryClientProvider (staleTime: 30s, retry: 1) + Stack
│   ├── (auth)/login.tsx     # Auth stack route
│   └── (app)/               # Authenticated app stack
│       ├── _layout.tsx
│       └── index.tsx
├── features/                # Domain modules — all business logic lives here
│   └── <feature>/
│       ├── api/             # TanStack Query hooks / mutations calling src/lib/api
│       ├── components/      # React Native feature components
│       ├── hooks/           # Feature-scoped hooks (when needed)
│       └── index.ts         # Public barrel — ONLY entry point allowed for cross-feature imports
├── lib/
│   └── api.ts               # apiClient (EXPO_PUBLIC_API_BASE_URL), authApi, token helpers
├── components/              # Shared cross-feature UI primitives (themed-text, themed-view, etc.)
├── constants/
│   └── theme.ts             # Theme constants
├── hooks/                   # Shared hooks (use-theme, use-color-scheme)
└── global.css               # Global styles
```

## 3. Strict Rules

- **Thin Routes:** `src/app/**` MUST only declare route layouts/screens, handle params/navigation guards, and render feature components from `src/features/<feature>`. Do NOT put API calls or domain logic in route files.
- **Feature Isolation:** Import another feature ONLY via its `index.ts` barrel. NEVER import internal files of another feature directly.
- **Zero Duplicate DTOs:** Import all Zod schemas and `z.infer` types from `@retaileye/shared`. NEVER define API request/response interfaces in `apps/mobile`.
- **API & Auth:** Route all HTTP requests through `apiClient` in `src/lib/api.ts` (uses `@retaileye/api-client` + `EXPO_PUBLIC_API_BASE_URL`). Note: token storage in `src/lib/api.ts` is currently in-memory (`inMemoryToken`); replace with secure persistent storage (e.g., `expo-secure-store`) before production auth.
- **UI & Typography (`DESIGN.md`):** Follow Dark Dashboard palette (`#202634` canvas, `#293042` surface, `#343A4B` elevated, `#3F80EA` primary, `#FFFFFF` / `#A9ACB3` / `#7F838E` text) and avoid heavy `700`/`800`/`900` weights on headings, cards, KPIs, or buttons.

## 4. Verification Commands

Run from `apps/mobile`:

- `bun run check` — `tsc --noEmit`
- `bun run lint` — `expo lint`
- `bun run start` — Start Metro bundler (`expo start`)
