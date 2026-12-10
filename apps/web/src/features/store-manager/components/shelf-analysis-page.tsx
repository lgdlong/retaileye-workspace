import type { SlotStatus } from "@retaileye/shared"
import { Link } from "@tanstack/react-router"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useShelfAnalysisQuery } from "../api/use-manager-queries"
import { useAssignDialog } from "./assign-task-dialog"
import { StatusBadge } from "./status-badge"

const STATUS_LABEL_MAP: Record<SlotStatus, string> = {
  ok: "Đầy đủ",
  low: "Sắp hết",
  empty: "Trống",
  wrong: "Sai SKU",
  unchecked: "Chưa kiểm tra",
}

const STATUS_BORDER_MAP: Record<SlotStatus, string> = {
  ok: "border-l-[3px] border-l-success",
  low: "border-l-[3px] border-l-warning",
  empty: "border-l-[3px] border-l-destructive",
  wrong: "border-l-[3px] border-l-info",
  unchecked: "border-l-[3px] border-l-[#7F838E]",
}

const LEGEND_ITEMS = [
  { label: "Đầy đủ", color: "#4BBF73" },
  { label: "Sắp hết", color: "#CC8B37" },
  { label: "Trống", color: "#D9534F" },
  { label: "Sai SKU", color: "#1F9BCF" },
  { label: "Chưa kiểm tra", color: "#7F838E" },
] as const

export function ShelfAnalysisPage() {
  const { openAssign } = useAssignDialog()
  const { data } = useShelfAnalysisQuery()

  const { slotsByShelf, repeatErrors, shelves, defaultShelf, defaultSlot, avgResponseTime } = data
  const [selectedShelf, setSelectedShelf] = useState<string>(defaultShelf)
  const [selectedSlotCode, setSelectedSlotCode] = useState<string>(defaultSlot)

  const slots = slotsByShelf[selectedShelf] ?? []
  const selectedSlot = slots.find((s) => s.code === selectedSlotCode) ?? slots[0] ?? null

  const handleShelfChange = (nextShelf: string) => {
    setSelectedShelf(nextShelf)
    setSelectedSlotCode(slotsByShelf[nextShelf]?.[0]?.code ?? "")
  }

  const handleSlotKeyDown = (e: React.KeyboardEvent, code: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setSelectedSlotCode(code)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={selectedShelf} onValueChange={handleShelfChange}>
            <SelectTrigger aria-label="Chọn kệ" className="w-[160px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {shelves.map((shelf) => (
                <SelectItem key={shelf} value={shelf}>
                  {shelf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <StatusBadge label={`Thời gian phản hồi TB: ${avgResponseTime}`} variant="info" />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px] text-foreground">
          {LEGEND_ITEMS.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[2px]"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4">
        <div className="flex flex-col gap-4">
          <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
              <h2 className="m-0 text-[13.2px] font-medium text-white">
                Lưới trạng thái ô 3×4 — {selectedShelf}
              </h2>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-4 gap-2.5">
                {slots.map((s) => {
                  const isSelected = selectedSlot?.code === s.code
                  return (
                    <div
                      key={s.code}
                      tabIndex={0}
                      role="button"
                      onClick={() => setSelectedSlotCode(s.code)}
                      onKeyDown={(e) => handleSlotKeyDown(e, s.code)}
                      className={cn(
                        "flex cursor-pointer flex-col gap-1 rounded-[4px] border border-border bg-secondary p-3 transition-colors hover:border-primary",
                        STATUS_BORDER_MAP[s.status],
                        isSelected && "border-2 border-primary bg-primary/12",
                      )}
                    >
                      <span className="text-[11px] font-medium text-[#94989B]">{s.code}</span>
                      <span className="text-[13.2px] font-medium text-white">{s.sku}</span>
                      <span className="text-[11px] text-foreground">
                        Số lượng: {s.facing} · Lỗi 7 ngày: {s.errors7d}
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
                Ô lỗi nhiều nhất (7 ngày qua)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse tabular-nums">
                <thead>
                  <tr>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Kệ
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Ô
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      SKU
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Số lần lỗi
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Khung giờ hay lỗi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {repeatErrors.map((r) => (
                    <tr key={`${r.shelf}-${r.slot}`} className="hover:bg-white/[0.02]">
                      <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                        {r.shelf}
                      </td>
                      <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                        <strong className="font-medium text-white">{r.slot}</strong>
                      </td>
                      <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                        {r.sku}
                      </td>
                      <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                        <StatusBadge label={`${r.count} lần`} variant="danger" />
                      </td>
                      <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                        {r.hours}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {selectedSlot ? (
          <aside className="flex max-h-[calc(100vh-150px)] w-[420px] flex-col gap-4 overflow-y-auto rounded-[4px] border-l border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <strong className="text-[15px] font-medium text-white">
                {selectedShelf} · {selectedSlot.code}
              </strong>
              <StatusBadge label={STATUS_LABEL_MAP[selectedSlot.status]} />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">SKU theo Planogram</span>
                <span className="text-right font-medium text-white">{selectedSlot.sku}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Số lượng hiện tại</span>
                <span className="text-right font-medium text-white">{selectedSlot.facing}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Số lần lỗi (7 ngày)</span>
                <span className="text-right font-medium text-white">
                  {selectedSlot.errors7d} lần
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                <span className="text-[#94989B]">Thời gian phản hồi TB</span>
                <span className="text-right font-medium text-white">{avgResponseTime}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() =>
                  openAssign(`${selectedShelf} · ${selectedSlot.code} — ${selectedSlot.sku}`)
                }
              >
                Giao việc
              </Button>
              <Button variant="outline" asChild>
                <Link to="/manager/alerts">Xem cảnh báo</Link>
              </Button>
            </div>
          </aside>
        ) : null}
      </div>
    </>
  )
}
