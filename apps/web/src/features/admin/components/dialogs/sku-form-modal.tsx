import type { Sku } from "@retaileye/shared"
import { useEffect, useRef, useState } from "react"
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
import { useUpsertSkuMutation } from "../../api/use-admin-mutations"
import { useAdminUiQuery } from "../../api/use-admin-queries"
import { isValidGtin } from "../../lib/gtin"
import { extractVolume, getAbbr, nextSkuCodeInfo, SKU_PALETTE } from "../../lib/sku-meta"

interface SkuFormModalProps {
  readonly open: boolean
  readonly editingSku: Sku | null
  readonly skus: readonly Sku[]
  readonly scannedBarcode: string | null
  readonly onClearScannedBarcode: () => void
  readonly onOpenScan: () => void
  readonly onOpenChange: (open: boolean) => void
}

const INVALID_INPUT_CLASS = "border-[#e08a86] shadow-[0_0_0_3px_rgba(224,138,134,0.15)]"

export function SkuFormModal({
  open,
  editingSku,
  skus,
  scannedBarcode,
  onClearScannedBarcode,
  onOpenScan,
  onOpenChange,
}: SkuFormModalProps) {
  const { data: ui } = useAdminUiQuery()
  const [barcode, setBarcode] = useState("")
  const [name, setName] = useState("")
  const [group, setGroup] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [barcodeInvalid, setBarcodeInvalid] = useState(false)

  const barcodeInputRef = useRef<HTMLInputElement | null>(null)
  const scanBtnRef = useRef<HTMLButtonElement | null>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const groupInputRef = useRef<HTMLInputElement | null>(null)

  const upsertSku = useUpsertSkuMutation()

  useEffect(() => {
    if (!open) return
    setError(null)
    setBarcodeInvalid(false)
    if (editingSku) {
      setBarcode(editingSku.barcode)
      setName(editingSku.name)
      setGroup(editingSku.group)
    } else {
      setBarcode("")
      setName("")
      setGroup("")
    }
  }, [open, editingSku])

  useEffect(() => {
    if (!scannedBarcode) return
    setBarcode(scannedBarcode)
    setBarcodeInvalid(false)
    setError(null)
    onClearScannedBarcode()
    window.setTimeout(() => {
      barcodeInputRef.current?.focus()
    }, 0)
  }, [scannedBarcode, onClearScannedBarcode])

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setError(null)
      setBarcodeInvalid(false)
    }
    onOpenChange(nextOpen)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedBarcode = barcode.trim()
    const trimmedName = name.trim()
    const trimmedGroup = group.trim()

    if (!editingSku) {
      if (!trimmedBarcode) {
        setBarcodeInvalid(true)
        setError("Cần quét mã vạch trước khi lưu.")
        scanBtnRef.current?.focus()
        return
      }
      if (!isValidGtin(trimmedBarcode)) {
        setBarcodeInvalid(true)
        setError("Mã vạch không hợp lệ (GTIN-8/12/13/14, sai checksum).")
        barcodeInputRef.current?.focus()
        return
      }
      const duplicate = skus.find((sku) => sku.barcode === trimmedBarcode)
      if (duplicate) {
        setBarcodeInvalid(true)
        setError(`Mã vạch đã tồn tại ở ${duplicate.code} (${duplicate.name}).`)
        barcodeInputRef.current?.focus()
        return
      }
    }

    if (!trimmedName) {
      setError("Chưa nhập tên SKU.")
      nameInputRef.current?.focus()
      return
    }
    if (!trimmedGroup) {
      setError("Chưa nhập nhóm hàng.")
      groupInputRef.current?.focus()
      return
    }

    setError(null)
    setBarcodeInvalid(false)

    if (editingSku) {
      const updatedSku: Sku = {
        ...editingSku,
        name: trimmedName,
        group: trimmedGroup,
        volume: extractVolume(trimmedName),
        abbr: getAbbr(trimmedName),
      }
      upsertSku.mutate(
        { sku: updatedSku, isNew: false },
        {
          onSuccess: () => {
            toast.success(`Đã cập nhật SKU ${editingSku.code}`)
            handleOpenChange(false)
          },
          onError: (err) => {
            setError(err instanceof Error ? err.message : "Không thể cập nhật SKU")
          },
        },
      )
      return
    }

    const { code, num } = nextSkuCodeInfo(skus)
    const newSku: Sku = {
      code,
      barcode: trimmedBarcode,
      name: trimmedName,
      group: trimmedGroup,
      volume: extractVolume(trimmedName),
      hasPhoto: false,
      abbr: getAbbr(trimmedName),
      color: SKU_PALETTE[num % SKU_PALETTE.length]!,
    }

    upsertSku.mutate(
      { sku: newSku, isNew: true },
      {
        onSuccess: () => {
          toast.success(`Đã thêm SKU ${trimmedName}`)
          handleOpenChange(false)
        },
        onError: (err) => {
          setError(err instanceof Error ? err.message : "Không thể thêm SKU")
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{editingSku ? "Sửa SKU" : "Thêm SKU"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="skuBarcodeInput">Mã vạch (EAN-13)</Label>
              <div className="inline-flex items-center gap-2">
                <Input
                  ref={barcodeInputRef}
                  id="skuBarcodeInput"
                  value={barcode}
                  placeholder={ui.skuBarcodePlaceholder}
                  readOnly
                  className={cn("flex-1", barcodeInvalid ? INVALID_INPUT_CLASS : null)}
                />
                {!editingSku ? (
                  <Button
                    ref={scanBtnRef}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onOpenScan}
                  >
                    Quét
                  </Button>
                ) : null}
              </div>
              <span className="text-[11px] text-[#94989B]">Quét bằng camera · không nhập tay</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="skuNameInput">Tên SKU</Label>
              <Input
                ref={nameInputRef}
                id="skuNameInput"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={ui.skuNamePlaceholder}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="skuGroupInput">Nhóm</Label>
              <Input
                ref={groupInputRef}
                id="skuGroupInput"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder={ui.skuGroupPlaceholder}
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
            <Button type="submit" disabled={upsertSku.isPending}>
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
