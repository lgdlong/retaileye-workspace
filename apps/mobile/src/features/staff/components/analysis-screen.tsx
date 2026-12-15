import {
  deriveShiftPhase,
  formatShiftProgress,
  groupLocationsByShelf,
  isPickedComplete,
  nextUncapturedShelf,
  type SlotStatus,
  type StaffShelfCell,
} from "@retaileye/shared"
import {
  useFocusEffect,
  useLocalSearchParams,
  useNavigation,
  usePreventRemove,
  useRouter,
} from "expo-router"
import { ArrowLeft, Camera, CheckCircle2 } from "lucide-react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { staffStore } from "../api/staff-store"
import {
  useCompleteSpotAuditMutation,
  useResolveCellWithActionMutation,
} from "../api/use-staff-mutations"
import {
  useStaffCapturedShelves,
  useStaffRefillRun,
  useStaffShelfCells,
  useStaffSpotAudits,
  useStaffStoreInfo,
} from "../api/use-staff-queries"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"
import { CellDetailSheet } from "./cell-detail-sheet"
import { ShelfGrid } from "./shelf-grid"

const ACTIONABLE_STATUS: Record<string, true> = { empty: true, wrong: true, low: true }

export function AnalysisScreen() {
  const router = useRouter()
  const navigation = useNavigation()
  const insets = useSafeAreaInsets()
  const { captureId, shiftId, taskId } = useLocalSearchParams<{
    captureId: string
    shiftId?: string
    taskId?: string
  }>()
  const shelfId = captureId || "Kệ 3"
  const effectiveShiftId = shiftId ?? staffStore.activeShiftId(shelfId)

  const cellsQuery = useStaffShelfCells(shelfId)
  const storeQuery = useStaffStoreInfo()
  const spotAuditsQuery = useStaffSpotAudits()
  const capturedQuery = useStaffCapturedShelves()
  const activeTask = taskId ? spotAuditsQuery.data?.find((t) => t.id === taskId) : undefined
  const refillQuery = useStaffRefillRun(
    effectiveShiftId ?? undefined,
    activeTask?.shelves ?? (effectiveShiftId ? undefined : [shelfId]),
  )
  const resolveActionMutation = useResolveCellWithActionMutation()
  const completeSpotAuditMutation = useCompleteSpotAuditMutation()

  const [selectedCell, setSelectedCell] = useState<StaffShelfCell | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [picked, setPicked] = useState<Record<string, boolean>>(() =>
    staffStore.listPicked(effectiveShiftId ?? ""),
  )
  const allowLeaveRef = useRef(false)

  const closeSheets = useCallback(() => {
    setSelectedCell(null)
    setBackroomTarget(null)
  }, [])
  useFocusCleanup(closeSheets)

  const cells = cellsQuery.data ?? []
  const run = refillQuery.data
  const captured = capturedQuery.data ?? {}
  const phase = deriveShiftPhase({
    capturedCount: run?.capturedCount ?? 0,
    shelfCount: run?.shelfCount ?? 0,
    totalCells: run?.totalCells ?? 0,
  })
  const progress = formatShiftProgress({
    capturedCount: run?.capturedCount ?? 0,
    shelfCount: run?.shelfCount ?? 0,
    totalCells: 0,
  })
  const nextShelf = run ? nextUncapturedShelf(run.shelfIds, captured) : null
  const remainingShelves = run ? run.shelfIds.filter((id) => !captured[id]) : []
  const issueCells = cells.filter((c) => ACTIONABLE_STATUS[c.status])
  const pendingAfterCells = issueCells.filter((c) => !staffStore.isBackroomReported(shelfId, c.pos))
  const pickedComplete = run ? isPickedComplete(run.pickRows, picked) : false
  const firstFillShelf = run?.shelfRows[0]?.shelf ?? null
  const totalUnits = (run?.pickRows ?? []).reduce((sum, row) => sum + row.totalNeeded, 0)
  const viewedCaptured = Boolean(captured[shelfId])
  // Ngày cập nhật planogram không phục vụ quyết định nào trên màn này.
  const planogramLabel = (storeQuery.data?.planogram ?? "v3").replace(/\s*\([^)]*\)\s*$/, "")

  useFocusEffect(
    useCallback(() => {
      void cellsQuery.refetch()
      void capturedQuery.refetch()
      void refillQuery.refetch()
      setPicked(staffStore.listPicked(effectiveShiftId ?? ""))
      allowLeaveRef.current = false
    }, [cellsQuery.refetch, capturedQuery.refetch, refillQuery.refetch, effectiveShiftId]),
  )

  const countByStatus = (status: SlotStatus) => cells.filter((c) => c.status === status).length
  const unreadCount = countByStatus("unchecked")

  function showToast(msg: string) {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 2600)
  }

  function leaveTo(fn: () => void) {
    allowLeaveRef.current = true
    fn()
  }

  function openAfterCamera(targets: StaffShelfCell[]) {
    if (targets.length === 0) return
    const queue = targets.map((c) => ({
      shelf: shelfId,
      pos: c.pos,
      sku: c.sku,
      facing: c.facing,
    }))
    leaveTo(() => {
      router.push({
        pathname: "/(app)/restock",
        params: { queue: JSON.stringify(queue) },
      })
    })
  }

  function openFillQueue() {
    if (!run || run.shelfRows.length === 0) return
    const queue = run.shelfRows.flatMap((row) =>
      row.cells.map((c) => ({ shelf: row.shelf, pos: c.pos, sku: c.sku, facing: c.facing })),
    )
    leaveTo(() => {
      router.push({
        pathname: "/(app)/restock",
        params: { queue: JSON.stringify(queue) },
      })
    })
  }

  useEffect(() => {
    setSelectedCell(null)
    setBackroomTarget(null)
    setToastMessage(null)
  }, [shelfId])

  function selectShelf(id: string) {
    if (id === shelfId) return
    router.setParams({ captureId: id })
  }

  function openCapture(target: string) {
    const inTask = Boolean(activeTask?.shelves?.includes(target))
    leaveTo(() => {
      router.push({
        pathname: "/(app)/capture",
        params: {
          shelfId: target,
          ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
          ...(inTask && taskId ? { taskId } : {}),
        },
      })
    })
  }

  function openRefillRun() {
    leaveTo(() => {
      router.push({
        pathname: "/(app)/refill-run",
        params: effectiveShiftId ? { shiftId: effectiveShiftId } : {},
      })
    })
  }

  usePreventRemove(
    phase === "capturing" &&
      remainingShelves.length > 0 &&
      !(activeTask && activeTask.status !== "Hoàn tất"),
    ({ data }) => {
      if (allowLeaveRef.current) {
        navigation.dispatch(data.action)
        return
      }
      Alert.alert(
        `Còn ${remainingShelves.length} kệ chưa chụp`,
        `${remainingShelves.slice(0, 4).join(", ")} vẫn được giữ lại. Chụp tiếp để chỉ đi kho một lần.`,
        [
          { text: "Chụp tiếp", style: "cancel" },
          {
            text: "Để sau",
            onPress: () => {
              allowLeaveRef.current = true
              navigation.dispatch(data.action)
            },
          },
        ],
      )
    },
  )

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
          {shelfId} · {planogramLabel}
        </Text>
        {viewedCaptured ? (
          <Pressable
            style={styles.reshootBtn}
            onPress={() => openCapture(shelfId)}
            accessibilityRole="button"
            accessibilityLabel="Chụp lại kệ"
            hitSlop={8}
          >
            <Camera size={18} color="#3F80EA" strokeWidth={2} />
            <Text style={styles.reshootText}>Chụp lại</Text>
          </Pressable>
        ) : null}
      </View>

      {toastMessage ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      {activeTask && staffStore.wasShelfRestockedDuringAudit(activeTask.id, shelfId) ? (
        <View style={styles.auditWarning}>
          <Text style={styles.auditWarningText}>
            Kệ đã được châm trước khi chụp kiểm tra đột xuất — ảnh không phản ánh trạng thái thật.
          </Text>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 82 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {run && run.shelfIds.length > 0 ? (
          <View style={styles.stripWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.stripScroll}
              contentContainerStyle={styles.stripRow}
              accessibilityRole="tablist"
              accessibilityLabel="Kệ trong ca"
            >
              {run.shelfIds.map((id) => {
                const isCaptured = Boolean(captured[id])
                const isCurrent = id === shelfId
                return (
                  <Pressable
                    key={id}
                    style={[
                      styles.chip,
                      isCaptured && styles.chipCaptured,
                      isCurrent && styles.chipCurrent,
                    ]}
                    onPress={() => selectShelf(id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isCurrent }}
                    accessibilityLabel={`${id}, ${isCaptured ? "đã chụp" : "chưa chụp"}`}
                    hitSlop={8}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isCaptured && styles.chipCapturedText,
                        isCurrent && styles.chipCurrentText,
                      ]}
                    >
                      {isCaptured ? "✓ " : ""}
                      {id}
                    </Text>
                  </Pressable>
                )
              })}
            </ScrollView>
            {progress ? <Text style={styles.stripProgress}>{progress}</Text> : null}
          </View>
        ) : null}

        {!viewedCaptured ? (
          <View style={styles.warnCard}>
            <Text style={styles.cleanTitle}>{shelfId} chưa chụp</Text>
            <Text style={styles.cleanSub}>
              Chụp kệ này để AI đọc các ô và gộp vào lượt châm của ca.
            </Text>
            <Pressable
              style={styles.nextShelfBtn}
              onPress={() => openCapture(shelfId)}
              accessibilityRole="button"
              accessibilityLabel={`Chụp ${shelfId}`}
            >
              <Text style={styles.nextShelfText}>Chụp kệ này</Text>
            </Pressable>
          </View>
        ) : cellsQuery.isLoading ? (
          <View style={styles.skeletonGrid} />
        ) : (
          <>
            <ShelfGrid cells={cells} onCellPress={(cell) => setSelectedCell(cell)} />

            <View style={styles.legendRow}>
              {(["ok", "empty", "low", "wrong", "unchecked"] as const)
                .filter((status) => status === "ok" || countByStatus(status) > 0)
                .map((status) => {
                  const visual = SLOT_STATUS_VISUAL[status]
                  return (
                    <View key={status} style={styles.legendItem}>
                      <visual.Icon size={12} color={visual.color} strokeWidth={2.5} />
                      <Text style={styles.legendText}>
                        {visual.label} {countByStatus(status)}
                      </Text>
                    </View>
                  )
                })}
            </View>
          </>
        )}

        {viewedCaptured && !cellsQuery.isLoading && issueCells.length === 0 && unreadCount === 0 ? (
          <View style={styles.cleanCard}>
            <CheckCircle2 size={28} color="#4BBF73" strokeWidth={2} />
            <Text style={styles.cleanTitle}>{shelfId} đạt chuẩn</Text>
            {nextShelf ? (
              <Text style={styles.cleanSub}>
                Còn {remainingShelves.length} kệ chưa chụp ({remainingShelves.join(", ")})
              </Text>
            ) : null}
            {nextShelf ? (
              <Pressable
                style={styles.nextShelfBtn}
                onPress={() => openCapture(nextShelf)}
                accessibilityRole="button"
                accessibilityLabel={`Chụp ${nextShelf}`}
              >
                <Text style={styles.nextShelfText}>Chụp {nextShelf}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : viewedCaptured && !cellsQuery.isLoading && issueCells.length === 0 ? (
          <View style={styles.warnCard}>
            <Text style={styles.cleanTitle}>Còn {unreadCount} ô chưa đọc</Text>
            <Text style={styles.cleanSub}>Chụp lại kệ để AI đọc các ô còn lại</Text>
            <Pressable
              style={styles.nextShelfBtn}
              onPress={() => openCapture(shelfId)}
              accessibilityRole="button"
              accessibilityLabel="Chụp lại kệ"
            >
              <Text style={styles.nextShelfText}>Chụp lại kệ</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.refillSection}>
          {phase === "capturing" ? (
            <>
              <Text style={styles.refillTitle}>Hàng cần lấy</Text>
              <Text style={styles.refillSub}>
                Chụp hết {run?.shelfCount ?? 0} kệ để xem danh sách — đi kho 1 lần
              </Text>
              {remainingShelves.length > 0 ? (
                <Text style={styles.refillWarn}>
                  Còn {remainingShelves.length} kệ: {remainingShelves.join(", ")}
                </Text>
              ) : null}
            </>
          ) : (
            <>
              <View style={styles.refillHeader}>
                <Text style={styles.refillTitle}>
                  {run && run.pickRows.length > 0
                    ? `Hàng cần lấy · ${run.pickRows.length} loại · ${totalUnits} chai`
                    : "Hàng cần lấy"}
                </Text>
                {run && run.pickRows.length > 3 ? (
                  <Pressable
                    onPress={openRefillRun}
                    accessibilityRole="button"
                    accessibilityLabel="Xem tất cả hàng cần lấy"
                    hitSlop={8}
                  >
                    <Text style={styles.refillLink}>Xem tất cả ({run.pickRows.length})</Text>
                  </Pressable>
                ) : null}
              </View>

              {run && run.pickRows.length > 0 ? (
                run.pickRows.slice(0, 3).map((row) => {
                  const locations = groupLocationsByShelf(row.locations)
                  return (
                    <Pressable
                      key={row.sku}
                      style={styles.refillRow}
                      onPress={openRefillRun}
                      accessibilityRole="button"
                      accessibilityLabel={`Xem lượt châm của ca, ${row.sku} cần ${row.totalNeeded} chai`}
                    >
                      <View style={[styles.refillDot, { backgroundColor: row.skuColor }]} />
                      <Text style={styles.refillText} numberOfLines={2}>
                        {row.sku} — {row.totalNeeded} chai
                        {locations.length > 1
                          ? ` — ${locations.map((l) => `${l.shelf} · ${l.needed}`).join(", ")}`
                          : ""}
                      </Text>
                      <Text style={styles.refillChevron}>›</Text>
                    </Pressable>
                  )
                })
              ) : (
                <Text style={styles.refillEmpty}>Không có hàng cần lấy</Text>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {activeTask && activeTask.status !== "Hoàn tất" ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {(() => {
            const capturedCount = activeTask.capturedShelves?.length ?? 0
            const totalShelves = activeTask.shelves?.length ?? 0
            const allShelvesCaptured = totalShelves > 0 && capturedCount >= totalShelves

            if (pendingAfterCells.length > 0 && allShelvesCaptured) {
              return (
                <Pressable
                  style={styles.primaryCta}
                  onPress={() => openAfterCamera(pendingAfterCells)}
                  accessibilityRole="button"
                  accessibilityLabel={`Chụp After ${pendingAfterCells.length} ô`}
                >
                  <Text style={styles.primaryCtaText} numberOfLines={1}>
                    Chụp After ({pendingAfterCells.length} ô)
                  </Text>
                </Pressable>
              )
            }

            if (allShelvesCaptured) {
              return (
                <Pressable
                  style={styles.primaryCta}
                  disabled={completeSpotAuditMutation.isPending}
                  onPress={() => {
                    completeSpotAuditMutation.mutate(activeTask.id, {
                      onSuccess: (res) => {
                        if (!res.ok) {
                          showToast(res.reason)
                          return
                        }
                        showToast("Đã hoàn tất nhiệm vụ đột xuất")
                        router.replace("/(app)/(tabs)/tasks")
                      },
                    })
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Hoàn tất nhiệm vụ"
                >
                  <Text style={styles.primaryCtaText}>Hoàn tất nhiệm vụ</Text>
                </Pressable>
              )
            }

            return (
              <Pressable
                style={styles.primaryCta}
                onPress={() => {
                  leaveTo(() =>
                    router.push({
                      pathname: "/(app)/capture",
                      params: { taskId: activeTask.id },
                    }),
                  )
                }}
                accessibilityRole="button"
                accessibilityLabel="Chụp kệ tiếp theo"
              >
                <Text style={styles.primaryCtaText}>
                  Chụp kệ tiếp theo ({capturedCount}/{totalShelves})
                </Text>
              </Pressable>
            )
          })()}
        </View>
      ) : phase === "capturing" && nextShelf ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            style={styles.primaryCta}
            onPress={() => openCapture(nextShelf)}
            accessibilityRole="button"
            accessibilityLabel={`Chụp ${nextShelf}`}
          >
            <Text style={styles.primaryCtaText} numberOfLines={1}>
              Chụp {nextShelf}
            </Text>
          </Pressable>
        </View>
      ) : phase === "picking" ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {pickedComplete && firstFillShelf ? (
            <Pressable
              style={styles.primaryCta}
              onPress={openFillQueue}
              accessibilityRole="button"
              accessibilityLabel={`Châm ${firstFillShelf}`}
            >
              <Text style={styles.primaryCtaText}>Châm {firstFillShelf}</Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.primaryCta}
              onPress={openRefillRun}
              accessibilityRole="button"
              accessibilityLabel={`Đi lấy hàng ${run?.pickRows.length ?? 0} món`}
            >
              <Text style={styles.primaryCtaText}>Đi lấy hàng · {totalUnits} chai</Text>
            </Pressable>
          )}
        </View>
      ) : null}

      <CellDetailSheet
        cell={selectedCell}
        shelfId={shelfId}
        onClose={() => setSelectedCell(null)}
        onRestockCell={(cell) => openAfterCamera([cell])}
        onReportBackroom={(cell) =>
          setBackroomTarget({ shelf: shelfId, pos: cell.pos, sku: cell.sku })
        }
        onReportAiWrong={(cell, reason) => {
          resolveActionMutation.mutate(
            { shelf: shelfId, pos: cell.pos, action: "hệ thống nhận diện sai", reason },
            {
              onSuccess: () => showToast(`Đã ghi nhận ${cell.pos}: hệ thống nhận diện sai`),
            },
          )
        }}
      />

      <BackroomSheet
        target={backroomTarget}
        onClose={() => setBackroomTarget(null)}
        onSubmitted={(sku, qty) => {
          if (backroomTarget) {
            resolveActionMutation.mutate({
              shelf: shelfId,
              pos: backroomTarget.pos,
              action: "Hết kho",
              reason: `Báo hết kho (${qty})`,
            })
          }
          showToast(`Đã báo hết kho ${sku} (${qty})`)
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
    flex: 1,
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "500",
  },
  reshootBtn: {
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  reshootText: {
    color: "#3F80EA",
    fontSize: 13.5,
    fontWeight: "500",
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
  scrollContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  stripWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stripScroll: {
    flex: 1,
  },
  stripRow: {
    gap: 8,
    paddingVertical: 2,
  },
  stripProgress: {
    color: "#94989B",
    fontSize: 12,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  chipCaptured: {
    borderColor: "#4BBF73",
  },
  chipCurrent: {
    backgroundColor: "#3F80EA",
    borderColor: "#3F80EA",
  },
  chipText: {
    color: "#94989B",
    fontSize: 13,
    fontWeight: "500",
  },
  chipCapturedText: {
    color: "#A9ACB3",
  },
  chipCurrentText: {
    color: "#FFFFFF",
  },
  skeletonGrid: {
    height: 230,
    borderRadius: 12,
    backgroundColor: "#293042",
    opacity: 0.65,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    backgroundColor: "#293042",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
  },
  legendText: {
    color: "#A9ACB3",
    fontSize: 12,
    fontWeight: "500",
  },
  refillChevron: {
    color: "#7F838E",
    fontSize: 18,
  },
  cleanCard: {
    backgroundColor: "rgba(75, 191, 115, 0.14)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#4BBF73",
    padding: 20,
    alignItems: "center",
    gap: 10,
  },
  warnCard: {
    backgroundColor: "rgba(204, 139, 55, 0.14)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CC8B37",
    padding: 20,
    alignItems: "center",
    gap: 10,
  },
  cleanTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  cleanSub: {
    color: "#A9ACB3",
    fontSize: 13,
    textAlign: "center",
  },
  nextShelfBtn: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#4BBF73",
    alignItems: "center",
    justifyContent: "center",
  },
  nextShelfText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  refillSection: {
    gap: 10,
  },
  refillHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  refillTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  refillLink: {
    color: "#3F80EA",
    fontSize: 13,
    fontWeight: "500",
  },
  refillSub: {
    color: "#A9ACB3",
    fontSize: 13,
  },
  refillWarn: {
    color: "#CC8B37",
    fontSize: 12.5,
  },
  refillRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#293042",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  refillDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  refillText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "400",
  },
  refillEmpty: {
    color: "#7F838E",
    fontSize: 13,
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
  bottomRow: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryCta: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    backgroundColor: "#293042",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryCtaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  primaryCta: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryCtaFlex: {
    flex: 1.4,
  },
  primaryCtaText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  auditWarning: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(204, 139, 55, 0.4)",
    backgroundColor: "rgba(204, 139, 55, 0.12)",
  },
  auditWarningText: {
    color: "#CC8B37",
    fontSize: 12,
  },
})
