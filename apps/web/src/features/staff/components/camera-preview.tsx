import type { ReactNode, RefObject } from "react"
import { cn } from "@/lib/utils"
import { STAFF_UI } from "@/mock-data/staff/ui"
import type { CameraStatus } from "../hooks/use-camera"

export interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>
  status: CameraStatus
  fallback: ReactNode
  defaultHint: string
  cornerGuides?: boolean
  className?: string
  /** Mock thay hẳn hint khi mất camera ở overlay after-photo; S2 thì giữ hint chính. */
  replaceHintOnFallback?: boolean
}

export function CameraPreview({
  videoRef,
  status,
  fallback,
  defaultHint,
  cornerGuides = true,
  className,
  replaceHintOnFallback = false,
}: CameraPreviewProps) {
  const isLive = status === "live"
  const isFallbackHint = status === "denied" || status === "unsupported"
  const hint = isFallbackHint && replaceHintOnFallback ? STAFF_UI.cameraFallbackHint : defaultHint
  const showFallbackNote = isFallbackHint && !replaceHintOnFallback

  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[8px] bg-[#0E1118]",
          className,
        )}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={cn("h-full w-full object-cover", isLive ? "block" : "hidden")}
        />
        {!isLive ? <div className="h-full w-full">{fallback}</div> : null}

        {cornerGuides ? (
          <>
            <div
              className="pointer-events-none absolute top-3.5 left-3.5 h-[22px] w-[22px] border-t-[3px] border-l-[3px] border-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-3.5 right-3.5 h-[22px] w-[22px] border-t-[3px] border-r-[3px] border-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-3.5 left-3.5 h-[22px] w-[22px] border-b-[3px] border-l-[3px] border-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute right-3.5 bottom-3.5 h-[22px] w-[22px] border-r-[3px] border-b-[3px] border-white"
              aria-hidden="true"
            />
          </>
        ) : null}
      </div>

      <div className="text-center text-[12px] text-[#94989B]">{hint}</div>
      {showFallbackNote ? (
        <div className="text-center text-[12px] text-[#94989B]">{STAFF_UI.cameraFallbackHint}</div>
      ) : null}
    </div>
  )
}
