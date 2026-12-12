import {
  CROSS_CHECK_REASONS,
  type ChainStore,
  type CrossCheckBatch,
  type CrossCheckItem,
  type CrossCheckMismatchReason,
  type StoreSlotStatus,
  type StoreTrustSnapshot,
  isStoreFaultReason,
  LOW_CONFIDENCE_THRESHOLD,
  MIN_TRUST_SAMPLE,
} from "@retaileye/shared"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  useCloseCrossCheckBatchMutation,
  useCreateCrossCheckBatchMutation,
  useScoreCrossCheckItemMutation,
} from "../api/use-chain-mutations"
import { useChainQualityQuery } from "../api/use-chain-queries"
import { formatDeadlineDisplay } from "../api/chain-store"
import { ChainBadge } from "./chain-badge"

function trustBadgeVariant(score: number | null): "success" | "warning" | "danger" | "muted" {
  if (score === null) return "muted"
  if (score >= 80) return "success"
  if (score >= 60) return "warning"
  return "danger"
}

function trustProgressClass(score: number): string {
  if (score >= 80) return "bg-success"
  if (score >= 60) return "bg-warning"
  return "bg-destructive"
}

const AI_STATE_LABEL: Record<StoreSlotStatus, string> = {
  ok: "Đủ",
  low: "Sắp hết",
  empty: "Trống",
  wrong: "Sai SKU",
  unchecked: "Không đọc được",
}

function cellClass(status: StoreSlotStatus): string {
  if (status === "ok") return "bg-success/35"
  if (status === "low") return "bg-warning/55"
  if (status === "unchecked") return "bg-secondary"
  return "bg-destructive/65"
}

function verdictVariant(verdict: CrossCheckItem["verdict"]): "muted" | "success" | "danger" {
  if (verdict === "Khớp") return "success"
  if (verdict === "Lệch") return "danger"
  return "muted"
}

function batchVariant(status: CrossCheckBatch["status"]): "info" | "success" | "danger" {
  if (status === "Hoàn tất") return "success"
  if (status === "Quá hạn") return "danger"
  return "info"
}

