import { computeNeededCount } from "@retaileye/shared"
import { useLocalSearchParams, useRouter } from "expo-router"
import { ArrowLeft } from "lucide-react-native"
import { useState } from "react"
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useStaffRefillRun } from "../api/use-staff-queries"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"

type RefillTab = "pick" | "shelf"

export function RefillRunScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { shiftId } = useLocalSearchParams<{ shiftId?: string }>()
  const [tab, setTab] = useState<RefillTab>("pick")

  const refillQuery = useStaffRefillRun(shiftId)
  const run = refillQuery.data

  function handleStartRefill() {
    if (!run) return
    const queue = run.shelfRows.flatMap((row) =>
      row.cells.map((cell) => ({
        shelf: row.shelf,
        pos: cell.pos,
        sku: cell.sku,
        facing: cell.facing,
      })),
    )
    if (queue.length === 0) return
    router.push({
      pathname: "/(app)/restock",
      params: { queue: JSON.stringify(queue) },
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
        <Text style={styles.headerTitle} numberOfLines={1}>
          Lượt châm của ca
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {run ? (
        <View style={styles.summaryBar}>
          <Text style={styles.summaryMuted}>
            Đã chụp {run.capturedCount}/{run.shelfCount} kệ
          </Text>
          <Text style={styles.summaryHighlight}>{run.totalCells} ô cần châm</Text>
        </View>
      ) : null}

      <View style={styles.segmentWrap}>
        <Pressable
          style={[styles.segmentBtn, tab === "pick" && styles.segmentBtnActive]}
          onPress={() => setTab("pick")}
          accessibilityRole="button"
          accessibilityLabel="Lấy hàng"
        >
          <Text style={[styles.segmentText, tab === "pick" && styles.segmentTextActive]}>
            Lấy hàng ({run?.pickRows.length ?? 0})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.segmentBtn, tab === "shelf" && styles.segmentBtnActive]}
          onPress={() => setTab("shelf")}
          accessibilityRole="button"
          accessibilityLabel="Theo kệ"
        >
          <Text style={[styles.segmentText, tab === "shelf" && styles.segmentTextActive]}>
            Theo kệ ({run?.shelfRows.length ?? 0})
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 84 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refillQuery.isRefetching}
            onRefresh={() => void refillQuery.refetch()}
            tintColor="#3F80EA"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {!run || run.totalCells === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Chưa có ô nào cần châm</Text>
            <Text style={styles.emptySub}>
              {run?.capturedCount === 0
                ? "Hãy chụp các kệ trong ca trước khi mở lượt châm."
                : "Tất cả ô trên các kệ đã chụp đều đạt chuẩn."}
            </Text>
          </View>
        ) : tab === "pick" ? (
          run.pickRows.map((row) => (
            <View key={row.sku} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.skuTitleRow}>
                  <View style={[styles.skuDot, { backgroundColor: row.skuColor }]} />
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {row.sku}
                  </Text>
                </View>
                <Text style={styles.countText}>{row.locations.length} vị trí</Text>
              </View>
              <Text style={styles.facingText}>Cần lấy: {row.totalNeeded} món</Text>
              <View style={styles.chipWrap}>
                {row.locations.map((loc) => (
                  <View key={`${loc.shelf}-${loc.pos}`} style={styles.locChip}>
                    <Text style={styles.locChipText}>
                      {loc.shelf} · {loc.pos} (thiếu {loc.neededCount}, hiện {loc.facing})
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        ) : (
          run.shelfRows.map((row) => (
            <View key={row.shelf} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{row.shelf}</Text>
                <Text style={styles.countText}>
                  {row.count}/{row.totalCells} ô cần châm
                </Text>
              </View>
              <View style={styles.cellList}>
                {row.cells.map((cell) => {
                  const visual = SLOT_STATUS_VISUAL[cell.status]
                  const needed = computeNeededCount(cell.facing, cell.status)
                  return (
                    <View key={`${row.shelf}-${cell.pos}`} style={styles.cellRow}>
                      <View style={styles.cellInfo}>
                        <Text style={styles.cellTitle} numberOfLines={1}>
                          {cell.pos} · {cell.sku}
                        </Text>
                        <Text style={styles.cellSub}>
                          Thiếu {needed} món ({cell.facing})
                        </Text>
                      </View>
                      <Text style={[styles.cellStatus, { color: visual.color }]}>
                        {visual.symbol} {visual.label}
                      </Text>
                    </View>
                  )
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {run && run.totalCells > 0 ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            style={styles.primaryCta}
            onPress={handleStartRefill}
            accessibilityRole="button"
            accessibilityLabel={`Bắt đầu châm ${run.totalCells} ô`}
          >
            <Text style={styles.primaryCtaText}>Bắt đầu châm ({run.totalCells} ô)</Text>
          </Pressable>
        </View>
      ) : null}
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
    flex: 1,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "500",
    textAlign: "center",
  },
  headerSpacer: {
    width: 44,
  },
  summaryBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#293042",
    borderWidth: 1,
    borderColor: "#545968",
  },
  summaryMuted: {
    color: "#A9ACB3",
    fontSize: 13,
    fontWeight: "400",
  },
  summaryHighlight: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  segmentWrap: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#293042",
    borderRadius: 10,
    padding: 4,
    borderWidth: 1,
    borderColor: "#545968",
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: "#3F80EA",
  },
  segmentText: {
    color: "#A9ACB3",
    fontSize: 13.5,
    fontWeight: "500",
  },
  segmentTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  emptyBox: {
    marginTop: 40,
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  emptySub: {
    color: "#A9ACB3",
    fontSize: 13,
    fontWeight: "400",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#293042",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#545968",
    padding: 14,
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  skuTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  skuDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
    flexShrink: 1,
  },
  countText: {
    color: "#A9ACB3",
    fontSize: 12.5,
    fontWeight: "400",
  },
  facingText: {
    color: "#A9ACB3",
    fontSize: 12.5,
    fontWeight: "400",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  locChip: {
    backgroundColor: "#343A4B",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#545968",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  locChipText: {
    color: "#EAEAEC",
    fontSize: 12,
    fontWeight: "400",
  },
  cellList: {
    gap: 8,
  },
  cellRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    backgroundColor: "#202634",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cellInfo: {
    flex: 1,
    gap: 2,
  },
  cellTitle: {
    color: "#FFFFFF",
    fontSize: 13.2,
    fontWeight: "500",
  },
  cellSub: {
    color: "#A9ACB3",
    fontSize: 12,
    fontWeight: "400",
  },
  cellStatus: {
    fontSize: 12,
    fontWeight: "500",
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#202634",
    borderTopWidth: 1,
    borderTopColor: "#545968",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  primaryCta: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryCtaText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
})
