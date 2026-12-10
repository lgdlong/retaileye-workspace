import type { Sku } from "@retaileye/shared"
import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { nextBarcode } from "../lib/gtin"

interface DetectedBarcode {
  readonly rawValue?: string
}

interface BarcodeDetectorInstance {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>
}

type BarcodeDetectorConstructor = new (options?: { formats?: string[] }) => BarcodeDetectorInstance

interface UseBarcodeScanOptions {
  readonly open: boolean
  readonly skus: readonly Sku[]
  readonly onDetected: (barcode: string) => void
}

export function useBarcodeScan({ open, skus, onDetected }: UseBarcodeScanOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [statusText, setStatusText] = useState("Đưa mã vạch vào khung hình…")
  const [cameraDenied, setCameraDenied] = useState(false)
  const [hasCameraStream, setHasCameraStream] = useState(false)

  const skusRef = useRef(skus)
  skusRef.current = skus
  const onDetectedRef = useRef(onDetected)
  onDetectedRef.current = onDetected

  const fallbackTimerRef = useRef<number | null>(null)

  const runDemoFallback = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current)
    }
    setCameraDenied(false)
    setStatusText("Đang mô phỏng quét…")
    fallbackTimerRef.current = window.setTimeout(() => {
      fallbackTimerRef.current = null
      const code = nextBarcode(skusRef.current)
      onDetectedRef.current(code)
    }, 1200)
  }, [])

  useEffect(() => {
    if (!open) {
      setCameraDenied(false)
      setHasCameraStream(false)
      setStatusText("Đưa mã vạch vào khung hình…")
      return
    }

    let cancelled = false
    let rafId: number | null = null
    let stream: MediaStream | null = null

    const cleanup = () => {
      cancelled = true
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current)
        fallbackTimerRef.current = null
      }
      if (stream) {
        for (const track of stream.getTracks()) {
          track.stop()
        }
        stream = null
      }
    }

    const DetectorCtor = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor })
      .BarcodeDetector

    if (!DetectorCtor || !navigator.mediaDevices?.getUserMedia) {
      runDemoFallback()
      return cleanup
    }

    setStatusText("Đưa mã vạch vào khung hình…")
    setCameraDenied(false)

    void (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })
        if (cancelled) {
          for (const track of stream.getTracks()) track.stop()
          return
        }
        const videoEl = videoRef.current
        if (videoEl) {
          videoEl.srcObject = stream
          await videoEl.play()
        }
        setHasCameraStream(true)

        const detector = new DetectorCtor({
          formats: ["ean_13", "ean_8", "upc_a", "itf"],
        })

        const detectLoop = async () => {
          if (cancelled) return
          const el = videoRef.current
          if (el && el.readyState >= 2) {
            try {
              const results = await detector.detect(el)
              const raw = results[0]?.rawValue?.trim()
              if (raw) {
                onDetectedRef.current(raw)
                return
              }
            } catch {
              // Ignore single-frame detection errors
            }
          }
          rafId = window.requestAnimationFrame(() => {
            void detectLoop()
          })
        }

        rafId = window.requestAnimationFrame(() => {
          void detectLoop()
        })
      } catch {
        if (cancelled) return
        setHasCameraStream(false)
        setCameraDenied(true)
        setStatusText("Không thể truy cập camera. Bạn có thể dùng chế độ mô phỏng.")
        toast.error("Không thể truy cập camera")
      }
    })()

    return cleanup
  }, [open, runDemoFallback])

  return {
    videoRef,
    statusText,
    cameraDenied,
    hasCameraStream,
    triggerDemoFallback: runDemoFallback,
  }
}
