import type { Shelf } from "@retaileye/shared"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateShelfQrStatusMutation } from "../../api/use-admin-mutations"
import { SHELF_TYPE_LABELS } from "../../lib/format"
import { isValidShelfCode, shelfQrSvg } from "../../lib/qr"

interface QrModalProps {
  readonly shelf: Shelf | null
  readonly onClose: () => void
}

export function QrModal({ shelf, onClose }: QrModalProps) {
  const updateQrStatus = useUpdateShelfQrStatusMutation()
  const code = shelf?.code ?? ""
  const canGenerate = Boolean(shelf && isValidShelfCode(code))

  const { data: svg = "" } = useQuery({
    queryKey: ["admin", "qr", code],
    queryFn: () => shelfQrSvg(code),
    enabled: canGenerate,
    staleTime: Number.POSITIVE_INFINITY,
  })

  function handlePrint() {
    if (!shelf) return
    updateQrStatus.mutate(
      { code: shelf.code, qrStatus: "printed" },
      {
        onSuccess: (updated) => {
          toast.success(`Đã gửi lệnh in mã QR ${updated.code}`)
          onClose()
        },
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : "Không thể in mã QR")
        },
      },
    )
  }

  return (
    <Dialog open={Boolean(shelf)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[360px]">
        <DialogHeader>
          <DialogTitle>In mã QR kệ</DialogTitle>
        </DialogHeader>
        {shelf ? (
          <div className="px-5 py-4">
            <div className="relative flex flex-col items-center gap-[10px] rounded-[4px] bg-white px-5 pt-6 pb-[18px] text-[#202634]">
              <span
                aria-hidden="true"
                className="absolute top-[10px] left-[10px] size-[10px] rounded-full border-2 border-primary bg-[#202634]"
              />
              <span
                aria-hidden="true"
                className="absolute top-[10px] right-[10px] size-[10px] rounded-full border-2 border-primary bg-[#202634]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-[10px] left-[10px] size-[10px] rounded-full border-2 border-primary bg-[#202634]"
              />
              <span
                aria-hidden="true"
                className="absolute right-[10px] bottom-[10px] size-[10px] rounded-full border-2 border-primary bg-[#202634]"
              />
              <div
                aria-hidden="true"
                className="size-[160px]"
                // Safe: svg is generated locally by `qrcode` for a validated /^[A-Z0-9-]+$/ shelf code.
                dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
              />
              <div className="font-mono text-[14px] font-semibold tracking-[0.04em] text-[#202634]">
                {shelf.code}
              </div>
              <div className="text-[11px] text-[#545968]">
                {shelf.store} · Kệ {SHELF_TYPE_LABELS[shelf.type]} ({shelf.slots} ô)
              </div>
            </div>
          </div>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          <Button type="button" onClick={handlePrint} disabled={!shelf || updateQrStatus.isPending}>
            In
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
