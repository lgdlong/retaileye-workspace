import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  usePublishPlanogramMutation,
  useUpdatePlanogramCellMutation,
} from "../api/use-manager-mutations"
import { usePlanogramQuery } from "../api/use-manager-queries"
import { StatusBadge } from "./status-badge"

const SHELVES = ["Kệ 1 (mát)", "Kệ 2 (khô)", "Kệ 3 (mát)"] as const

export function PlanogramPage() {
  const { data } = usePlanogramQuery()
  const updateCell = useUpdatePlanogramCellMutation()
  const publishPlanogram = usePublishPlanogramMutation()

  const [selectedShelf, setSelectedShelf] = useState<string>("Kệ 3 (mát)")
  const [selectedSlotCode, setSelectedSlotCode] = useState<string>("H1·C1")

  const publishedVersion = data?.publishedVersion ?? 3
  const nextVersion = publishedVersion + 1
  const grid = data?.grid ?? []
  const skus = data?.skus ?? []
  const selectedCell = grid.find((c) => c.code === selectedSlotCode) ?? grid[0] ?? null

  const handleTileKeyDown = (e: React.KeyboardEvent, code: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setSelectedSlotCode(code)
    }
  }

  const handleSkuChange = (nextSku: string) => {
    if (!selectedCell) return
    updateCell.mutate({ ...selectedCell, sku: nextSku })
  }

  const handleMinChange = (raw: string) => {
    if (!selectedCell) return
    const parsed = Number.parseInt(raw, 10)
    const nextMin = Math.min(12, Math.max(1, Number.isNaN(parsed) ? 1 : parsed))
    const nextCap = Math.min(20, Math.max(nextMin, selectedCell.cap))
    updateCell.mutate({ ...selectedCell, min: nextMin, cap: nextCap })
  }

  const handleCapChange = (raw: string) => {
    if (!selectedCell) return
    const parsed = Number.parseInt(raw, 10)
    const nextCap = Math.min(
      20,
      Math.max(selectedCell.min, Number.isNaN(parsed) ? selectedCell.min : parsed),
    )
    updateCell.mutate({ ...selectedCell, cap: nextCap })
  }

  const handleSaveDraft = () => {
    toast.success(`Đã lưu nháp Planogram ${selectedShelf}`)
  }

  const handlePublish = () => {
    publishPlanogram.mutate(undefined, {
      onSuccess: (nextVer) => {
        toast.success(`Đã publish Planogram v${nextVer} thành công`)
      },
    })
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={selectedShelf} onValueChange={setSelectedShelf}>
            <SelectTrigger aria-label="Chọn kệ" className="w-[160px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SHELVES.map((shelf) => (
                <SelectItem key={shelf} value={shelf}>
                  {shelf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <StatusBadge label={`v${nextVersion} · Bản nháp`} variant="warning" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" onClick={handleSaveDraft}>
            Lưu nháp
          </Button>
          <Button type="button" onClick={handlePublish}>
            Publish v{nextVersion}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Lưới soạn Planogram 3×4 — {selectedShelf}
            </h2>
            <span className="text-[12px] text-[#94989B]">Bấm vào ô để chỉnh sửa</span>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-4 gap-2.5">
              {grid.map((c) => {
                const isSelected = selectedCell?.code === c.code
                return (
                  <div
                    key={c.code}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSlotCode(c.code)}
                    onKeyDown={(e) => handleTileKeyDown(e, c.code)}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-[4px] border border-border bg-secondary p-3 transition-colors hover:border-primary",
                      isSelected && "border-2 border-primary bg-primary/12",
                    )}
                  >
                    <span className="text-[11px] font-medium text-[#94989B]">{c.code}</span>
                    <span className="text-[13.2px] font-medium text-white">{c.sku}</span>
                    <span className="text-[11px] text-foreground">
                      Tối thiểu: {c.min} · Sức chứa: {c.cap}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <aside className="flex max-h-[calc(100vh-150px)] w-[420px] flex-col gap-4 overflow-y-auto rounded-[4px] border-l border-border bg-card p-5">
          {selectedCell ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[15px] font-medium text-white">
                  Cấu hình ô {selectedCell.code}
                </strong>
                <StatusBadge label={selectedShelf} variant="info" />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="m7SkuSelect" className="text-[12px] font-medium text-foreground">
                  Sản phẩm (SKU)
                </Label>
                <Select value={selectedCell.sku} onValueChange={handleSkuChange}>
                  <SelectTrigger id="m7SkuSelect">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {skus.map((sku) => (
                      <SelectItem key={sku} value={sku}>
                        {sku}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="m7MinInput" className="text-[12px] font-medium text-foreground">
                    Số lượng tối thiểu
                  </Label>
                  <Input
                    id="m7MinInput"
                    type="number"
                    min={1}
                    max={12}
                    value={selectedCell.min}
                    onChange={(e) => handleMinChange(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="m7CapInput" className="text-[12px] font-medium text-foreground">
                    Sức chứa
                  </Label>
                  <Input
                    id="m7CapInput"
                    type="number"
                    min={1}
                    max={20}
                    value={selectedCell.cap}
                    onChange={(e) => handleCapChange(e.target.value)}
                  />
                </div>
              </div>

              <p className="m-0 text-[12px] text-[#94989B]">
                Ngưỡng số lượng tối thiểu — AI dùng để phân loại trạng thái Sắp hết khi chụp ảnh kệ.
              </p>
            </>
          ) : null}
        </aside>
      </div>
    </>
  )
}
