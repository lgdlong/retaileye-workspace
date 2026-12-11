import { SPOT_AUDIT_QUERY_KEY } from "@/mock-data/spot-audit"

export const chainManagerKeys = {
  all: ["chain-manager"] as const,
  compare: () => [...chainManagerKeys.all, "compare"] as const,
  shortage: () => [...chainManagerKeys.all, "shortage"] as const,
  stores: () => [...chainManagerKeys.all, "stores"] as const,
  shell: () => [...chainManagerKeys.all, "shell"] as const,
  spotAudit: () => SPOT_AUDIT_QUERY_KEY,
  quality: () => [...chainManagerKeys.all, "quality"] as const,
}
