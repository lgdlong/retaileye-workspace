import { CameraView, useCameraPermissions } from "expo-camera"
import * as Haptics from "expo-haptics"
import { useLocalSearchParams, useRouter } from "expo-router"
import { CheckCircle2, RotateCcw, X } from "lucide-react-native"
import { useCallback, useMemo, useRef, useState } from "react"
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useVerifyRestockPhotoMutation } from "../api/use-staff-mutations"
import { type RestockVerifyResult } from "../api/staff-service"
import { useActiveCamera } from "../hooks/use-active-camera"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { deleteRetryPhoto, persistRetryPhoto, preparePhotoForCV } from "../lib/image-pipeline"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"

interface QueueItem {
  shelf: string
  pos: string
  sku: string
  facing: string
}

export function RestockCameraScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ queue?: string }>()
  const isCameraActive = useActiveCamera()
  const [permission, requestPermission] = useCameraPermissions()
  const cameraRef = useRef<CameraView>(null)

  const verifyMutation = useVerifyRestockPhotoMutation()

  const queue: QueueItem[] = useMemo(() => {
    if (!params.queue) return []
    try {
      const parsed = JSON.parse(params.queue) as QueueItem[]
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }, [params.queue])

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isCapturing, setIsCapturing] = useState(false)
  const [resultOverlay, setResultOverlay] = useState<RestockVerifyResult | null>(null)
  const [retryPhotoUri, setRetryPhotoUri] = useState<string | null>(null)
  const [networkError, setNetworkError] = useState<string | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)

  const cleanupOnBlur = useCallback(() => {
    setBackroomTarget(null)
  }, [])
  useFocusCleanup(cleanupOnBlur)

  const currentItem = queue[currentIndex]
  const hasNext = currentIndex + 1 < queue.length

  function resetTransientState() {
    void deleteRetryPhoto(retryPhotoUri)
    setRetryPhotoUri(null)
    setNetworkError(null)
    setResultOverlay(null)
  }

  function advanceOrClose() {
    resetTransientState()
    if (hasNext) {
      setCurrentIndex((prev) => prev + 1)
    } else {
      router.back()
    }
  }

  async function submitPhoto(uri: string) {
    if (!currentItem) return
    setNetworkError(null)
    try {
      const res = await verifyMutation.mutateAsync({
        shelf: currentItem.shelf,
        pos: currentItem.pos,
        photoUri: uri,
      })
      void deleteRetryPhoto(retryPhotoUri)
      setRetryPhotoUri(null)
      setResultOverlay(res)
      void Haptics.notificationAsync(
        res.outcome === "ok"
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning,
      )
    } catch {
      const saved = await persistRetryPhoto(uri)
      setRetryPhotoUri(saved)
      setNetworkError("Mất mạng — ảnh chưa gửi")
    }
  }

  async function handleCapturePress() {
    if (!currentItem || isCapturing || verifyMutation.isPending) return
    setIsCapturing(true)
    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.9,
        skipProcessing: false,
      })
      if (!photo?.uri) {
        setNetworkError("Không chụp được ảnh, thử lại")
        return
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      const cvUri = await preparePhotoForCV(photo.uri)
      await submitPhoto(cvUri)
    } finally {
      setIsCapturing(false)
    }
  }

  if (!currentItem) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
        <Text style={styles.emptyTitle}>Không có ô cần châm</Text>
        <Pressable style={styles.doneBtn} onPress={() => router.back()}>
          <Text style={styles.doneText}>Quay lại</Text>
        </Pressable>
      </View>
    )
  }

  if (!permission) {
    return <View style={styles.container} />
  }

  if (!permission.granted) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top }]}>
        <Text style={styles.emptyTitle}>Cần quyền Camera để xác nhận châm hàng</Text>
        <Pressable
          style={styles.doneBtn}
          onPress={() => {
            if (permission.canAskAgain) {
              void requestPermission()
            } else {
              void Linking.openSettings()
            }
          }}
        >
          <Text style={styles.doneText}>
            {permission.canAskAgain ? "Cấp quyền Camera" : "Mở Cài đặt"}
          </Text>
        </Pressable>
      </View>
    )
  }

  const isBusy = isCapturing || verifyMutation.isPending

  return (
    <View style={styles.container}>
      {isCameraActive ? (
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.cameraPaused]} />
      )}

      <View style={[styles.topArea, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.closeBtn}
            onPress={() => {
              resetTransientState()
              router.back()
            }}
            accessibilityRole="button"
            accessibilityLabel="Đóng camera xác nhận"
            hitSlop={10}
          >
            <X size={22} color="#FFFFFF" strokeWidth={2} />
          </Pressable>

          <Text style={styles.headerTitle} numberOfLines={1}>
            Ô {currentItem.pos} ({currentIndex + 1}/{queue.length}) · {currentItem.shelf}
          </Text>

          <View style={styles.spacer} />
        </View>

        <View style={styles.contextBar}>
          <Text style={styles.contextBarText} numberOfLines={1}>
            {currentItem.sku} · {currentItem.facing}
          </Text>
        </View>
      </View>

      <View style={styles.slotFrameWrap} pointerEvents="none">
        <View style={styles.slotFrame} />
      </View>

      {isBusy ? (
        <View style={styles.busyOverlay}>
          <ActivityIndicator size="large" color="#3F80EA" />
          <Text style={styles.busyText}>Đang kiểm tra ô…</Text>
        </View>
      ) : null}

      {resultOverlay ? (
        <View style={[styles.resultOverlay, { paddingBottom: Math.max(insets.bottom, 24) }]}>
          <View
            style={[
              styles.resultCard,
              resultOverlay.outcome === "ok" ? styles.resultOk : styles.resultWarn,
            ]}
          >
            <CheckCircle2
              size={30}
              color={resultOverlay.outcome === "ok" ? "#4BBF73" : "#CC8B37"}
              strokeWidth={2}
            />
            <Text style={styles.resultTitle}>{resultOverlay.message}</Text>

            {resultOverlay.outcome === "ok" ? (
              <Pressable
                style={styles.resultPrimaryBtn}
                onPress={advanceOrClose}
                accessibilityRole="button"
                accessibilityLabel={hasNext ? "Ô tiếp theo" : "Xong"}
              >
                <Text style={styles.resultPrimaryText}>
                  {hasNext ? `Ô tiếp theo (${currentIndex + 2}/${queue.length})` : "Xong"}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.resultActions}>
                <Pressable
                  style={styles.resultOutlineBtn}
                  onPress={() =>
                    setBackroomTarget({
                      shelf: currentItem.shelf,
                      pos: currentItem.pos,
                      sku: currentItem.sku,
                    })
                  }
                >
                  <Text style={styles.resultOutlineText}>Hết kho</Text>
                </Pressable>
                <Pressable style={styles.resultPrimaryBtn} onPress={resetTransientState}>
                  <Text style={styles.resultPrimaryText}>Chụp lại</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      ) : (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 18) }]}>
          {networkError && retryPhotoUri ? (
            <View style={styles.retryBanner}>
              <Text style={styles.retryText}>{networkError}</Text>
              <View style={styles.retryRow}>
                <Pressable style={styles.retryBtn} onPress={() => void submitPhoto(retryPhotoUri)}>
                  <RotateCcw size={16} color="#FFFFFF" strokeWidth={2} />
                  <Text style={styles.retryBtnText}>Gửi lại</Text>
                </Pressable>
                <Pressable style={styles.discardBtn} onPress={resetTransientState}>
                  <Text style={styles.discardText}>Chụp lại</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <View style={styles.controlsRow}>
            <Pressable
              style={styles.backroomBtn}
              onPress={() =>
                setBackroomTarget({
                  shelf: currentItem.shelf,
                  pos: currentItem.pos,
                  sku: currentItem.sku,
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Báo hết kho"
            >
              <Text style={styles.backroomText}>Hết kho</Text>
            </Pressable>

            <Pressable
              style={[styles.shutterOuter, isBusy && styles.shutterDisabled]}
              onPress={() => void handleCapturePress()}
              disabled={isBusy}
              accessibilityRole="button"
              accessibilityLabel="Chụp xác nhận ô"
            >
              <View style={styles.shutterInner} />
            </Pressable>

            <View style={styles.controlsSpacer} />
          </View>
        </View>
      )}

      <BackroomSheet
        target={backroomTarget}
        onClose={() => setBackroomTarget(null)}
        onSubmitted={() => {
          advanceOrClose()
        }}
      />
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
  emptyContainer: {
    flex: 1,
    backgroundColor: "#202634",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  doneBtn: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  doneText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
  topArea: {
    paddingHorizontal: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  closeBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(32, 38, 52, 0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
  },
  spacer: {
    width: 48,
  },
  contextBar: {
    alignSelf: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(32, 38, 52, 0.82)",
    borderWidth: 1,
    borderColor: "#545968",
  },
  contextBarText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  slotFrameWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  slotFrame: {
    width: 220,
    height: 220,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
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
  resultOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(14, 18, 27, 0.76)",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
  },
  resultCard: {
    backgroundColor: "#293042",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    alignItems: "center",
    gap: 14,
  },
  resultOk: {
    borderColor: "#4BBF73",
  },
  resultWarn: {
    borderColor: "#CC8B37",
  },
  resultTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "500",
    textAlign: "center",
  },
  resultActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  resultOutlineBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  resultOutlineText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  resultPrimaryBtn: {
    flex: 1.4,
    width: "100%",
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  resultPrimaryText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: "rgba(14, 18, 27, 0.58)",
    gap: 12,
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
  retryRow: {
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
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backroomBtn: {
    minWidth: 92,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "rgba(41, 48, 66, 0.88)",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  backroomText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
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
  controlsSpacer: {
    width: 92,
  },
})
