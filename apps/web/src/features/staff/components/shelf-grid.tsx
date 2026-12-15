import type { StaffShelfCell } from "@retaileye/shared"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"

export interface ShelfGridProps {
  cells: readonly StaffShelfCell[]
  interactive?: boolean
  highlightPos?: string
  onCellClick?: (cell: StaffShelfCell) => void
}

/**
 * 3x4 physical shelf map matching mobile DESIGN.md dark palette + corner status symbols
 * so store staff can locate problem slots at a glance under bright store lights.
 */
export function ShelfGrid({
  cells,
  interactive = false,
  highlightPos,
  onCellClick,
}: ShelfGridProps) {
  const rows = [0, 1, 2]

  return (
    <div className="flex w-full flex-col gap-2">
      {rows.map((rowIdx) => {
        const rowCells = cells.filter((c) => c.row === rowIdx).sort((a, b) => a.col - b.col)

        return (
          <div key={rowIdx} className="grid grid-cols-4 gap-2">
            {rowCells.map((cell) => {
              const meta = STAFF_STATUS_META[cell.status]
              const isHighlighted = highlightPos === cell.pos
              const StatusIcon = meta.icon
              const cellClassName = cn(
                "flex min-h-[68px] w-full flex-col justify-between rounded-lg p-[7px] text-left transition-colors",
              )
              const cellStyle = {
                backgroundColor: meta.bgTint,
                borderColor: isHighlighted ? "#FFFFFF" : meta.color,
                borderWidth: isHighlighted ? 2 : 1.2,
              }
              const content = (
                <>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11.5px] leading-none font-medium text-white">
                      {cell.pos}
                    </span>
                    <StatusIcon size={13} color={meta.color} strokeWidth={2.5} aria-hidden="true" />
                  </div>
                  <span className="truncate text-[11px] font-normal text-[#A9ACB3]">
                    {cell.sku}
                  </span>
                  <span className="text-[11.5px] font-medium text-[#BFC2C8]">{cell.facing}</span>
                </>
              )

              if (interactive) {
                return (
                  <button
                    key={cell.pos}
                    type="button"
                    data-pos={cell.pos}
                    aria-label={`Ô ${cell.pos}, ${cell.sku}, ${meta.label}`}
                    onClick={() => onCellClick?.(cell)}
                    className={cn(
                      cellClassName,
                      "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    )}
                    style={cellStyle}
                  >
                    {content}
                  </button>
                )
              }
              return (
                <div key={cell.pos} data-pos={cell.pos} className={cellClassName} style={cellStyle}>
                  {content}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
