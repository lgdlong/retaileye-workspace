import type { Sku } from "@retaileye/shared"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useBarcodeScan } from "../../hooks/use-barcode-scan"

interface ScanModalProps {
  readonly open: boolean
  readonly skus: readonly Sku[]
  readonly onOpenChange: (open: boolean) => void
  readonly onDetected: (barcode: string) => void
}

export function ScanModal({ open, skus, onOpenChange, onDetected }: ScanModalProps) {
  const { videoRef, statusText, cameraDenied, hasCameraStream, triggerDemoFallback } =
    useBarcodeScan({
      open,
      skus,
      onDetected,
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Quét mã vạch</DialogTitle>
        </DialogHeader>
        <div className="px-5 py-4">
          <div className="relative mb-3 h-[150px] overflow-hidden rounded-[4px] border border-dashed border-border bg-[#202634]/60">
            <video
              ref={videoRef}
              muted
              playsInline
              className={hasCameraStream ? "size-full object-cover" : "hidden"}
            />
            <span className="scan-line absolute right-[8%] left-[8%] h-[2px] bg-primary shadow-[0_0_10px_var(--color-primary)]" />
          </div>
          <p className="m-0 text-center text-[13.2px] text-muted-foreground" aria-live="polite">
            {statusText}
          </p>
          {cameraDenied ? (
            <div className="mt-3 flex justify-center">
              <Button type="button" variant="outline" size="sm" onClick={triggerDemoFallback}>
                Mô phỏng quét mã
              </Button>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Huỷ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
