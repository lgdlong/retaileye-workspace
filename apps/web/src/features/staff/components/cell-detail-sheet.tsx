import type { StaffShelfCell } from "@retaileye/shared"
import { useEffect, useState } from "react"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"
import { staffButton } from "./staff-button"

export interface CellDetailSheetProps {
  cell: StaffShelfCell | null
  shelfId: string
  onClose: () => void
  onRestockCell: (cell: StaffShelfCell) => void
  onReportBackroom: (cell: StaffShelfCell) => void
  onReportAiWrong: (cell: StaffShelfCell, reason: string) => void
}

const OUTLINE_BTN =
  "inline-flex min-h-11 w-full items-center justify-center rounded-[10px] border border-border text-[14px] font-medium text-white transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"

export function CellDetailSheet({
  cell,
  shelfId,
  onClose,
  onRestockCell,
  onReportBackroom,
  onReportAiWrong,
}: CellDetailSheetProps) {
  const [aiWrongOpen, setAiWrongOpen] = useState(false)
  const [reason, setReason] = useState("")

  useEffect(() => {
    setAiWrongOpen(false)
    setReason("")
  }, [cell?.pos])

  const meta = cell ? STAFF_STATUS_META[cell.status] : null
  const StatusIcon = meta?.icon

  return (
    <BottomSheet
      open={Boolean(cell)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <BottomSheetContent>
        {cell && meta && StatusIcon ? (
          <>
            <BottomSheetHeader>
              <BottomSheetTitle>
                {shelfId} · Ô {cell.pos}
              </BottomSheetTitle>
              <BottomSheetDescription className="sr-only">Chi tiết ô kệ</BottomSheetDescription>
            </BottomSheetHeader>

            <div className="flex flex-col gap-2 rounded-[10px] border border-border bg-background p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-[#7F838E]">Sản phẩm</span>
                <span className="text-[13.5px] font-medium text-white">{cell.sku}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-[#7F838E]">Trạng thái</span>
                <span className="inline-flex items-center gap-1">
                  <StatusIcon size={13} color={meta.color} strokeWidth={2.5} aria-hidden="true" />
                  <span className="text-[13.5px] font-medium" style={{ color: meta.color }}>
                    {meta.label}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-[#7F838E]">Số lượng</span>
                <span className="text-[13.5px] font-medium text-white">{cell.facing}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-[#7F838E]">Độ tin cậy AI</span>
                <span className="text-[13.5px] font-medium text-white">{cell.conf}%</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                aria-label="Châm ô này"
                onClick={() => {
                  onClose()
                  onRestockCell(cell)
                }}
                className={staffButton({ className: "min-h-12 w-full rounded-[10px] text-[14px]" })}
              >
                Châm ô này
              </button>

              <button
                type="button"
                aria-label="Báo hết kho"
                onClick={() => {
                  onClose()
                  onReportBackroom(cell)
                }}
                className={OUTLINE_BTN}
              >
                Hết kho
              </button>

              <button
                type="button"
                aria-label={`Báo hệ thống nhận diện sai ô ${cell.pos}`}
                onClick={() => setAiWrongOpen((open) => !open)}
                className={OUTLINE_BTN}
              >
                Hệ thống nhận diện sai
              </button>

              {aiWrongOpen ? (
                <div className="flex items-center gap-2">
                  <input
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Nhập lý do hệ thống nhận diện sai"
                    aria-label="Lý do hệ thống nhận diện sai"
                    className="min-h-11 flex-1 rounded-[8px] border border-border bg-background px-2.5 text-[13.5px] text-white outline-none placeholder:text-[#7F838E] focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  <button
                    type="button"
                    disabled={!reason.trim()}
                    aria-label={`Xác nhận hệ thống nhận diện sai ô ${cell.pos}`}
                    onClick={() => {
                      const value = reason.trim()
                      if (!value) return
                      onClose()
                      onReportAiWrong(cell, value)
                    }}
                    className={staffButton({
                      className: "min-h-11 shrink-0 rounded-[8px] px-3.5 disabled:opacity-45",
                    })}
                  >
                    Ghi nhận
                  </button>
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </BottomSheetContent>
    </BottomSheet>
  )
}
