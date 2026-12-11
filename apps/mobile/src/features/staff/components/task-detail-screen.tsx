import { computeNeededCount } from "@retaileye/shared"
import { useLocalSearchParams, useRouter } from "expo-router"
import { ArrowLeft } from "lucide-react-native"
import { useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { staffStore } from "../api/staff-store"
import { useStaffAlerts, useStaffShelfCells } from "../api/use-staff-queries"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"
import { ShelfGrid } from "./shelf-grid"

export function TaskDetailScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { taskId } = useLocalSearchParams<{ taskId: string }>()

  const alertsQuery = useStaffAlerts()
  const alert = (alertsQuery.data ?? []).find((a) => a.id === taskId)
  const cellsQuery = useStaffShelfCells(alert?.shelf ?? "")

  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useFocusCleanup(() => {
    setBackroomTarget(null)
  })

  if (!alert) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
          >
            <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
          </Pressable>
          <Text style={styles.headerTitle}>Chi tiết ô lỗi</Text>
        </View>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Không tìm thấy cảnh báo</Text>
        </View>
      </View>
    )
  }

  const visual = SLOT_STATUS_VISUAL[alert.status]
  const isDone = alert.status === "ok"
  const needed = computeNeededCount(alert.facing, alert.status)

  function openRefillList() {
    if (!alert) return
    const shiftId = staffStore.activeShiftId(alert.shelf)
    router.push({
      pathname: "/(app)/refill-run",
      params: shiftId ? { shiftId } : {},
    })
  }

  function openBeforeCapture() {
    if (!alert) return
    router.push({
      pathname: "/(app)/capture",
      params: { shelfId: alert.shelf },
    })
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          hitSlop={10}
        >
          <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {alert.shelf} · {alert.pos}
        </Text>
      </View>

      {toastMessage ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: isDone ? 28 : 132 }]}
        showsVerticalScrollIndicator={false}
      >
        {cellsQuery.data ? <ShelfGrid cells={cellsQuery.data} highlightPos={alert.pos} /> : null}

        <View style={styles.card}>
          <Text style={styles.skuText}>
            {alert.sku} · số lượng {alert.facing}
          </Text>
          <View style={styles.statusRow}>
            <visual.Icon size={13} color={visual.color} strokeWidth={2.5} />
            <Text style={[styles.statusText, { color: visual.color }]}>{visual.label}</Text>
          </View>
          {!isDone && needed > 0 ? (
            <Text style={styles.neededText}>
              Cần lấy: {needed} món ({alert.sku})
            </Text>
          ) : null}
          <Text style={styles.durationText}>{alert.duration}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Lịch sử ô này</Text>
          {alert.history.map((entry, index) => {
            const entryVisual = SLOT_STATUS_VISUAL[entry.status]
            return (
              <View key={`${entry.time}-${index}`} style={styles.historyRow}>
                <Text style={styles.historyTime}>{entry.time}</Text>
                <View style={styles.statusRow}>
                  <entryVisual.Icon size={12} color={entryVisual.color} strokeWidth={2.5} />
                  <Text style={[styles.historyLabel, { color: entryVisual.color }]}>
                    {entry.label}
                  </Text>
                </View>
              </View>
            )
          })}
        </View>
      </ScrollView>

      {!isDone ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            style={styles.primaryBtn}
            onPress={openRefillList}
            accessibilityRole="button"
            accessibilityLabel="Chuẩn bị hàng"
          >
            <Text style={styles.primaryText}>
              {needed > 0 ? `Chuẩn bị hàng (${needed} món)` : "Chuẩn bị hàng"}
            </Text>
          </Pressable>

          <View style={styles.secondaryRow}>
            <Pressable
              style={styles.outlineBtn}
              onPress={openBeforeCapture}
              accessibilityRole="button"
              accessibilityLabel="Chụp Before"
            >
              <Text style={styles.outlineText}>Chụp Before</Text>
            </Pressable>

            <Pressable
              style={styles.outlineBtn}
              onPress={() =>
                setBackroomTarget({
                  shelf: alert.shelf,
                  pos: alert.pos,
                  sku: alert.sku,
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Báo hết kho"
            >
              <Text style={styles.outlineText}>Báo hết kho</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <BackroomSheet
        target={backroomTarget}
        onClose={() => setBackroomTarget(null)}
        onSubmitted={(sku, qty) => {
          setToastMessage(`Đã báo hết kho ${sku} (${qty})`)
          setTimeout(() => setToastMessage(null), 2600)
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#202634",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "500",
  },
  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#A9ACB3",
    fontSize: 14,
  },
  toast: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(75, 191, 115, 0.2)",
    borderWidth: 1,
    borderColor: "#4BBF73",
  },
  toastText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  content: {
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    backgroundColor: "#293042",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#545968",
    padding: 14,
    gap: 8,
  },
  skuText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusText: {
    fontSize: 13.5,
    fontWeight: "500",
  },
  neededText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  durationText: {
    color: "#A9ACB3",
    fontSize: 13,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  historyTime: {
    color: "#7F838E",
    fontSize: 13,
  },
  historyLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    gap: 8,
    backgroundColor: "#202634",
    borderTopWidth: 1,
    borderTopColor: "#545968",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  outlineBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  outlineText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
})
