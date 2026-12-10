import type { ChainScope } from "@retaileye/shared"

export interface ChainSearchParams {
  q?: string
  scope?: ChainScope
  store?: string
  tab?: "send" | "config"
}

const VALID_SCOPES = new Set<string>(["all", "ck-q1", "ck-q3", "ck-td"])
const VALID_STORES = new Set<string>(["ck-q1", "ck-q3", "ck-td"])

export function validateChainSearch(search: Record<string, unknown>): ChainSearchParams {
  const q = typeof search.q === "string" && search.q.length > 0 ? search.q : undefined
  const scope =
    typeof search.scope === "string" && VALID_SCOPES.has(search.scope)
      ? (search.scope as ChainScope)
      : undefined
  const store =
    typeof search.store === "string" && VALID_STORES.has(search.store) ? search.store : undefined
  const tab = search.tab === "send" || search.tab === "config" ? search.tab : undefined

  return { q, scope, store, tab }
}