function StoreTrustRow({
  store,
  snapshot,
}: {
  store: ChainStore
  snapshot: StoreTrustSnapshot | undefined
}) {
  const score = snapshot?.trustScore ?? null
  const sampleSize = snapshot?.sampleSize ?? 0
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <strong className="font-medium text-white">{store.name}</strong>
        <ChainBadge
          label={score === null ? "—" : `${score}/100`}
          variant={trustBadgeVariant(score)}
        />
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={score ?? 0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Điểm tin cậy ${store.name}`}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all",
            score === null ? "bg-[#545968]" : trustProgressClass(score),
          )}
          style={{ width: `${score ?? 0}%` }}
        />
      </div>
      <span className="text-[11px] text-[#94989B]">
        Mẫu {sampleSize}/{MIN_TRUST_SAMPLE} ô · Khớp {snapshot?.matchRate ?? "—"}% · Lỗi cửa hàng{" "}
        {snapshot?.storeFaultCount ?? 0}
      </span>
      <span className="text-[11px] text-[#94989B]">
        Bỏ qua {store.dismissal}% · Ca bỏ sót {store.missed}/tuần
      </span>
    </div>
  )
}

export function QualityPage() {
  const { data } = useChainQualityQuery()
  const createBatch = useCreateCrossCheckBatchMutation()
  const scoreItem = useScoreCrossCheckItemMutation()
  const closeBatch = useCloseCrossCheckBatchMutation()
  const [reasonFor, setReasonFor] = useState<string | null>(null)

  const threshold = data.targets.dismissal
  const stores = data.stores
  const snapshots = data.snapshots
  const dismissedAlerts = data.dismissedAlerts
  const ui = data.ui
  const batch = data.batch
  const items = data.items
  const scoredItems = items.filter((item) => item.verdict !== "Chưa chấm").length
  const matchItems = items.filter((item) => item.verdict === "Khớp").length
  const mismatchItems = items.filter((item) => item.verdict === "Lệch").length
  const faultItems = items.filter(
    (item) => item.verdict === "Lệch" && isStoreFaultReason(item.mismatchReason),
  ).length
  const isBatchOpen = batch !== null && (batch.status === "Mở" || batch.status === "Đang chấm")

  const overThresholdStores = stores.filter((st) => st.dismissal > threshold)
  const overHeaderLabel =
    overThresholdStores.length > 0
      ? `${overThresholdStores.map((s) => s.name).join(", ")} vượt ngưỡng`
      : "Tất cả đạt ngưỡng"

  const handleCreate = () => {
    createBatch.mutate(undefined, {
      onSuccess: (created) => {
        if (!created) {
          toast.error("Đợt trước chưa đóng")
          return
        }
        toast.success(`Đã tạo đợt ${created.periodLabel} · ${created.totalItems} ô`)
      },
    })
  }

  const handleClose = () => {
    if (!batch) return
    closeBatch.mutate(batch.id, {
      onSuccess: (closed) => {
        if (!closed) {
          toast.error("Đợt đã đóng")
          return
        }
        toast.success(`Đã đóng đợt · ${closed.scoredItems}/${closed.totalItems} ô chấm`)
      },
    })
  }

  const handleScore = (
    item: CrossCheckItem,
    verdict: Exclude<CrossCheckItem["verdict"], "Chưa chấm">,
    reason: CrossCheckMismatchReason | null,
  ) => {
    scoreItem.mutate(
      { itemId: item.id, verdict, reason },
      {
        onSuccess: (updated) => {
          if (!updated) {
            toast.error("Đợt đã đóng hoặc quá hạn")
            return
          }
          setReasonFor(null)
          toast.success(
            verdict === "Khớp"
              ? `Đã chấm Khớp · ${item.slotCode}`
              : `Đã chấm Lệch · ${item.slotCode} (${reason})`,
          )
        },
      },
    )
  }

  return (
    <>
      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">
            Tỷ lệ bác bỏ cảnh báo theo cửa hàng (ngưỡng {threshold}%)
          </h2>
          <ChainBadge
            label={overHeaderLabel}
            variant={overThresholdStores.length > 0 ? "warning" : "success"}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Cửa hàng
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Bác bỏ / Tổng
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tỷ lệ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Lý do phổ biến
                </th>
              </tr>
            </thead>
            <tbody>
              {stores.map((st) => {
                const over = st.dismissal > threshold
                return (
                  <tr
                    key={st.id}
                    className={cn(
                      "border-b border-border-subtle transition-colors hover:bg-white/[0.02]",
                      over && "bg-warning/8",
                    )}
                  >
                    <td className="p-3 text-[13.2px] font-medium text-white">{st.name}</td>
                    <td className="p-3 text-[13.2px] text-foreground">{st.dismissCount}</td>
                    <td className="p-3 text-[13.2px]">
                      <div className="flex items-center gap-2">
                        <span className={cn("font-medium", over ? "text-warning" : "text-white")}>
                          {st.dismissal}%
                        </span>
                        <ChainBadge
                          label={over ? `Vượt ngưỡng ${threshold}%` : "Đạt"}
                          variant={over ? "danger" : "success"}
                        />
                      </div>
                    </td>
                    <td className="p-3 text-[13.2px] text-foreground">{st.dismissReason}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {dismissedAlerts.length > 0 ? (
          <div className="border-t border-border-subtle px-5 py-3">
            <p className="mb-2 text-[12px] font-medium text-white">
              Cảnh báo đã bác bỏ gần đây ({dismissedAlerts.length})
            </p>
            <div className="flex flex-col gap-1.5">
              {dismissedAlerts.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] bg-elevated/40 px-3 py-2 text-[12px]"
                >
                  <span className="font-medium text-white">
                    {item.shelf} · {item.slot} ({item.sku})
                  </span>
                  <span className="text-foreground">
                    Lý do: {item.resolutionReason || item.note} · {item.resolvedAt ?? item.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">Chấm chéo chất lượng ảnh</h2>
            <div className="flex flex-wrap items-center gap-2">
              {batch ? (
                <>
                  <ChainBadge label={batch.periodLabel} variant="muted" />
                  <ChainBadge label={batch.status} variant={batchVariant(batch.status)} />
                  <ChainBadge label={`${scoredItems}/${batch.totalItems} ô`} variant="info" />
                  <ChainBadge label={`${matchItems} khớp`} variant="success" />
                  <ChainBadge label={`${mismatchItems} lệch`} variant="danger" />
                  <ChainBadge
                    label={`${faultItems} lỗi cửa hàng`}
                    variant={faultItems > 0 ? "danger" : "muted"}
                  />
                  {isBatchOpen ? (
                    <Button type="button" size="sm" variant="outline" onClick={handleClose}>
                      Đóng đợt
                    </Button>
                  ) : (
                    <Button type="button" size="sm" onClick={handleCreate}>
                      Tạo đợt mới
                    </Button>
                  )}
                </>
              ) : (
                <Button type="button" size="sm" onClick={handleCreate}>
                  Tạo đợt chấm
                </Button>
              )}
            </div>
          </div>

          {batch ? (
            <p className="px-5 pt-3 text-[11px] text-[#94989B]">
              Hạn chấm {formatDeadlineDisplay(batch.deadlineAt)} · 12 ô/cửa hàng, ưu tiên ô AI đọc
              không chắc · chỉ lỗi thuộc về cửa hàng mới bị trừ điểm tin cậy
            </p>
          ) : null}

          <div className="overflow-x-auto">
            {batch ? (
              <table className="w-full border-collapse tabular-nums">
                <thead>
                  <tr>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Cửa hàng
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Ô
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Ảnh kệ
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      AI đọc
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Kết quả
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const lowConfidence = item.confidence < LOW_CONFIDENCE_THRESHOLD
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-border-subtle hover:bg-white/[0.02]"
                      >
                        <td className="p-3 text-[13.2px] font-medium text-white">
                          {item.storeName}
                        </td>
                        <td className="p-3 text-[13.2px] text-foreground">
                          {item.shelfName} · {item.slotCode}{" "}
                          <span className="text-[#94989B]">({item.sku})</span>
                        </td>
                        <td className="p-3">
                          <div
                            className="grid w-[92px] grid-cols-6 gap-[2px] rounded-[3.2px] border border-border bg-background p-1"
                            title={`Ảnh kệ ${item.shelfName} · ô đang chấm có viền`}
                          >
                            {item.photoCells.map((cell, idx) => (
                              <div
                                key={`${item.id}-${idx}`}
                                className={cn(
                                  "h-[10px] rounded-[1px]",
                                  cellClass(cell),
                                  idx === item.slotIdx && "ring-[1.5px] ring-white/80",
                                )}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="p-3 text-[13.2px]">
                          <span className="text-foreground">{AI_STATE_LABEL[item.aiState]}</span>
                          <span
                            className={cn(
                              "ml-1.5 text-[11px]",
                              lowConfidence ? "text-warning" : "text-[#94989B]",
                            )}
                          >
                            {item.confidence}%
                          </span>
                        </td>
                        <td className="p-3 text-[13.2px]">
                          <ChainBadge label={item.verdict} variant={verdictVariant(item.verdict)} />
                          {item.mismatchReason ? (
                            <div className="mt-1 text-[11px] text-[#94989B]">
                              {item.mismatchReason}
                            </div>
                          ) : null}
                        </td>
                        <td className="p-3 text-[13.2px]">
                          {isBatchOpen ? (
                            <div className="flex flex-col gap-1.5">
                              <div className="flex gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={item.verdict === "Khớp" ? "default" : "outline"}
                                  className="h-6 px-2 text-[11px]"
                                  onClick={() => handleScore(item, "Khớp", null)}
                                >
                                  Khớp
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={item.verdict === "Lệch" ? "destructive" : "outline"}
                                  className="h-6 px-2 text-[11px]"
                                  onClick={() => setReasonFor(item.id)}
                                >
                                  Lệch
                                </Button>
                              </div>
                              {reasonFor === item.id ? (
                                <select
                                  value={item.mismatchReason ?? ""}
                                  onChange={(event) =>
                                    handleScore(
                                      item,
                                      "Lệch",
                                      event.target.value as CrossCheckMismatchReason,
                                    )
                                  }
                                  aria-label={`Lý do lệch ${item.shelfName} ${item.slotCode}`}
                                  className="h-7 max-w-[210px] rounded-[4px] border border-border bg-elevated px-2 text-[11px] text-foreground"
                                >
                                  <option value="" disabled>
                                    Chọn lý do lệch
                                  </option>
                                  {CROSS_CHECK_REASONS.map((reason) => (
                                    <option key={reason} value={reason}>
                                      {reason}
                                    </option>
                                  ))}
                                </select>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#94989B]">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            ) : (
              <div className="px-5 py-8">
                <p className="m-0 text-center text-[12px] text-foreground">
                  Chưa có đợt chấm chéo. Mỗi đợt lấy 12 ô/cửa hàng, ưu tiên ô AI đọc không chắc; hạn
                  chấm 48 giờ.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">{ui.trustHeading}</h2>
            <span className="text-[11px] text-[#94989B]">Thang 0–100</span>
          </div>
          <div className="flex flex-col gap-4 p-5">
            {stores.map((st) => (
              <StoreTrustRow
                key={st.id}
                store={st}
                snapshot={snapshots.find((snap) => snap.storeId === st.id)}
              />
            ))}
            <p className="m-0 text-[11px] text-[#94989B]">
              Điểm = 100 − tỷ lệ ô lỗi thuộc về cửa hàng trên số ô đã chấm trong 4 đợt gần nhất. Lỗi
              AI và ô khai trung thực không bị trừ. Điểm chỉ cập nhật khi đóng đợt.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
