import { type BarcodeScanningResult, CameraView, useCameraPermissions } from "expo-camera"
import * as Haptics from "expo-haptics"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Check, Flashlight, RotateCcw, X } from "lucide-react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  useMarkSpotAuditShelfMutation,
  useUploadShelfCaptureMutation,
} from "../api/use-staff-mutations"
import { useStaffShelves, useStaffShifts, useStaffSpotAudits } from "../api/use-staff-queries"
import { useActiveCamera } from "../hooks/use-active-camera"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { deleteRetryPhoto, persistRetryPhoto, preparePhotoForCV } from "../lib/image-pipeline"
import { shiftShelfIds } from "../lib/shift-shelves"

function formatMobileCountdown(
  deadlineIso: string | null | undefined,
  nowMs: number,
): string | null {
  if (!deadlineIso) return null
  const target = new Date(deadlineIso).getTime()
  if (Number.isNaN(target)) return null
  const diffSec = Math.max(0, Math.floor((target - nowMs) / 1000))
  if (diffSec === 0) return "Đã hết hạn"
  const hrs = Math.floor(diffSec / 3600)
  const mins = Math.floor((diffSec % 3600) / 60)
  const secs = diffSec % 60
  if (hrs > 0) return `${hrs}g${String(mins).padStart(2, "0")}p`
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export function CaptureScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ shiftId?: string; shelfId?: string; taskId?: string }>()
  const isCameraActive = useActiveCamera()
  const [permission, requestPermission] = useCameraPermissions()
  const cameraRef = useRef<CameraView>(null)

  const shelvesQuery = useStaffShelves()
  const spotAuditsQuery = useStaffSpotAudits()
  const uploadMutation = useUploadShelfCaptureMutation()
  const markTaskShelfMutation = useMarkSpotAuditShelfMutation()

  const activeTask = params.taskId
    ? spotAuditsQuery.data?.find((t) => t.id === params.taskId)
    : undefined

  const [prevParamShelfId, setPrevParamShelfId] = useState<string | undefined>(params.shelfId)
  const [selectedShelfId, setSelectedShelfId] = useState<string>(params.shelfId ?? "")
  const [phase, setPhase] = useState<"qr" | "capture">("qr")
  const [qrMatched, setQrMatched] = useState(false)
  const [qrBlockedMessage, setQrBlockedMessage] = useState<string | null>(null)
  const [torch, setTorch] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [retryPhotoUri, setRetryPhotoUri] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (!activeTask?.deadlineIso) return
    const timer = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [activeTask?.deadlineIso])

  if (params.shelfId !== prevParamShelfId) {
    setPrevParamShelfId(params.shelfId)
    if (params.shelfId) setSelectedShelfId(params.shelfId)
    setQrMatched(false)
    setQrBlockedMessage(null)
    setPhase("qr")
  }

  const cleanupOnBlur = useCallback(() => {
    setTorch(false)
    setQrMatched(false)
    setQrBlockedMessage(null)
    setPhase("qr")
  }, [])
  useFocusCleanup(cleanupOnBlur)

  const shiftsQuery = useStaffShifts()
  const shift = params.shiftId
    ? [...(shiftsQuery.data?.today ?? []), ...(shiftsQuery.data?.week ?? [])].find(
        (s) => s.id === params.shiftId,
      )
    : undefined
  const allowedShelfIds = shift ? shiftShelfIds(shift.shelves) : []
  const taskShelves = activeTask?.shelves ?? []
  const shelves = (shelvesQuery.data ?? []).filter((s) => {
    if (activeTask && taskShelves.length > 0) {
      return taskShelves.some((ts) => ts === s.id || ts === s.label || ts.startsWith(`${s.id} `))
    }
    return allowedShelfIds.length === 0 || allowedShelfIds.includes(s.id)
  })
  const selectedShelf = shelves.find((s) => s.id === selectedShelfId)

  function handleBarcodeScanned(result: BarcodeScanningResult) {
    if (phase !== "qr" || qrMatched || isCapturing || uploadMutation.isPending) return
    const raw = result.data.trim()
    const matched = shelves.find(
      (s) => s.id.toLowerCase() === raw.toLowerCase() || raw.includes(s.id),
    )
    if (!matched) {
      if (activeTask) {
        setQrBlockedMessage("Kệ không thuộc nhiệm vụ đột xuất")
      }
      return
    }
    setQrBlockedMessage(null)
    setSelectedShelfId(matched.id)
    setQrMatched(true)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }

  async function uploadPhoto(uri: string, shelfId: string) {
    setUploadError(null)
    try {
      const result = await uploadMutation.mutateAsync({
        shelfId,
        photoUri: uri,
        shiftId: params.shiftId,
      })
      if (activeTask) {
        await markTaskShelfMutation.mutateAsync({ taskId: activeTask.id, shelfId })
      }
      await deleteRetryPhoto(retryPhotoUri)
      setRetryPhotoUri(null)
      setQrMatched(false)
      setPhase("qr")
      router.replace({
        pathname: "/(app)/analysis/[captureId]",
        params: {
          captureId: result.captureId,
          ...(params.shiftId ? { shiftId: params.shiftId } : {}),
          ...(activeTask ? { taskId: activeTask.id } : {}),
        },
      })
    } catch {
      const savedUri = await persistRetryPhoto(uri)
      setRetryPhotoUri(savedUri)
      setUploadError("Mất kết nối — ảnh đã được giữ tạm")
    }
  }

  async function handleCapturePress() {
    if (isCapturing || uploadMutation.isPending) return
    if (phase !== "capture" || !selectedShelfId || !qrMatched) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      return
    }

    setIsCapturing(true)
    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.9,
        skipProcessing: false,
      })
      if (!photo?.uri) {
        setUploadError("Không chụp được ảnh, thử lại")
        return
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      const cvUri = await preparePhotoForCV(photo.uri)
      await uploadPhoto(cvUri, selectedShelfId)
    } finally {
      setIsCapturing(false)
    }
  }

  if (!permission) {
    return <View style={styles.container} />
  }

  if (!permission.granted) {
    return (
      <View style={[styles.permissionBox, { paddingTop: insets.top }]}>
        <Text style={styles.permissionTitle}>Cần quyền Camera để chụp kệ</Text>
        <Pressable
          style={styles.permissionBtn}
          onPress={() => {
            if (permission.canAskAgain) {
              void requestPermission()
            } else {
              void Linking.openSettings()
            }
          }}
          accessibilityRole="button"
          accessibilityLabel="Cấp quyền Camera"
        >
          <Text style={styles.permissionBtnText}>
            {permission.canAskAgain ? "Cấp quyền Camera" : "Mở Cài đặt"}
          </Text>
        </Pressable>
      </View>
    )
  }

  const isBusy = isCapturing || uploadMutation.isPending

  return (
    <View style={styles.container}>
      {isCameraActive ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={phase === "qr" && !qrMatched ? handleBarcodeScanned : undefined}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.cameraPaused]} />
      )}

      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) }]}>
        <Pressable
          style={styles.iconBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Đóng camera"
          hitSlop={10}
        >
          <X size={22} color="#FFFFFF" strokeWidth={2} />
        </Pressable>

        <View style={styles.contextPill}>
          <Text style={styles.contextText} numberOfLines={1}>
            {phase === "qr"
              ? qrMatched && selectedShelf
                ? `QR hợp lệ · ${selectedShelf.id} · ${selectedShelf.floor}`
                : "Bước 1 · Quét QR trên kệ"
              : selectedShelf
                ? `Bước 2 · Chụp kệ · ${selectedShelf.id}`
                : "Bước 2 · Chụp kệ"}
          </Text>
          {qrMatched ? (
            <View style={styles.qrBadge}>
              <Check size={12} color="#4BBF73" strokeWidth={2.5} />
              <Text style={styles.qrBadgeText}>QR</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          style={[styles.iconBtn, torch && styles.iconBtnActive]}
          onPress={() => setTorch((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel={torch ? "Tắt đèn flash" : "Bật đèn flash"}
          hitSlop={10}
        >
          <Flashlight size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
      </View>

      <View style={styles.frameGuide} pointerEvents="none">
        {activeTask ? (
          <View
            style={{
              position: "absolute",
              top: 12,
              alignSelf: "center",
              backgroundColor: "rgba(32, 38, 52, 0.88)",
              borderColor: "#3F80EA",
              borderWidth: 1,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "500" }}>
              Đột xuất {activeTask.capturedShelves?.length ?? 0}/{activeTask.shelves?.length ?? 0}{" "}
              kệ · {formatMobileCountdown(activeTask.deadlineIso, nowMs) ?? activeTask.deadline}
            </Text>
          </View>
        ) : null}
        {qrBlockedMessage ? (
          <View
            style={{
              position: "absolute",
              bottom: 12,
              alignSelf: "center",
              backgroundColor: "rgba(217, 83, 79, 0.92)",
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "500" }}>
              {qrBlockedMessage}
            </Text>
          </View>
        ) : null}
        {phase === "qr" ? (
          <View style={styles.qrPromptCard}>
            {qrMatched && selectedShelf ? (
              <>
                <View style={styles.qrCheckCircle}>
                  <Check size={28} color="#4BBF73" strokeWidth={2.5} />
                </View>
                <Text style={styles.qrPromptTitle}>Đã quét QR kệ {selectedShelf.id}</Text>
                <Text style={styles.qrPromptSub}>
                  QR đã tích xanh · bấm “Tiếp tục chụp kệ” để sang bước 2
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.qrPromptTitle}>Bước 1 · Quét QR trên kệ</Text>
                <Text style={styles.qrPromptSub}>
                  Chụp mã QR trên kệ trước — QR tích xanh mới cho chụp kệ
                </Text>
              </>
            )}
          </View>
        ) : null}
        <View style={[styles.corner, styles.tl]} />
        <View style={[styles.corner, styles.tr]} />
        <View style={[styles.corner, styles.bl]} />
        <View style={[styles.corner, styles.br]} />
      </View>

      {isBusy ? (
        <View style={styles.busyOverlay}>
          <ActivityIndicator size="large" color="#3F80EA" />
          <Text style={styles.busyText}>Đang phân tích…</Text>
        </View>
      ) : null}

      <View style={[styles.bottomControls, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {uploadError && retryPhotoUri ? (
          <View style={styles.retryBanner}>
            <Text style={styles.retryText}>{uploadError}</Text>
            <View style={styles.retryActions}>
              <Pressable
                style={styles.retryBtn}
                onPress={() => {
                  if (selectedShelfId) {
                    void uploadPhoto(retryPhotoUri, selectedShelfId)
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel="Gửi lại ảnh"
              >
                <RotateCcw size={16} color="#FFFFFF" strokeWidth={2} />
                <Text style={styles.retryBtnText}>Gửi lại</Text>
              </Pressable>
              <Pressable
                style={styles.discardBtn}
                onPress={() => {
                  void deleteRetryPhoto(retryPhotoUri)
                  setRetryPhotoUri(null)
                  setUploadError(null)
                }}
                accessibilityRole="button"
                accessibilityLabel="Chụp lại"
              >
                <Text style={styles.discardText}>Chụp lại</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {phase === "qr" ? (
          <>
            {qrMatched && selectedShelf ? (
              <View style={styles.qrSuccessBox}>
                <View style={styles.qrSuccessRow}>
                  <Check size={16} color="#4BBF73" strokeWidth={2.5} />
                  <Text style={styles.qrSuccessText}>
                    QR đã xác nhận · {selectedShelf.id} · {selectedShelf.floor}
                  </Text>
                </View>
                <Text style={styles.qrSuccessSub}>Bấm “Tiếp tục chụp kệ” để sang bước 2</Text>
              </View>
            ) : (
              <Text style={styles.confirmHint}>
                Chụp mã QR trên kệ trước — QR tích xanh mới cho chụp kệ
              </Text>
            )}
            {qrMatched ? (
              <Pressable
                style={styles.continueBtn}
                onPress={() => setPhase("capture")}
                accessibilityRole="button"
                accessibilityLabel="Tiếp tục chụp kệ"
              >
                <Text style={styles.continueBtnText}>Tiếp tục chụp kệ</Text>
              </Pressable>
            ) : null}
          </>
        ) : (
          <>
            {selectedShelf ? (
              <Text style={styles.captureStepHint}>
                Bước 2 · Đưa toàn bộ kệ {selectedShelf.id} vào khung rồi bấm chụp
              </Text>
            ) : null}
            <View style={styles.shutterRow}>
              <Pressable
                style={[styles.shutterOuter, isBusy && styles.shutterDisabled]}
                onPress={() => void handleCapturePress()}
                disabled={isBusy}
                accessibilityRole="button"
                accessibilityLabel="Chụp ảnh kệ"
              >
                <View style={styles.shutterInner} />
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0E121B",
  },
  cameraPaused: {
    backgroundColor: "#0E121B",
  },
  permissionBox: {
    flex: 1,
    backgroundColor: "#202634",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  permissionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  permissionBtn: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  permissionBtnText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    gap: 10,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(32, 38, 52, 0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnActive: {
    backgroundColor: "#3F80EA",
  },
  contextPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: 999,
    backgroundColor: "rgba(32, 38, 52, 0.78)",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  contextText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  qrBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(75, 191, 115, 0.2)",
  },
  qrBadgeText: {
    color: "#4BBF73",
    fontSize: 11,
    fontWeight: "500",
  },
  frameGuide: {
    flex: 1,
    marginHorizontal: 26,
    marginVertical: 28,
  },
  corner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: "rgba(255, 255, 255, 0.75)",
  },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  busyOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(14, 18, 27, 0.72)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  busyText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  bottomControls: {
    paddingHorizontal: 14,
    gap: 14,
    backgroundColor: "rgba(14, 18, 27, 0.55)",
    paddingTop: 12,
  },
  confirmHint: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "400",
    textAlign: "center",
    backgroundColor: "rgba(204, 139, 55, 0.9)",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    overflow: "hidden",
  },
  qrPromptCard: {
    position: "absolute",
    top: "30%",
    left: 12,
    right: 12,
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(14, 18, 27, 0.84)",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 14,
  },
  qrCheckCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(75, 191, 115, 0.18)",
    borderWidth: 1,
    borderColor: "#4BBF73",
  },
  qrPromptTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
  },
  qrPromptSub: {
    color: "#A9ACB3",
    fontSize: 12.5,
    textAlign: "center",
  },
  qrSuccessBox: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(75, 191, 115, 0.4)",
    backgroundColor: "rgba(75, 191, 115, 0.12)",
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 4,
  },
  qrSuccessRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  qrSuccessText: {
    color: "#4BBF73",
    fontSize: 13.5,
    fontWeight: "500",
  },
  qrSuccessSub: {
    color: "#A9ACB3",
    fontSize: 12,
    textAlign: "center",
  },
  continueBtn: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  continueBtnText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
  captureStepHint: {
    color: "#A9ACB3",
    fontSize: 12.5,
    textAlign: "center",
  },
  retryBanner: {
    backgroundColor: "rgba(217, 83, 79, 0.9)",
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  retryActions: {
    flexDirection: "row",
    gap: 10,
  },
  retryBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 8,
    backgroundColor: "#202634",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  retryBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  discardBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  discardText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  shutterRow: {
    alignItems: "center",
  },
  shutterOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
  },
  shutterDisabled: {
    opacity: 0.5,
  },
})
