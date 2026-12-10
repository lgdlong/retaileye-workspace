import type { HeatCell } from "@retaileye/shared"
import { useRouterState } from "@tanstack/react-router"
import { cn } from "@/lib/utils"
import { useChainShortageQuery } from "../api/use-chain-queries"
import type { ChainSearchParams } from "../lib/search"
import { ChainBadge } from "./chain-badge"

const MAX_SHORTAGE_COUNT = 9

const HEAT_LEVEL_CLASSES: Record<HeatCell["level"], string> = {
  0: "border-border-subtle bg-secondary text-[#94989B]",
  1: "border-info/35 bg-info/14 text-foreground",
  2: "border-warning/45 bg-warning/18 text-foreground",
  3: "border-2 border-destructive bg-destructive/22 text-foreground",
}

export function ShortagePage() {
  const { data } = useChainShortageQuery()
  const search = useRouterState({
    select: (s) => s.location.search as ChainSearchParams,
  })

  const topSkus = data?.topSkus ?? []
  const recurringZones = data?.recurringZones ?? []
  const topZoneHeat = data?.topZoneHeat ?? []

  const q = (search.q ?? "").trim().toLowerCase()
  const filteredSkus = topSkus.filter((item) => {
    if (!q) return true
    return item.name.toLowerCase().includes(q) || item.shelves.toLowerCase().includes(q)
  })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <ChainBadge label="7 ngày qua (06/03 – 12/03)" variant="info" />
          <span className="text-[11px] text-[#94989B]">Tổng hợp từ 3 cửa hàng Circle K</span>
        </div>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">Top SKU thiếu (7 ngày)</h2>
          <span className="text-[11px] text-[#94989B]">
            4 SKU trọng điểm · tỷ lệ theo số lần thiếu
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Mã SKU
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tên sản phẩm
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Số lần thiếu
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Phạm vi
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Kệ hay thiếu
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredSkus.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#94989B]">
                    Không tìm thấy SKU phù hợp.
                  </td>
                </tr>
              ) : (
                filteredSkus.map((item) => {
                  const pct = Math.round((item.count / MAX_SHORTAGE_COUNT) * 100)
                  return (
                    <tr
                      key={item.skuCode}
                      className="border-b border-border-subtle hover:bg-white/[0.02]"
                    >
                      <td className="p-3 font-mono text-[13.2px] text-[#94989B]">{item.skuCode}</td>
                      <td className="p-3 text-[13.2px] font-medium text-white">{item.name}</td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        <div className="flex items-center gap-2.5">
                          <span className="min-w-[44px] font-medium text-white">
                            {item.count} lần
                          </span>
                          <div className="h-2 max-w-[160px] flex-1 overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-primary-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">{item.storesAffected}</td>
                      <td className="p-3 text-[13.2px] text-foreground">{item.shelves}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">Vùng kệ tái diễn</h2>
            <ChainBadge label="Cần xử lý nguồn hàng / planogram" variant="warning" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse tabular-nums">
              <thead>
                <tr>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Vùng kệ
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    SKU chính
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Số lần
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Phân bố theo cửa hàng
                  </th>
                </tr>
              </thead>
              <tbody>
                {recurringZones.map((z) => (
                  <tr key={z.zone} className="border-b border-border-subtle hover:bg-white/[0.02]">
                    <td className="p-3 text-[13.2px] font-medium text-white">{z.zone}</td>
                    <td className="p-3 text-[13.2px] text-foreground">{z.sku}</td>
                    <td className="p-3 text-[13.2px]">
                      <ChainBadge label={`${z.total} lần`} variant="danger" />
                    </td>
                    <td className="p-3 text-[13.2px] text-foreground">{z.breakdown}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Bản đồ nhiệt 3x4 · Kệ 3 (mát)
            </h2>
            <ChainBadge label="Đỉnh: H2·C2 (5 lần)" variant="danger" />
          </div>
          <div className="p-5">
            <div className="grid grid-cols-4 gap-2">
              {topZoneHeat.map((cell) => (
                <div
                  key={cell.code}
                  className={cn(
                    "flex flex-col gap-0.5 rounded-[4px] border px-2 py-2.5 text-[11px]",
                    HEAT_LEVEL_CLASSES[cell.level],
                  )}
                >
                  <span>{cell.code}</span>
                  <strong className="font-medium text-white">{cell.count} lần</strong>
                </div>
              ))}
            </div>
            <div className="mt-3.5 flex flex-wrap items-center gap-4 text-[11px] text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-[2px] border border-border-subtle bg-secondary"
                  aria-hidden="true"
                />
                0 lần
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[2px] bg-info/40" aria-hidden="true" />1 lần
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[2px] bg-warning/50" aria-hidden="true" />2 lần
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[2px] bg-destructive" aria-hidden="true" />≥ 5 lần
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
