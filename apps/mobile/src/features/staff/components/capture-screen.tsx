import { type BarcodeScanningResult, CameraView, useCameraPermissions } from "expo-camera"
import * as Haptics from "expo-haptics"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Check, Flashlight, Keyboard as KeyboardIcon, RotateCcw, X } from "lucide-react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  useMarkSpotAuditShelfMutation,
  useUploadShelfCaptureMutation,
} from "../api/use-staff-mutations"
import {
  useStaffCapturedShelves,
  useStaffShelves,
  useStaffShifts,
  useStaffSpotAudits,
} from "../api/use-staff-queries"
import { useActiveCamera } from "../hooks/use-active-camera"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { deleteRetryPhoto, persistRetryPhoto, preparePhotoForCV } from "../lib/image-pipeline"
import { shiftShelfIds } from "../lib/shift-shelves"
import { StaffSheet } from "./staff-sheet"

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
  const capturedShelvesQuery = useStaffCapturedShelves()
  const spotAuditsQuery = useStaffSpotAudits()
  const uploadMutation = useUploadShelfCaptureMutation()
  const markTaskShelfMutation = useMarkSpotAuditShelfMutation()

  const activeTask = params.taskId
    ? spotAuditsQuery.data?.find((t) => t.id === params.taskId)
    : undefined

  const [prevParamShelfId, setPrevParamShelfId] = useState<string | undefined>(params.shelfId)
  const [selectedShelfId, setSelectedShelfId] = useState<string>(params.shelfId ?? "")
  const [userOverrodeShelf, setUserOverrodeShelf] = useState(false)
  const [qrMatched, setQrMatched] = useState(false)
  const [qrBlockedMessage, setQrBlockedMessage] = useState<string | null>(null)
  const [torch, setTorch] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualQuery, setManualQuery] = useState("")
  const [isCapturing, setIsCapturing] = useState(false)
  const [chipHint, setChipHint] = useState(false)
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
    setUserOverrodeShelf(false)
    if (params.shelfId) {
      setSelectedShelfId(params.shelfId)
      setQrMatched(false)
    }
  }

  const cleanupOnBlur = useCallback(() => {
    setTorch(false)
    setManualOpen(false)
    setChipHint(false)
    setUserOverrodeShelf(false)
    setQrMatched(false)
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
  const capturedMap = capturedShelvesQuery.data ?? {}
  function isShelfCaptured(shelfItem: { id: string; label: string }): boolean {
    if (activeTask) {
      return (activeTask.capturedShelves ?? []).some(
        (cs) => cs === shelfItem.id || cs === shelfItem.label || cs.startsWith(`${shelfItem.id} `),
      )
    }
    return Boolean(capturedMap[shelfItem.id])
  }
  const autoShelf =
    !params.shelfId && shelves.length > 0
      ? (shelves.find((s) => !isShelfCaptured(s)) ?? shelves[0])
      : undefined
  useEffect(() => {
    if (params.shelfId || !autoShelf) return
    const selectedStillValid = shelves.some((s) => s.id === selectedShelfId)
    if (!selectedStillValid || (!userOverrodeShelf && autoShelf.id !== selectedShelfId)) {
      setSelectedShelfId(autoShelf.id)
      setQrMatched(false)
    }
  }, [params.shelfId, autoShelf, shelves, selectedShelfId, userOverrodeShelf])
  const selectedShelf = shelves.find((s) => s.id === selectedShelfId)
  const isShelfConfirmed = qrMatched || userOverrodeShelf

  function handleBarcodeScanned(result: BarcodeScanningResult) {
    if (isCapturing || uploadMutation.isPending) return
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
    if (qrMatched && matched.id === selectedShelfId) return
    setQrBlockedMessage(null)
    setSelectedShelfId(matched.id)
    setUserOverrodeShelf(true)
    setQrMatched(true)
    setChipHint(false)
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
      setUserOverrodeShelf(false)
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
    if (!selectedShelfId || !isShelfConfirmed) {
      setChipHint(true)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      return
    }

    setIsCapturing(true)
    setChipHint(false)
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

  const filteredManualShelves = shelves.filter((s) =>
    `${s.id} ${s.label}`.toLowerCase().includes(manualQuery.trim().toLowerCase()),
  )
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
          onBarcodeScanned={handleBarcodeScanned}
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
            {isShelfConfirmed && selectedShelf
              ? qrMatched
                ? `QR xác nhận · ${selectedShelf.id} · ${selectedShelf.floor}`
                : `${selectedShelf.id} · ${selectedShelf.floor}`
              : "Quét QR hoặc chọn kệ"}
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

        {!isShelfConfirmed ? (
          <Text style={styles.confirmHint}>
            Quét QR trên kệ hoặc chọn kệ bên dưới để bật nút chụp
          </Text>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipsRow, chipHint && styles.chipsRowHint]}
        >
          {shelves.map((shelf) => {
            const active = shelf.id === selectedShelfId
            const done = isShelfCaptured(shelf)
            return (
              <Pressable
                key={shelf.id}
                style={[styles.shelfChip, active && styles.shelfChipActive]}
                onPress={() => {
                  setSelectedShelfId(shelf.id)
                  setUserOverrodeShelf(true)
                  setQrMatched(false)
                  setChipHint(false)
                }}
                accessibilityRole="button"
                accessibilityLabel={`Chọn ${shelf.id}`}
              >
                <Text style={[styles.shelfChipText, active && styles.shelfChipTextActive]}>
                  {done ? `✓ ${shelf.id}` : shelf.id}
                </Text>
              </Pressable>
            )
          })}

          <Pressable
            style={styles.manualBtn}
            onPress={() => setManualOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Nhập mã kệ"
          >
            <KeyboardIcon size={18} color="#FFFFFF" strokeWidth={2} />
          </Pressable>
        </ScrollView>

        <View style={styles.shutterRow}>
          <Pressable
            style={[styles.shutterOuter, (isBusy || !isShelfConfirmed) && styles.shutterDisabled]}
            onPress={() => void handleCapturePress()}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Chụp ảnh kệ"
          >
            <View style={styles.shutterInner} />
          </Pressable>
        </View>
      </View>

      <StaffSheet
        visible={manualOpen}
        title="Chọn hoặc nhập mã kệ"
        onClose={() => setManualOpen(false)}
      >
        <TextInput
          style={styles.manualInput}
          placeholder="Nhập mã kệ (vd: Kệ 3)..."
          placeholderTextColor="#7F838E"
          value={manualQuery}
          onChangeText={setManualQuery}
          autoFocus
        />
        <View style={styles.manualList}>
          {filteredManualShelves.map((shelf) => (
            <Pressable
              key={shelf.id}
              style={styles.manualRow}
              onPress={() => {
                setSelectedShelfId(shelf.id)
                setUserOverrodeShelf(true)
                setQrMatched(false)
                setChipHint(false)
                setManualOpen(false)
                setManualQuery("")
              }}
              accessibilityRole="button"
              accessibilityLabel={`Chọn ${shelf.label}`}
            >
              <Text style={styles.manualRowTitle}>{shelf.label}</Text>
              <Text style={styles.manualRowSub}>{shelf.floor}</Text>
            </Pressable>
          ))}
        </View>
      </StaffSheet>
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
  chipsRow: {
    gap: 8,
    alignItems: "center",
    paddingVertical: 2,
  },
  chipsRowHint: {
    borderWidth: 1,
    borderColor: "#CC8B37",
    borderRadius: 12,
    paddingHorizontal: 6,
  },
  shelfChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "rgba(41, 48, 66, 0.88)",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  shelfChipActive: {
    backgroundColor: "#3F80EA",
    borderColor: "#3F80EA",
  },
  shelfChipText: {
    color: "#A9ACB3",
    fontSize: 13,
    fontWeight: "500",
  },
  shelfChipTextActive: {
    color: "#FFFFFF",
  },
  manualBtn: {
    width: 44,
    height: 40,
    borderRadius: 999,
    backgroundColor: "rgba(41, 48, 66, 0.88)",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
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
  manualInput: {
    minHeight: 46,
    borderRadius: 10,
    backgroundColor: "#202634",
    borderWidth: 1,
    borderColor: "#545968",
    color: "#FFFFFF",
    fontSize: 14,
    paddingHorizontal: 12,
  },
  manualList: {
    gap: 8,
  },
  manualRow: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#202634",
    borderWidth: 1,
    borderColor: "#545968",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  manualRowTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  manualRowSub: {
    color: "#7F838E",
    fontSize: 12.5,
  },
})
