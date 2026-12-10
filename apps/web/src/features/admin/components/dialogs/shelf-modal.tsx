import type { ShelfType } from "@retaileye/shared"
import { useState } from "react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCreateShelfMutation } from "../../api/use-admin-mutations"
import { useAdminUiQuery, useShelvesQuery, useStoresQuery } from "../../api/use-admin-queries"
import { SHELF_TYPE_LABELS } from "../../lib/format"
import { isValidShelfCode } from "../../lib/qr"

interface ShelfModalProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

export function ShelfModal({ open, onOpenChange }: ShelfModalProps) {
  const { data: stores = [] } = useStoresQuery()
  const { data: shelves = [] } = useShelvesQuery()
  const { data: ui } = useAdminUiQuery()
  const createShelf = useCreateShelfMutation()

  const defaultStore = stores[0]?.name ?? ""
  const [code, setCode] = useState("")
  const [store, setStore] = useState("")
  const [type, setType] = useState<ShelfType>(ui.defaultShelfType)
  const [slots, setSlots] = useState(ui.defaultShelfSlots)
  const [error, setError] = useState<string | null>(null)

  const selectedStore = store || defaultStore

  function resetForm() {
    setCode("")
    setStore(stores[0]?.name ?? "")
    setType(ui.defaultShelfType)
    setSlots(ui.defaultShelfSlots)
    setError(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) resetForm()
    onOpenChange(nextOpen)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const normalizedCode = code.trim().toUpperCase()
    if (!normalizedCode || !selectedStore) {
      setError("Vui lòng nhập mã kệ và chọn cửa hàng.")
      return
    }
    if (!isValidShelfCode(normalizedCode)) {
      setError("Mã kệ chỉ gồm chữ hoa, số và dấu gạch ngang.")
      return
    }
    if (shelves.some((s) => s.code.toUpperCase() === normalizedCode)) {
      toast.error(`Mã kệ ${normalizedCode} đã tồn tại`)
      return
    }

    const parsedSlots = Number.parseInt(slots, 10)
    const normalizedSlots =
      Number.isNaN(parsedSlots) || parsedSlots < ui.shelfSlotsMin
        ? Number(ui.defaultShelfSlots)
        : parsedSlots

    setError(null)
    createShelf.mutate(
      {
        code: normalizedCode,
        store: selectedStore,
        type,
        slots: normalizedSlots,
        qrStatus: "pending",
      },
      {
        onSuccess: (created) => {
          toast.success(`Đã tạo kệ ${created.code}`)
          handleOpenChange(false)
        },
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : "Không thể tạo kệ")
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Thêm kệ</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelfCodeInput">Mã kệ</Label>
              <Input
                id="shelfCodeInput"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={ui.shelfCodePlaceholder}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelfStoreInput">Cửa hàng</Label>
              <Select value={selectedStore} onValueChange={setStore}>
                <SelectTrigger id="shelfStoreInput">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {stores.map((s) => (
                    <SelectItem key={s.code} value={s.name}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelfTypeInput">Loại kệ</Label>
              <Select value={type} onValueChange={(v) => setType(v as ShelfType)}>
                <SelectTrigger id="shelfTypeInput">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SHELF_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shelfSlotsInput">Số ô</Label>
              <Input
                id="shelfSlotsInput"
                type="number"
                value={slots}
                onChange={(e) => setSlots(e.target.value)}
                min={ui.shelfSlotsMin}
                max={ui.shelfSlotsMax}
                required
              />
            </div>

            {error ? (
              <p className="m-0 text-[11px] text-[#e08a86]" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={createShelf.isPending}>
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
