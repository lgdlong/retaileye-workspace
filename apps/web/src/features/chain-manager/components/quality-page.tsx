import {
  CROSS_CHECK_REASONS,
  type ChainStore,
  type CrossCheckBatch,
  type CrossCheckItem,
  type CrossCheckMismatchReason,
  type CrossCheckStoreClaim,
  type StoreSlotStatus,
  type StoreTrustSnapshot,
  isStoreFaultReason,
  LOW_CONFIDENCE_THRESHOLD,
  MIN_TRUST_SAMPLE,
} from "@retaileye/shared"
import { useRouterState } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { ShelfPhoto } from "@/components/shelf-photo"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { ChainSearchParams } from "@/lib/route-search"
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
  unchecked: "Không rõ",
}

const CLAIM_ACTION_LABEL: Record<CrossCheckStoreClaim["action"], string> = {
  confirm: "Đồng ý cảnh báo",
  dismiss: "Bỏ qua cảnh báo",
  complete: "Đã châm hàng",
}

/** Một sự kiện = một dòng: nhãn cột cố định, giá trị căn trái ngay sau nhãn. */
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[96px_1fr] items-start gap-2 text-[12px]">
      <dt className="text-[#A9ACB3]">{label}</dt>
      <dd className="m-0 text-white">{value}</dd>
    </div>
  )
}

const LEGEND = [
  { cls: "bg-success/35", label: "Đủ" },
  { cls: "bg-warning/55", label: "Sắp hết" },
  { cls: "bg-destructive/65", label: "Trống/Sai SKU" },
  { cls: "bg-secondary", label: "Không rõ" },
] as const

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

