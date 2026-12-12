import { Info } from "@phosphor-icons/react"
import type { ChainStore } from "@retaileye/shared"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useSaveTargetsMutation } from "../api/use-chain-mutations"
import { useChainCompareQuery } from "../api/use-chain-queries"
import type { ChainSearchParams } from "@/lib/route-search"
import { ChainBadge } from "./chain-badge"

function trustBadgeVariant(score: number | null): "success" | "warning" | "danger" | "muted" {
  if (score === null) return "muted"
  if (score >= 80) return "success"
  if (score >= 60) return "warning"
  return "danger"
}

export function ComparePage() {
  const navigate = useNavigate()
  const { data } = useChainCompareQuery()
  const saveTargets = useSaveTargetsMutation()

  const search = useRouterState({
    select: (s) => s.location.search as ChainSearchParams,
  })

  const targets = data.targets
  const stores = data.stores
  const osa4Weeks = data.osa4Weeks
  const ui = data.ui

  const [osaInput, setOsaInput] = useState(String(targets.osa))
  const [covInput, setCovInput] = useState(String(targets.coverage))
  const [disInput, setDisInput] = useState(String(targets.dismissal))
  const [trustStore, setTrustStore] = useState<ChainStore | null>(null)

  useEffect(() => {
    setOsaInput(String(targets.osa))
    setCovInput(String(targets.coverage))
    setDisInput(String(targets.dismissal))
  }, [targets.osa, targets.coverage, targets.dismissal])

  const scope = search.scope ?? "all"
  const q = (search.q ?? "").trim().toLowerCase()

  const visibleStores = stores.filter((st) => {
    if (scope !== "all" && st.id !== scope) return false
    if (q && !st.name.toLowerCase().includes(q)) return false
    return true
  })

  const openStoreDetail = (storeId: string) => {
    void navigate({
      to: "/chain/store-detail",
      search: (prev) => ({
        q: prev.q,
        scope: prev.scope,
        tab: prev.tab,
        store: storeId,
      }),
    })
  }

  const handleRowKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>, storeId: string) => {
    if (e.key !== "Enter" && e.key !== " ") return
    if ((e.target as HTMLElement).closest("button")) return
    e.preventDefault()
    openStoreDetail(storeId)
  }

  const handleTargetSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const osaVal = Number.parseFloat(osaInput)
    const covVal = Number.parseFloat(covInput)
    const disVal = Number.parseFloat(disInput)

    if (Number.isNaN(osaVal) || Number.isNaN(covVal) || Number.isNaN(disVal)) {
      toast.error("Vui lòng nhập giá trị chỉ tiêu hợp lệ.")
      return
    }

    saveTargets.mutate(
      { osa: osaVal, coverage: covVal, dismissal: disVal },
      {
        onSuccess: () => {
          toast.success(
            `Đã lưu chỉ tiêu chuỗi (OSA ≥ ${osaVal}%, Độ phủ ≥ ${covVal}%, Tỷ lệ bỏ qua ≤ ${disVal}%)`,
          )
        },
      },
    )
  }

  const targetTopPct = Math.max(0, Math.min(100, targets.osa))

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <ChainBadge label={ui.todayLabel} variant="info" />
          <span className="text-[11px] text-[#94989B]">
            Chỉ tiêu: OSA ≥ {targets.osa}% · Độ phủ ≥ {targets.coverage}% · Ca bỏ sót ≤{" "}
            {targets.missedPerWeek}/tuần · Tỷ lệ bỏ qua ≤ {targets.dismissal}%
          </span>
        </div>
        <span className="text-[11px] text-[#94989B]">{ui.dataScopeLabel}</span>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            OSA trung bình chuỗi
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {ui.avgOsaLabel}
          </span>
          <span className="text-[11px] font-medium text-success">
            Đạt chỉ tiêu (≥ {targets.osa}%)
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Độ phủ trung bình
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {ui.avgCoverageLabel}
          </span>
          <span className="text-[11px] font-medium text-info">Đo tách riêng khỏi OSA</span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Ca bỏ sót / tuần
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {targets.missedPerWeek}
          </span>
          <span className="text-[11px] font-medium text-[#94989B]">{ui.missedNote}</span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Tỷ lệ bác bỏ TB
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {ui.avgDismissalLabel}
          </span>
          <span className="text-[11px] font-medium text-warning">{ui.avgDismissalNote}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 rounded-[4px] border border-info/25 border-l-[3px] border-l-info bg-info/8 px-4 py-3 text-[13.2px] text-white">
        <Info className="shrink-0 text-info" aria-hidden="true" />
        <span>
          <strong>Lưu ý Độ phủ tách khỏi OSA:</strong> Cột <em>OSA</em> chỉ tính trên các ô đã
          chụp/đọc được, còn cột <em>Độ phủ</em> đo tỷ lệ ô được chụp trên tổng số ô. Ví dụ{" "}
          {ui.coverageExample?.storeName} đạt OSA {ui.coverageExample?.osaLabel} nhưng Độ phủ mới{" "}
          {ui.coverageExample?.coverageLabel} — cần kiểm tra độ phủ chụp trước khi kết luận đủ hàng.
        </span>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">{ui.compareHeading}</h2>
          <span className="text-[11px] text-[#94989B]">Bấm điểm Trust để xem 3 thành phần</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Cửa hàng
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  OSA
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Độ phủ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Ca bỏ sót/tuần
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tỷ lệ bỏ qua
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Điểm tin cậy
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleStores.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-[#94989B]">
                    Không có cửa hàng phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                visibleStores.map((st) => {
                  const osaPass = st.osa >= targets.osa
                  const covPass = st.coverage >= targets.coverage
                  const disPass = st.dismissal <= targets.dismissal
                  const missPass = st.missed <= targets.missedPerWeek

                  return (
                    <tr
                      key={st.id}
                      tabIndex={0}
                      role="button"
                      onClick={() => openStoreDetail(st.id)}
                      onKeyDown={(e) => handleRowKeyDown(e, st.id)}
                      className="cursor-pointer border-b border-border-subtle transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="p-3 text-[13.2px] font-medium text-white">{st.name}</td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">
                            {st.osa.toFixed(1).replace(".", ",")}%
                          </span>
                          <ChainBadge
                            label={osaPass ? "Đạt" : "Dưới chỉ tiêu"}
                            variant={osaPass ? "success" : "danger"}
                          />
                        </div>
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        <div className="flex items-center gap-2">
                          <span>{st.coverage.toFixed(1).replace(".", ",")}%</span>
                          <ChainBadge
                            label={covPass ? "Đạt" : "Dưới chỉ tiêu"}
                            variant={covPass ? "success" : "warning"}
                          />
                        </div>
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        {st.missed}{" "}
                        {missPass ? (
                          <span className="text-[#94989B]">(Đạt)</span>
                        ) : (
                          <span className="text-destructive">(Vượt)</span>
                        )}
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        <div className="flex items-center gap-2">
                          <span>{st.dismissal}%</span>
                          <ChainBadge
                            label={disPass ? "Đạt" : "Vượt ngưỡng"}
                            variant={disPass ? "muted" : "danger"}
                          />
                        </div>
                      </td>
                      <td className="p-3 text-[13.2px]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setTrustStore(st)
                          }}
                          className="cursor-pointer bg-transparent p-0"
                        >
                          <ChainBadge
                            label={st.trust === null ? "—" : `${st.trust}/100`}
                            variant={trustBadgeVariant(st.trust)}
                          />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Xu hướng OSA chuỗi 4 tuần gần nhất
            </h2>
            <ChainBadge label={`Chỉ tiêu ${targets.osa}%`} variant="warning" />
          </div>
          <div className="p-5">
            <div className="relative flex h-[200px] items-end gap-4 border-b border-border px-3 pt-6 pb-7">
              <div
                className="pointer-events-none absolute right-0 left-0 flex justify-end border-t border-dashed border-warning"
                style={{ bottom: `calc(28px + 145px * ${(targetTopPct / 100).toFixed(2)})` }}
              >
                <span className="-translate-y-1/2 bg-card px-1.5 text-[10.56px] text-warning">
                  Chỉ tiêu {targets.osa}%
                </span>
              </div>

              {osa4Weeks.map((w) => {
                const heightPx = Math.round((w.val / 100) * 145)
                const barColor = w.current
                  ? "bg-success"
                  : w.val < targets.osa
                    ? "bg-warning"
                    : "bg-primary-fill"
                return (
                  <div
                    key={w.label}
                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <span className="mb-1.5 text-[11px] font-medium text-white">
                      {w.val.toFixed(1).replace(".", ",")}%
                    </span>
                    <div
                      className={cn("w-[34px] rounded-t-[3px] transition-all", barColor)}
                      style={{ height: `${heightPx}px` }}
                    />
                    <span className="absolute -bottom-6 text-[11px] whitespace-nowrap text-[#94989B]">
                      {w.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Thiết lập chỉ tiêu chuỗi (CM-04)
            </h2>
            <span className="text-[11px] text-[#94989B]">Áp dụng cho toàn chuỗi</span>
          </div>
          <div className="p-5">
            <form noValidate onSubmit={handleTargetSubmit}>
              <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_auto] items-end gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="targetOsaInput"
                    className="text-[12px] font-medium text-foreground"
                  >
                    OSA tối thiểu (%)
                  </Label>
                  <Input
                    id="targetOsaInput"
                    type="number"
                    step="0.1"
                    min={50}
                    max={100}
                    value={osaInput}
                    onChange={(e) => setOsaInput(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="targetCovInput"
                    className="text-[12px] font-medium text-foreground"
                  >
                    Độ phủ tối thiểu (%)
                  </Label>
                  <Input
                    id="targetCovInput"
                    type="number"
                    step="0.1"
                    min={50}
                    max={100}
                    value={covInput}
                    onChange={(e) => setCovInput(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="targetDisInput"
                    className="text-[12px] font-medium text-foreground"
                  >
                    Tỷ lệ bỏ qua tối đa (%)
                  </Label>
                  <Input
                    id="targetDisInput"
                    type="number"
                    step="1"
                    min={1}
                    max={50}
                    value={disInput}
                    onChange={(e) => setDisInput(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="whitespace-nowrap">
                  Lưu chỉ tiêu
                </Button>
              </div>
            </form>
            <p className="mt-3.5 mb-0 text-[12px] text-[#94989B]">
              Thay đổi chỉ tiêu sẽ cập nhật ngay trạng thái <strong>Đạt / Dưới chỉ tiêu</strong>{" "}
              trên bảng so sánh và đường ngưỡng ở biểu đồ OSA.
            </p>
          </div>
        </div>
      </div>

      <Dialog open={trustStore !== null} onOpenChange={(open) => !open && setTrustStore(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Điểm tin cậy · {trustStore?.name}</DialogTitle>
          </DialogHeader>
          {trustStore ? (
            <div className="flex flex-col gap-2">
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Điểm tổng hợp</span>
                <span className="text-right font-medium text-white">
                  {trustStore.trust === null ? "—" : `${trustStore.trust} / 100`}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Chấm chéo khớp</span>
                <span className="text-right font-medium text-white">
                  {trustStore.trust === null
                    ? "Chưa đủ mẫu chấm chéo"
                    : trustStore.trust >= 80
                      ? "Khớp cao"
                      : "Có sai lệch"}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Tỷ lệ bác bỏ cảnh báo</span>
                <span className="text-right font-medium text-white">{trustStore.dismissal}%</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Ca bỏ sót / tuần</span>
                <span className="text-right font-medium text-white">{trustStore.missed} ca</span>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setTrustStore(null)}>
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
