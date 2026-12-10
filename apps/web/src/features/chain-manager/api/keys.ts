export const chainManagerKeys = {
  all: ["chain-manager"] as const,
  compare: () => [...chainManagerKeys.all, "compare"] as const,
  shortage: () => [...chainManagerKeys.all, "shortage"] as const,
  stores: () => [...chainManagerKeys.all, "stores"] as const,
  shell: () => [...chainManagerKeys.all, "shell"] as const,
  spotAudit: () => [...chainManagerKeys.all, "spot-audit"] as const,
  quality: () => [...chainManagerKeys.all, "quality"] as const,
}