function batchVariant(
  status: CrossCheckBatch["status"],
): "info" | "success" | "warning" | "danger" {
  if (status === "Hoàn tất") return "success"
  if (status === "Quá hạn") return "danger"
  if (status === "Đóng sớm") return "warning"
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
          label={score === null ? `${sampleSize}/${MIN_TRUST_SAMPLE} ô mẫu` : `${score} điểm`}
          variant={score === null ? "muted" : trustBadgeVariant(score)}
        />
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-valuenow={score ?? Math.round(Math.min(1, sampleSize / MIN_TRUST_SAMPLE) * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={score === null ? `Mẫu chấm chéo ${store.name}` : `Điểm tin cậy ${store.name}`}
        aria-valuetext={
          score === null ? `${sampleSize}/${MIN_TRUST_SAMPLE} ô` : `${score}/100 điểm`
        }
      >
        <div
          className={cn(
            "h-full rounded-full transition-all",
            score === null ? "bg-[#545968]" : trustProgressClass(score),
          )}
          style={{
            width: `${score ?? Math.round(Math.min(1, sampleSize / MIN_TRUST_SAMPLE) * 100)}%`,
          }}
        />
      </div>
    </div>
  )
}

export function QualityPage() {
  const { data } = useChainQualityQuery()
  const createBatch = useCreateCrossCheckBatchMutation()
  const scoreItem = useScoreCrossCheckItemMutation()
  const closeBatch = useCloseCrossCheckBatchMutation()
  const [reasonFor, setReasonFor] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  // Keeps the scored item rendered while the sheet plays its exit animation.
  const [detailItem, setDetailItem] = useState<CrossCheckItem | null>(null)
  const [confirmClose, setConfirmClose] = useState(false)
  const [statusFilter, setStatusFilter] = useState<"all" | "todo" | "matched" | "mismatch">("all")
  const [pageSize, setPageSize] = useState("20")
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [perStoreInput, setPerStoreInput] = useState("12")
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [alertQuery, setAlertQuery] = useState("")

  const search = useRouterState({ select: (s) => s.location.search as ChainSearchParams })
  const scope = search.scope && search.scope !== "all" ? search.scope : null
  const query = (search.q ?? "").trim().toLowerCase()
  const matchesQuery = (...values: Array<string | null | undefined>) =>
    query.length === 0 || values.some((value) => (value ?? "").toLowerCase().includes(query))

  const threshold = data.targets.dismissal
  const stores = scope ? data.stores.filter((st) => st.id === scope) : data.stores
  const snapshots = scope ? data.snapshots.filter((snap) => snap.storeId === scope) : data.snapshots
  const alertSearch = alertQuery.trim().toLowerCase()
  const filteredAlerts = data.dismissedAlerts.filter(
    (alert) =>
      alertSearch.length === 0 ||
      [alert.shelf, alert.slot, alert.sku, alert.resolutionReason, alert.resolvedBy].some((value) =>
        (value ?? "").toLowerCase().includes(alertSearch),
      ),
  )
  const ui = data.ui
  const batch = data.batch
  const allItems = data.items
  const items = allItems.filter(
    (item) =>
      (!scope || item.storeId === scope) &&
      matchesQuery(item.storeName, item.shelfName, item.slotCode, item.sku),
  )
  // Chưa chấm lên trên, đã chấm xuống dưới; trong mỗi nhóm giữ thứ tự ưu tiên ban đầu.
  const sortedItems = [...items].sort(
    (a, b) => Number(a.verdict !== "Chưa chấm") - Number(b.verdict !== "Chưa chấm"),
  )
  const visibleItems = sortedItems.filter((item) => {
    if (statusFilter === "todo") return item.verdict === "Chưa chấm"
    if (statusFilter === "matched") return item.verdict === "Khớp"
    if (statusFilter === "mismatch") return item.verdict === "Lệch"
    return true
  })
  const size = Number(pageSize)
  const pageCount = Math.max(1, Math.ceil(visibleItems.length / size))
  const currentPage = Math.min(page, pageCount)
  const pagedItems = visibleItems.slice((currentPage - 1) * size, currentPage * size)
  const rangeStart = visibleItems.length === 0 ? 0 : (currentPage - 1) * size + 1
  const rangeEnd = Math.min(currentPage * size, visibleItems.length)
  const scoredItems = allItems.filter((item) => item.verdict !== "Chưa chấm").length
  const matchItems = allItems.filter((item) => item.verdict === "Khớp").length
  const mismatchItems = allItems.filter((item) => item.verdict === "Lệch").length
  const faultItems = allItems.filter(
    (item) => item.verdict === "Lệch" && isStoreFaultReason(item.mismatchReason),
  ).length
  const isBatchOpen = batch !== null && (batch.status === "Mở" || batch.status === "Đang chấm")
  const hoursLeft = batch
    ? Math.ceil((new Date(batch.deadlineAt).getTime() - Date.now()) / 3_600_000)
    : 0
  // Mã dòng ổn định theo thứ tự gốc của đợt, không đổi khi lọc theo cửa hàng/từ khoá.
  const itemCode = (itemId: string) => {
    const index = allItems.findIndex((item) => item.id === itemId)
    return `CC-${String(index + 1).padStart(2, "0")}`
  }

  const overThresholdStores = stores.filter((st) => st.dismissal > threshold)
  const overHeaderLabel =
    overThresholdStores.length > 0
      ? `${overThresholdStores.map((s) => s.name).join(", ")} vượt ngưỡng`
      : "Tất cả đạt ngưỡng"

  const maxPerStore = Math.max(
    1,
    Math.min(
      ...data.stores.map((st) => st.shelves.reduce((n, shelf) => n + shelf.slots.length, 0)),
    ),
  )
  const perStore = Math.min(maxPerStore, Math.max(1, Math.floor(Number(perStoreInput) || 12)))

  const handleCreate = () => {
    setCreateOpen(true)
  }

  const doCreate = () => {
    createBatch.mutate(
      { itemsPerStore: perStore },
      {
        onSuccess: (created) => {
          if (!created) {
            toast.error("Đợt trước chưa đóng")
            return
          }
          setCreateOpen(false)
          setStatusFilter("all")
          setPage(1)
          toast.success(`Đã tạo đợt ${created.periodLabel} · ${created.totalItems} ô`)
        },
      },
    )
  }

  const doClose = () => {
    if (!batch) return
    closeBatch.mutate(batch.id, {
      onSuccess: (closed) => {
        if (!closed) {
          toast.error("Đợt đã đóng")
          return
        }
        toast.success(
          `${closed.status === "Hoàn tất" ? "Đã đóng đợt" : "Đã đóng sớm"} · ${closed.scoredItems}/${closed.totalItems} ô chấm`,
        )
      },
    })
  }

  const handleClose = () => {
    if (!batch) return
    if (scoredItems < batch.totalItems) {
      setConfirmClose(true)
      return
    }
    doClose()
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
          setDetailOpen(false)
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
          <div className="flex items-center gap-2">
            <ChainBadge
              label={overHeaderLabel}
              variant={overThresholdStores.length > 0 ? "warning" : "success"}
            />
            {data.dismissedAlerts.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 px-2 text-[11px]"
                onClick={() => setAlertsOpen(true)}
              >
                Cảnh báo đã bác ({data.dismissedAlerts.length})
              </Button>
            ) : null}
          </div>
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
      </div>

      <div className="grid grid-cols-1 items-start gap-4 min-[1568px]:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">Chấm chéo chất lượng</h2>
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
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 pt-3 text-[11px] text-[#A9ACB3]">
              <span title="Ưu tiên: ô bị bác trước, rồi AI đọc không chắc">
                Hạn {formatDeadlineDisplay(batch.deadlineAt)} ·{" "}
                {hoursLeft > 0 ? `còn ${hoursLeft} giờ` : "đã hết hạn"}
              </span>
              {LEGEND.map((entry) => (
                <span key={entry.label} className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-block size-2.5 rounded-[2px] border border-white/25",
                      entry.cls,
                    )}
                  />
                  {entry.label}
                </span>
              ))}
            </div>
          ) : null}

          {batch ? (
            <div className="flex justify-end px-5 pb-2">
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value as typeof statusFilter)
                  setPage(1)
                }}
                aria-label="Lọc theo kết quả"
                className="h-7 rounded-[4px] border border-border bg-elevated px-2 text-[12px] text-foreground"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="todo">Chưa chấm</option>
                <option value="matched">Khớp</option>
                <option value="mismatch">Lệch</option>
              </select>
            </div>
          ) : null}

          <div className="overflow-x-auto">
            {batch ? (
              <table className="w-full border-collapse tabular-nums">
                <thead>
                  <tr>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Mã
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Cửa hàng
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Kệ
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Ô
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Sản phẩm
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Sơ đồ kệ
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Kết quả từ AI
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
                  {visibleItems.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-6 text-center text-[12px] text-[#A9ACB3]">
                        Không có ô nào khớp bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : null}
                  {pagedItems.map((item) => {
                    const lowConfidence = item.confidence < LOW_CONFIDENCE_THRESHOLD
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-border-subtle hover:bg-white/[0.02]"
                      >
                        <td className="p-3 font-mono text-[12px] whitespace-nowrap text-[#A9ACB3]">
                          {itemCode(item.id)}
                        </td>
                        <td className="p-3 text-[13.2px] font-medium text-white">
                          {item.storeName}
                        </td>
                        <td className="p-3 text-[13.2px] whitespace-nowrap text-foreground">
                          {item.shelfName}
                        </td>
                        <td className="p-3 text-[13.2px] whitespace-nowrap text-white">
                          {item.slotCode}
                        </td>
                        <td className="p-3 text-[13.2px] whitespace-nowrap text-foreground">
                          {item.sku}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => {
                              setDetailItem(item)
                              setDetailOpen(true)
                              setReasonFor(null)
                            }}
                            aria-label={`Mở chi tiết ô ${itemCode(item.id)} ${item.slotCode} ${item.shelfName}`}
                            className="grid w-[80px] cursor-pointer grid-cols-4 gap-[2px] rounded-[3.2px] border border-border bg-background p-1 hover:border-white/40"
                            title={`Sơ đồ kệ ${item.shelfName} · bấm để chấm chi tiết`}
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
                          </button>
                        </td>
                        <td className="p-3 text-[13.2px] whitespace-nowrap">
                          <span className="text-foreground">{AI_STATE_LABEL[item.aiState]}</span>
                          <span
                            className={cn(
                              "ml-1.5 text-[11px]",
                              lowConfidence ? "text-warning" : "text-[#A9ACB3]",
                            )}
                          >
                            {item.confidence}%
                          </span>
                        </td>
                        <td className="p-3 text-[13.2px]">
                          <ChainBadge label={item.verdict} variant={verdictVariant(item.verdict)} />
                          {item.mismatchReason ? (
                            <div className="mt-1 text-[11px] text-[#A9ACB3]">
                              {item.mismatchReason}
                            </div>
                          ) : null}
                        </td>
                        <td className="p-3 text-[13.2px]">
                          {isBatchOpen ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-6 px-2 text-[11px] whitespace-nowrap"
                              onClick={() => {
                                setDetailItem(item)
                                setDetailOpen(true)
                                setReasonFor(null)
                              }}
                            >
                              Xem chi tiết
                            </Button>
                          ) : (
                            <span className="text-[11px] text-[#A9ACB3]">—</span>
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
                  Chưa có đợt. Mặc định 12 ô/cửa hàng · hạn 48 giờ.
                </p>
              </div>
            )}
          </div>

          {batch ? (
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle px-5 py-2 text-[11px] text-[#A9ACB3]">
              <span className="tabular-nums">
                {rangeStart}–{rangeEnd} / {visibleItems.length}
              </span>
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(event.target.value)
                  setPage(1)
                }}
                aria-label="Số dòng mỗi trang"
                className="h-7 rounded-[4px] border border-border bg-elevated px-2 text-[12px] text-foreground"
              >
                <option value="10">10 dòng</option>
                <option value="20">20 dòng</option>
                <option value="50">50 dòng</option>
              </select>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 px-2"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Trước
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 px-2"
                disabled={currentPage >= pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                Sau
              </Button>
            </div>
          ) : null}
        </div>

        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2
              className="m-0 text-[13.2px] font-medium text-white"
              title="100 − tỷ lệ ô lỗi cửa hàng của 4 đợt gần nhất và đợt đang chấm; lỗi AI không trừ; cần 30 ô mới chấm điểm"
            >
              {ui.trustHeading}
            </h2>
            <span className="text-[11px] text-[#A9ACB3]">Cao = báo cáo đáng tin hơn</span>
          </div>
          <div className="flex flex-col gap-4 p-5">
            {stores.map((st) => (
              <StoreTrustRow
                key={st.id}
                store={st}
                snapshot={snapshots.find((snap) => snap.storeId === st.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-[420px] gap-3 border-border-subtle bg-card p-5">
          <DialogTitle className="text-[13.2px] font-medium text-white">
            Tạo đợt chấm chéo
          </DialogTitle>
          <DialogDescription className="text-[12px] text-foreground">
            Rút ngẫu nhiên ô từ ảnh chụp trong kỳ, ưu tiên ô bị bác bỏ.
          </DialogDescription>
          <div className="flex items-center justify-between gap-3 text-[12px] text-foreground">
            <label htmlFor="crossCheckPerStore">Số ô mỗi cửa hàng</label>
            <input
              id="crossCheckPerStore"
              type="number"
              min={1}
              max={maxPerStore}
              value={perStoreInput}
              onChange={(event) => {
                const raw = event.target.value
                setPerStoreInput(
                  raw === ""
                    ? ""
                    : String(Math.min(maxPerStore, Math.max(1, Math.floor(Number(raw) || 1)))),
                )
              }}
              className="h-8 w-20 appearance-none rounded-[4px] border border-border bg-elevated px-2 text-center text-[12px] text-foreground tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
          <p className="m-0 text-[11px] text-[#A9ACB3]">
            {data.stores.length} cửa hàng × {perStore} ô = {data.stores.length * perStore} ô · hạn
            48 giờ
          </p>
          <DialogFooter className="mt-2 flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setCreateOpen(false)}>
              Huỷ
            </Button>
            <Button type="button" size="sm" onClick={doCreate}>
              Tạo đợt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmClose} onOpenChange={setConfirmClose}>
        <DialogContent className="max-w-[420px] gap-3 border-border-subtle bg-card p-5">
          <DialogTitle className="text-[13.2px] font-medium text-white">
            Đóng đợt khi còn {batch ? batch.totalItems - scoredItems : 0} ô chưa chấm?
          </DialogTitle>
          <DialogDescription className="text-[12px] text-foreground">
            Không mở lại được. Ô còn lại không tính là bỏ sót.
          </DialogDescription>
          <DialogFooter className="mt-2 flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setConfirmClose(false)}
            >
              Chấm tiếp
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setConfirmClose(false)
                doClose()
              }}
            >
              Đóng sớm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={alertsOpen} onOpenChange={setAlertsOpen}>
        <SheetContent
          side="right"
          className="w-full gap-0 overflow-y-auto p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[460px]"
        >
          <div className="flex flex-col gap-3 p-5">
            <div>
              <SheetTitle>Cảnh báo đã bác bỏ ({data.dismissedAlerts.length})</SheetTitle>
              <SheetDescription className="mt-1">
                Danh sách đầy đủ · bấm một dòng để xem chi tiết
              </SheetDescription>
            </div>
            <input
              type="search"
              value={alertQuery}
              onChange={(event) => setAlertQuery(event.target.value)}
              placeholder="Tìm kệ, ô, SKU, lý do"
              aria-label="Tìm cảnh báo đã bác bỏ"
              className="h-8 w-full rounded-[4px] border border-border bg-elevated px-2 text-[12px] text-foreground placeholder:text-[#94989B]"
            />
            {filteredAlerts.length === 0 ? (
              <p className="m-0 py-6 text-center text-[12px] text-[#A9ACB3]">
                Không có cảnh báo nào khớp bộ lọc.
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {filteredAlerts.map((alert) => (
                  <details
                    key={alert.id}
                    className="rounded-[4px] bg-elevated/40 px-3 py-2 text-[12px]"
                  >
                    <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-white">
                        {alert.shelf} · {alert.slot} ({alert.sku})
                      </span>
                      <span className="text-[#A9ACB3]">
                        {alert.resolutionReason || alert.note} · {alert.resolvedAt ?? alert.time}
                      </span>
                    </summary>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11px]">
                      <dt className="text-[#A9ACB3]">Loại</dt>
                      <dd className="m-0 text-foreground">{alert.type}</dd>
                      <dt className="text-[#A9ACB3]">Người bác</dt>
                      <dd className="m-0 text-foreground">{alert.resolvedBy ?? "—"}</dd>
                      <dt className="text-[#A9ACB3]">Độ tin cậy</dt>
                      <dd className="m-0 text-foreground tabular-nums">{alert.confidence}%</dd>
                      <dt className="text-[#A9ACB3]">Ghi chú</dt>
                      <dd className="m-0 text-foreground">{alert.note}</dd>
                    </dl>
                  </details>
                ))}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <Sheet
        open={detailOpen}
        onOpenChange={(open) => {
          if (!open) {
            setDetailOpen(false)
            setReasonFor(null)
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full gap-0 overflow-y-auto p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[460px]"
        >
          {detailItem ? (
            <div className="flex flex-col gap-4 p-5">
              <div>
                <SheetTitle>
                  {detailItem.shelfName} · {detailItem.slotCode}
                </SheetTitle>
                <SheetDescription className="mt-1">
                  {itemCode(detailItem.id)} · {detailItem.storeName}
                </SheetDescription>
                <p className="m-0 mt-1 text-[12px] text-white">{detailItem.sku}</p>
              </div>

              {detailItem.beforeImageUrl ? (
                <img
                  src={detailItem.beforeImageUrl}
                  alt={`Ảnh before ${detailItem.shelfName} ${detailItem.slotCode}`}
                  className="w-full rounded-[4px] border border-border"
                />
              ) : (
                <div className="flex flex-col gap-1.5">
                  <ShelfPhoto
                    cells={detailItem.photoCells}
                    label={`Ảnh before mô phỏng ${detailItem.shelfName} · ${detailItem.storeName}`}
                  />
                  <span className="text-[11px] text-[#A9ACB3]">Ảnh before (mô phỏng)</span>
                </div>
              )}

              <div className="rounded-[4px] border border-border bg-background p-3">
                <span className="text-[11px] text-[#A9ACB3]">Sơ đồ kệ</span>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {detailItem.photoCells.map((cell, idx) => (
                    <div
                      key={`${detailItem.id}-detail-${idx}`}
                      className={cn(
                        "flex aspect-square flex-col items-center justify-center gap-1 rounded-[3px] text-[11px] text-white",
                        cellClass(cell),
                        idx === detailItem.slotIdx && "ring-2 ring-white",
                      )}
                    >
                      <span>{AI_STATE_LABEL[cell]}</span>
                      <span className="text-[10px]">
                        H{Math.floor(idx / 4) + 1}·C{(idx % 4) + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-[#A9ACB3]">Cửa hàng báo cáo</span>
                {detailItem.storeClaim ? (
                  <dl className="m-0 flex flex-col gap-1">
                    <InfoRow
                      label="Việc đã làm"
                      value={CLAIM_ACTION_LABEL[detailItem.storeClaim.action]}
                    />
                    <InfoRow
                      label="Trạng thái"
                      value={AI_STATE_LABEL[detailItem.storeClaim.state]}
                    />
                    {detailItem.storeClaim.reason ? (
                      <InfoRow label="Lý do" value={detailItem.storeClaim.reason} />
                    ) : null}
                    {detailItem.storeClaim.by ? (
                      <InfoRow label="Người xử lý" value={detailItem.storeClaim.by} />
                    ) : null}
                    {detailItem.storeClaim.at ? (
                      <InfoRow label="Thời gian" value={detailItem.storeClaim.at} />
                    ) : null}
                  </dl>
                ) : (
                  <span className="text-[12px] text-[#A9ACB3]">Không có dữ liệu báo cáo</span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-[#A9ACB3]">Kết quả từ AI</span>
                <dl className="m-0 flex flex-col gap-1">
                  <InfoRow label="Trạng thái" value={AI_STATE_LABEL[detailItem.aiState]} />
                  <InfoRow label="Độ tin cậy" value={`${detailItem.confidence}%`} />
                </dl>
              </div>

              <div className="sticky bottom-0 -mx-5 -mb-5 mt-2 border-t border-border-subtle bg-card px-5 py-3">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="text-[#A9ACB3]">Kết quả</span>
                      <ChainBadge
                        label={detailItem.verdict}
                        variant={verdictVariant(detailItem.verdict)}
                      />
                      {detailItem.mismatchReason ? (
                        <span className="text-[11px] text-[#A9ACB3]">
                          {detailItem.mismatchReason}
                        </span>
                      ) : null}
                    </div>
                    {isBatchOpen ? (
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={cn(
                            "border-success/60 text-success hover:bg-success/15 hover:text-success",
                            detailItem.verdict === "Khớp" && "bg-success/15",
                          )}
                          onClick={() => handleScore(detailItem, "Khớp", null)}
                        >
                          Khớp
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={cn(
                            "border-destructive/60 text-destructive hover:bg-destructive/15 hover:text-destructive",
                            detailItem.verdict === "Lệch" && "bg-destructive/15",
                          )}
                          onClick={() => setReasonFor(detailItem.id)}
                        >
                          Lệch
                        </Button>
                      </div>
                    ) : null}
                  </div>
                  {isBatchOpen && reasonFor === detailItem.id ? (
                    <select
                      value={detailItem.mismatchReason ?? ""}
                      onChange={(event) =>
                        handleScore(
                          detailItem,
                          "Lệch",
                          event.target.value as CrossCheckMismatchReason,
                        )
                      }
                      aria-label={`Lý do lệch ${detailItem.shelfName} ${detailItem.slotCode}`}
                      className="h-8 rounded-[4px] border border-border bg-elevated px-2 text-[12px] text-foreground"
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
                  {isBatchOpen ? null : (
                    <p className="m-0 text-[11px] text-[#A9ACB3]">
                      Đợt đã khoá, không sửa được kết quả.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  )
}
