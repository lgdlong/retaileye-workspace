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
import { useCreateStoreMutation } from "../../api/use-admin-mutations"
import { useAdminUiQuery } from "../../api/use-admin-queries"

interface StoreModalProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

export function StoreModal({ open, onOpenChange }: StoreModalProps) {
  const { data: ui } = useAdminUiQuery()
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [address, setAddress] = useState("")
  const [error, setError] = useState<string | null>(null)

  const createStore = useCreateStoreMutation()

  function resetForm() {
    setCode("")
    setName("")
    setAddress("")
    setError(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) resetForm()
    onOpenChange(nextOpen)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedCode = code.trim()
    const trimmedName = name.trim()
    const trimmedAddress = address.trim()

    if (!trimmedCode || !trimmedName || !trimmedAddress) {
      setError("Vui lòng nhập đầy đủ mã, tên và địa chỉ cửa hàng.")
      return
    }

    setError(null)
    createStore.mutate(
      {
        code: trimmedCode,
        name: trimmedName,
        address: trimmedAddress,
        shelvesCount: 0,
        status: "active",
      },
      {
        onSuccess: (created) => {
          toast.success(`Đã thêm cửa hàng ${created.name}`)
          handleOpenChange(false)
        },
        onError: (err) => {
          setError(err instanceof Error ? err.message : "Không thể thêm cửa hàng")
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Thêm cửa hàng</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="storeCodeInput">Mã cửa hàng</Label>
              <Input
                id="storeCodeInput"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={ui.storeCodePlaceholder}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="storeNameInput">Tên cửa hàng</Label>
              <Input
                id="storeNameInput"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={ui.storeNamePlaceholder}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="storeAddressInput">Địa chỉ</Label>
              <Input
                id="storeAddressInput"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={ui.storeAddressPlaceholder}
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
            <Button type="submit" disabled={createStore.isPending}>
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
