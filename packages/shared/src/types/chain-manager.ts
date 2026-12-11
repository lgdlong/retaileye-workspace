import type { z } from "zod"
import type {
  ChainScopeSchema,
  ChainStoreSchema,
  ChainTargetsSchema,
  CrossCheckPhotoSchema,
  CrossCheckSummarySchema,
  CrossCheckThumbCellSchema,
  CrossCheckVerdictSchema,
  HeatCellSchema,
  Osa4WeekPointSchema,
  RandomConfigSchema,
  RecurringZoneSchema,
  SpotAuditOverdueReasonSchema,
  SpotAuditSchema,
  SpotAuditStatusSchema,
  StoreShelfSchema,
  StoreSlotSchema,
  StoreSlotStatusSchema,
  TopSkuSchema,
} from "../schemas/chain-manager"

export type ChainScope = z.infer<typeof ChainScopeSchema>
export type ChainTargets = z.infer<typeof ChainTargetsSchema>
export type StoreSlotStatus = z.infer<typeof StoreSlotStatusSchema>
export type StoreSlot = z.infer<typeof StoreSlotSchema>
export type StoreShelf = z.infer<typeof StoreShelfSchema>
export type ChainStore = z.infer<typeof ChainStoreSchema>
export type Osa4WeekPoint = z.infer<typeof Osa4WeekPointSchema>
export type TopSku = z.infer<typeof TopSkuSchema>
export type RecurringZone = z.infer<typeof RecurringZoneSchema>
export type HeatCell = z.infer<typeof HeatCellSchema>
export type SpotAuditOverdueReason = z.infer<typeof SpotAuditOverdueReasonSchema>
export type SpotAuditStatus = z.infer<typeof SpotAuditStatusSchema>
export type SpotAudit = z.infer<typeof SpotAuditSchema>
export type RandomConfig = z.infer<typeof RandomConfigSchema>
export type CrossCheckVerdict = z.infer<typeof CrossCheckVerdictSchema>
export type CrossCheckThumbCell = z.infer<typeof CrossCheckThumbCellSchema>
export type CrossCheckPhoto = z.infer<typeof CrossCheckPhotoSchema>
export type CrossCheckSummary = z.infer<typeof CrossCheckSummarySchema>
