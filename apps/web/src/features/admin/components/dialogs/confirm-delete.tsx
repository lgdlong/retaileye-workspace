import type { Sku } from "@retaileye/shared"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useDeleteSkuMutation } from "../../api/use-admin-mutations"

interface ConfirmDeleteProps {
  readonly sku: Sku | null
  readonly onClose: () => void
}

export function ConfirmDelete({ sku, onClose }: ConfirmDeleteProps) {
  const deleteSku = useDeleteSkuMutation()

  function handleConfirm() {
    if (!sku) return
    const targetCode = sku.code
    deleteSku.mutate(targetCode, {
      onSuccess: () => {
        toast.success(`Đã xoá SKU ${targetCode}`)
        onClose()
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : "Không thể xoá SKU")
      },
    })
  }

  return (
    <AlertDialog open={Boolean(sku)} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Xác nhận xoá SKU</AlertDialogTitle>
          <AlertDialogDescription>
            {sku ? `Xoá SKU ${sku.code}? Hành động này không hoàn tác được.` : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={deleteSku.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Xoá
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
