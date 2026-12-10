import type { Thresholds } from "@retaileye/shared"
import { INITIAL_SHELVES, INITIAL_STORES, INITIAL_THRESHOLDS } from "./seed"

// Every seeded audit timestamp is written against this mock "today".
const SYSTEM_DATE = "12/03"

const STORE_BRAND_PREFIX = "Circle K"

interface ThresholdField {
  readonly key: keyof Thresholds
  readonly id: string
  readonly label: string
  readonly validationLabel: string
  readonly hint: string
  readonly min: number
  readonly max: number
}

function thresholdField(
  field: Omit<ThresholdField, "hint">,
  hintPrefix: string,
  percent = false,
): ThresholdField {
  return {
    ...field,
    hint: `${hintPrefix} (${field.min}–${field.max}${percent ? "%" : ""})`,
  }
}

/** Strip the chain brand so store names read as their branch label ("Q1"). */
function storeShortName(name: string): string {
  return name.replace(new RegExp(`^${STORE_BRAND_PREFIX}\\s+`, "i"), "").trim() || name
}

export const ADMIN_UI = {
  auditActor: "Admin",
  auditThresholdsTime: `${SYSTEM_DATE} 09:20`,
  bellTitle: "Thông báo hệ thống",
  chainWideStore: "Toàn chuỗi",
  defaultShelfSlots: String(INITIAL_SHELVES[0]!.slots),
  defaultShelfType: INITIAL_SHELVES[0]!.type,
  defaultUserStore: storeShortName(INITIAL_STORES[0]!.name),
  footerText: `Hệ thống · ${INITIAL_STORES.length} cửa hàng · ${SYSTEM_DATE}`,
  searchAriaLabel: "Tìm kiếm toàn cục",
  searchPlaceholder: "Tìm kiếm...",
  shelfCodePlaceholder: "Ví dụ: KE-Q1-04",
  shelfSlotsMax: 60,
  shelfSlotsMin: 1,
  skuBarcodePlaceholder: "Chưa quét",
  skuGroupPlaceholder: "Ví dụ: Nước tăng lực",
  skuNamePlaceholder: "Ví dụ: Red Bull 250ml",
  skuNoPhotoLabel: "Thiếu ảnh",
  skuPhotoLabel: "Đã có ảnh",
  skuUnknownBarcode: "—",
  storeAddressPlaceholder: "Ví dụ: 15 Nguyễn Thị Thập, Q7",
  storeBrandPrefix: STORE_BRAND_PREFIX,
  storeCodePlaceholder: "Ví dụ: CH-04",
  storeNamePlaceholder: "Ví dụ: Circle K Q7",
  thresholdDefaults: {
    maxDismissal: String(INITIAL_THRESHOLDS.maxDismissal),
    minConfidence: String(INITIAL_THRESHOLDS.minConfidence),
    minFacings: String(INITIAL_THRESHOLDS.minFacings),
    targetCoverage: String(INITIAL_THRESHOLDS.targetCoverage),
  } satisfies Record<keyof Thresholds, string>,
  thresholdFields: [
    thresholdField(
      {
        id: "thMinFacings",
        key: "minFacings",
        label: "Số lượng tối thiểu",
        max: 20,
        min: 1,
        validationLabel: "Số lượng tối thiểu",
      },
      "Số lượng tối thiểu/ô",
    ),
    thresholdField(
      {
        id: "thConfidence",
        key: "minConfidence",
        label: "Độ tin cậy tối thiểu (%)",
        max: 99,
        min: 50,
        validationLabel: "Độ tin cậy tối thiểu",
      },
      "Ngưỡng AI tự tin",
      true,
    ),
    thresholdField(
      {
        id: "thDismissal",
        key: "maxDismissal",
        label: "Tỷ lệ bỏ qua (%)",
        max: 50,
        min: 1,
        validationLabel: "Tỷ lệ bỏ qua tối đa",
      },
      "Ngưỡng cảnh báo tỷ lệ bỏ qua",
      true,
    ),
    thresholdField(
      {
        id: "thCoverage",
        key: "targetCoverage",
        label: "Độ phủ mục tiêu (%)",
        max: 100,
        min: 50,
        validationLabel: "Độ phủ mục tiêu",
      },
      "Độ phủ chụp ảnh toàn chuỗi",
      true,
    ),
  ] satisfies readonly ThresholdField[],
  userEmailPlaceholder: "f.do@circleK.vn",
  userInitial: "A",
  userNamePlaceholder: "Ví dụ: Đỗ Minh F",
  userTitle: "Quản trị hệ thống — System Admin",
}
