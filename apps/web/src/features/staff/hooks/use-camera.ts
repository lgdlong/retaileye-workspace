import { useCallback, useEffect, useRef, useState } from "react"

export type CameraStatus = "idle" | "live" | "denied" | "unsupported"

export function useCamera(active: boolean) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [status, setStatus] = useState<CameraStatus>("idle")

  const stop = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop()
      }
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setStatus("idle")
  }, [])

  useEffect(() => {
    if (!active) {
      stop()
      return
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      setStatus("unsupported")
      return
    }

    let cancelled = false

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          for (const track of stream.getTracks()) {
            track.stop()
          }
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setStatus("live")
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("denied")
        }
      })

    return () => {
      cancelled = true
      stop()
    }
  }, [active, stop])

  const captureDataUrl = useCallback((): string => {
    const video = videoRef.current
    if (!video || status !== "live" || video.videoWidth === 0 || video.videoHeight === 0) {
      return ""
    }
    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")
    if (!ctx) return ""
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.8)
  }, [status])

  return {
    videoRef,
    status,
    stop,
    captureDataUrl,
  }
}
