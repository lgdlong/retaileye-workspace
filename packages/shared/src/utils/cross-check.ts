import type { CrossCheckItem, CrossCheckMismatchReason, StoreTrustSnapshot } from "../types"

/** Tối thiểu số ô đã chấm (cộng dồn trong 4 đợt gần nhất) mới hiện Trust Score. */
export const MIN_TRUST_SAMPLE = 30

/** Số đợt gần nhất dùng để cộng dồn mẫu chấm chéo. */
export const TRUST_WINDOW_BATCHES = 4

export const CROSS_CHECK_REASONS: readonly CrossCheckMismatchReason[] = [
  "Chụp lại màn hình/ảnh in",
  "Đặt bao bì gần giống",
  "Che khuất ô",
  "Dismiss bừa",
  "AI đọc sai",
  "Ảnh mờ/ô không đọc được",
]

const STORE_FAULT_REASONS: Record<CrossCheckMismatchReason, boolean> = {
  "Chụp lại màn hình/ảnh in": true,
  "Đặt bao bì gần giống": true,
  "Che khuất ô": true,
  "Dismiss bừa": true,
  "AI đọc sai": false,
  "Ảnh mờ/ô không đọc được": false,
}

/** Chỉ lý do thuộc về cửa hàng mới trừ Trust Score; lỗi AI và khai báo trung thực thì không. */
export function isStoreFaultReason(reason: CrossCheckMismatchReason | null | undefined): boolean {
  return reason !== null && reason !== undefined && STORE_FAULT_REASONS[reason]
}

export function computeTrustSnapshot(
  storeId: string,
  items: readonly CrossCheckItem[],
): StoreTrustSnapshot {
  const scored = items.filter((item) => item.storeId === storeId && item.verdict !== "Chưa chấm")
  const sampleSize = scored.length
  const matchCount = scored.filter((item) => item.verdict === "Khớp").length
  const storeFaultCount = scored.filter((item) => isStoreFaultReason(item.mismatchReason)).length
  const storeFaultRate = sampleSize === 0 ? null : Math.round((storeFaultCount / sampleSize) * 100)
  return {
    storeId,
    sampleSize,
    matchCount,
    storeFaultCount,
    matchRate: sampleSize === 0 ? null : Math.round((matchCount / sampleSize) * 100),
    storeFaultRate,
    trustScore:
      sampleSize >= MIN_TRUST_SAMPLE && storeFaultRate !== null ? 100 - storeFaultRate : null,
  }
}
