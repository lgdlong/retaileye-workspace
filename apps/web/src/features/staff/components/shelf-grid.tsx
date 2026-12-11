import type { StaffShelfCell } from "@retaileye/shared"
import { Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"

export interface ShelfGridProps {
  cells: readonly StaffShelfCell[]
  interactive?: boolean
  highlightPos?: string
  onCellClick?: (cell: StaffShelfCell) => void
}

function Bottle({ color }: { color: string }) {
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <div className="h-[3px] w-[5px] rounded-[1px] bg-[#A9ACB3]" />
      <div
        className="relative flex h-[26px] w-[11px] items-center justify-center rounded-[2px] opacity-85"
        style={{ backgroundColor: color }}
      >
        <div className="h-[7px] w-[7px] rounded-[1px] bg-white/25" />
      </div>
    </div>
  )
}

function CellVisual({ cell, isHighlight }: { cell: StaffShelfCell; isHighlight: boolean }) {
  const meta = STAFF_STATUS_META[cell.status]
  const bottleCount = cell.status === "low" ? 1 : 3

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col justify-between rounded-[4px] p-1.5 text-left transition-all",
        isHighlight ? "border-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.35)]" : "border-2",
      )}
      style={{
        backgroundColor: `${meta.color}26`,
        borderColor: meta.color,
      }}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] leading-none font-medium text-white">{cell.pos}</span>
        {cell.status === "unchecked" ? (
          <Minus size={10} className="text-[#94989B]" aria-hidden="true" />
        ) : null}
      </div>

      <div className="flex items-end gap-1 pt-1">
        {cell.status !== "empty"
          ? Array.from({ length: bottleCount }).map((_, idx) => {
              const color =
                cell.status === "wrong" && idx === 1 ? "#1F9BCF" : cell.skuColor || "#3F80EA"
              return <Bottle key={idx} color={color} />
            })
          : null}
      </div>
    </div>
  )
}

export function ShelfGrid({
  cells,
  interactive = false,
  highlightPos,
  onCellClick,
}: ShelfGridProps) {
  const rows = [0, 1, 2].map((r) => cells.filter((c) => c.row === r).sort((a, b) => a.col - b.col))

  return (
    <div className="flex aspect-[4/3] w-full flex-col justify-between gap-2 rounded-[4px] border border-border bg-[#151922] p-2.5">
      {rows.map((rowCells, rowIdx) => (
        <div key={rowIdx} className="flex flex-1 flex-col gap-1">
          <div className="grid flex-1 grid-cols-4 gap-1.5">
            {rowCells.map((cell) => {
              const meta = STAFF_STATUS_META[cell.status]
              const isHighlight = highlightPos === cell.pos
              if (interactive) {
                return (
                  <button
                    key={cell.pos}
                    type="button"
                    data-pos={cell.pos}
                    aria-label={`Ô ${cell.pos} · ${cell.sku} · ${meta.label}`}
                    onClick={() => onCellClick?.(cell)}
                    className="h-full w-full cursor-pointer rounded-[4px] p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <CellVisual cell={cell} isHighlight={isHighlight} />
                  </button>
                )
              }
              return (
                <div key={cell.pos} data-pos={cell.pos} className="h-full w-full">
                  <CellVisual cell={cell} isHighlight={isHighlight} />
                </div>
              )
            })}
          </div>
          <div className="h-[4px] w-full rounded-[2px] bg-[#343A4B]" aria-hidden="true" />
        </div>
      ))}
    </div>
  )
}
