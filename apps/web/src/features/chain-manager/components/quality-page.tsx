import type { CrossCheckPhoto } from "@retaileye/shared"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useMarkMismatchMutation } from "../api/use-chain-mutations"
import { useChainQualityQuery } from "../api/use-chain-queries"
import { ChainBadge } from "./chain-badge"

function trustBadgeVariant(score: number): "success" | "warning" | "danger" {
  if (score >= 80) return "success"
  if (score >= 60) return "warning"
  return "danger"
}

function trustProgressClass(score: number): string {
  if (score >= 80) return "bg-success"
  if (score >= 60) return "bg-warning"
  return "bg-destructive"
}

function thumbCellClass(cell: "ok" | "warn" | "err"): string {
  if (cell === "ok") return "bg-success/35"
  if (cell === "warn") return "bg-warning/55"
  return "bg-destructive/65"
}

export function QualityPage() {
  const { data } = useChainQualityQuery()
  const markMismatch = useMarkMismatchMutation()

  const threshold = data.targets.dismissal
  const stores = data.stores
  const summary = data.crossCheckSummary
  const photos = data.crossCheckPhotos
  const dismissedAlerts = data.dismissedAlerts
  const ui = data.ui

  const overThresholdStores = stores.filter((st) => st.dismissal > threshold)
  const overHeaderLabel =
    overThresholdStores.length > 0
      ? `${overThresholdStores.map((s) => s.name).join(", ")} vượt ngưỡng`
      : "Tất cả đạt ngưỡng"

  const handleMarkMismatch = (photo: CrossCheckPhoto) => {
    markMismatch.mutate(photo.id, {
      onSuccess: (updated) => {
        if (updated) {
          toast.success(`Đã đánh dấu lệch cho ảnh tại ${photo.store} (${photo.slot})`)
        }
      },
    })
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
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Chấm chéo chất lượng ảnh tuần này
            </h2>
            <div className="flex items-center gap-2">
              <ChainBadge label={`${summary.total} ảnh`} variant="info" />
              <ChainBadge label={`${summary.match} ảnh khớp`} variant="success" />
              <ChainBadge label={`${summary.mismatch} ảnh lệch`} variant="danger" />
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
                    Ô
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Ảnh kệ
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Verdict
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {photos.map((p) => {
                  const isMismatch = p.verdict === "Lệch"
                  return (
                    <tr key={p.id} className="border-b border-border-subtle hover:bg-white/[0.02]">
                      <td className="p-3 text-[13.2px] font-medium text-white">{p.store}</td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        {p.slot} <span className="text-[#94989B]">({p.sku})</span>
                      </td>
                      <td className="p-3">
                        <div
                          className="grid w-[92px] grid-cols-3 gap-[2px] rounded-[3.2px] border border-border bg-background p-1"
                          title="Ảnh kệ thu nhỏ"
                        >
                          {p.thumbPattern.map((cell, idx) => (
                            <div
                              key={`${p.id}-${idx}`}
                              className={cn("h-[14px] rounded-[2px]", thumbCellClass(cell))}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-[13.2px]">
                        <ChainBadge label={p.verdict} variant={isMismatch ? "danger" : "success"} />
                      </td>
                      <td className="p-3 text-[13.2px]">
                        {isMismatch ? (
                          <span className="text-[11px] text-[#94989B]">Đã đánh dấu lệch</span>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-destructive/50 text-[#d97e7a] whitespace-nowrap hover:bg-destructive/15 hover:text-[#d97e7a]"
                            onClick={() => handleMarkMismatch(p)}
                          >
                            Đánh dấu lệch
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">{ui.trustHeading}</h2>
            <span className="text-[11px] text-[#94989B]">Thang 0–100</span>
          </div>
          <div className="flex flex-col gap-4 p-5">
            {stores.map((st) => (
              <div key={st.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <strong className="font-medium text-white">{st.name}</strong>
                  <ChainBadge label={`${st.trust}/100`} variant={trustBadgeVariant(st.trust)} />
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                  role="progressbar"
                  aria-valuenow={st.trust}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Điểm tin cậy ${st.name}`}
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      trustProgressClass(st.trust),
                    )}
                    style={{ width: `${st.trust}%` }}
                  />
                </div>
                <span className="text-[11px] text-[#94989B]">
                  Tỷ lệ bỏ qua {st.dismissal}% · Ca bỏ sót {st.missed}/tuần
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
