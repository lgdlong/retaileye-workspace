import { isLowConfidence, type SlotStatus, type StaffShelfCell } from "@retaileye/shared"
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router"
import { ArrowLeft, Camera, CheckCircle2 } from "lucide-react-native"
import { useCallback, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { staffStore } from "../api/staff-store"
import {
  useCompleteSpotAuditMutation,
  useResolveCellWithActionMutation,
} from "../api/use-staff-mutations"
import { useStaffShelfCells, useStaffSpotAudits, useStaffStoreInfo } from "../api/use-staff-queries"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"
import { CellDetailSheet } from "./cell-detail-sheet"
import { ShelfGrid } from "./shelf-grid"

const ACTIONABLE_STATUSES = new Set<SlotStatus>(["empty", "wrong", "low"])

export function AnalysisScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { captureId, shiftId, taskId } = useLocalSearchParams<{
    captureId: string
    shiftId?: string
    taskId?: string
  }>()
  const shelfId = captureId || "Kệ 3"

  const cellsQuery = useStaffShelfCells(shelfId)
  const storeQuery = useStaffStoreInfo()
  const spotAuditsQuery = useStaffSpotAudits()
  const resolveActionMutation = useResolveCellWithActionMutation()
  const completeSpotAuditMutation = useCompleteSpotAuditMutation()
  const activeTask = taskId ? spotAuditsQuery.data?.find((t) => t.id === taskId) : undefined

  const [selectedCell, setSelectedCell] = useState<StaffShelfCell | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [aiWrongPos, setAiWrongPos] = useState<string | null>(null)
  const [aiWrongReason, setAiWrongReason] = useState("")

  const closeSheets = useCallback(() => {
    setSelectedCell(null)
    setBackroomTarget(null)
    setAiWrongPos(null)
  }, [])
  useFocusCleanup(closeSheets)

  const cells = cellsQuery.data ?? []
  const issueCells = cells.filter((c) => ACTIONABLE_STATUSES.has(c.status))
  const pendingAfterCells = issueCells.filter((c) => !staffStore.isBackroomReported(shelfId, c.pos))

  useFocusEffect(
    useCallback(() => {
      void cellsQuery.refetch()
    }, [cellsQuery.refetch]),
  )

  const countByStatus = (status: SlotStatus) => cells.filter((c) => c.status === status).length

  function showToast(msg: string) {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 2600)
  }

  function openAfterCamera(targets: StaffShelfCell[]) {
    if (targets.length === 0) return
    const queue = targets.map((c) => ({
      shelf: shelfId,
      pos: c.pos,
      sku: c.sku,
      facing: c.facing,
    }))
    router.push({
      pathname: "/(app)/restock",
      params: { queue: JSON.stringify(queue) },
    })
  }

  function addToRefillRun(targets: StaffShelfCell[]) {
    if (targets.length === 0) return
    for (const t of targets) {
      staffStore.addToRefillRun(shelfId, t.pos)
    }
    showToast(
      targets.length === 1
        ? `Đã đưa ${targets[0]?.pos ?? ""} vào Lượt châm của ca`
        : `Đã đưa ${targets.length} ô vào Lượt châm của ca`,
    )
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
          {shelfId} · {storeQuery.data?.planogram ?? "v3"}
        </Text>
        <Pressable
          style={styles.reshootBtn}
          onPress={() =>
            router.push({
              pathname: "/(app)/capture",
              params: { shelfId, ...(shiftId ? { shiftId } : {}) },
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Chụp lại kệ"
          hitSlop={8}
        >
          <Camera size={18} color="#3F80EA" strokeWidth={2} />
          <Text style={styles.reshootText}>Chụp lại</Text>
        </Pressable>
      </View>

      {toastMessage ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 82 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {cellsQuery.isLoading ? (
          <View style={styles.skeletonGrid} />
        ) : (
          <>
            <ShelfGrid cells={cells} onCellPress={(cell) => setSelectedCell(cell)} />

            <View style={styles.legendRow}>
              {(["ok", "empty", "low", "wrong", "unchecked"] as const).map((status) => {
                const visual = SLOT_STATUS_VISUAL[status]
                return (
                  <Text key={status} style={[styles.legendItem, { color: visual.color }]}>
                    {visual.symbol}
                    {countByStatus(status)}
                  </Text>
                )
              })}
            </View>
          </>
        )}

        {!cellsQuery.isLoading && issueCells.length === 0 ? (
          <View style={styles.cleanCard}>
            <CheckCircle2 size={28} color="#4BBF73" strokeWidth={2} />
            <Text style={styles.cleanTitle}>Kệ đạt chuẩn</Text>
            <Pressable
              style={styles.nextShelfBtn}
              onPress={() =>
                router.replace({
                  pathname: "/(app)/capture",
                  params: shiftId ? { shiftId } : {},
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Chụp kệ tiếp"
            >
              <Text style={styles.nextShelfText}>Chụp kệ tiếp</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.issueSection}>
            <Text style={styles.sectionTitle}>{issueCells.length} ô cần xử lý</Text>
            {issueCells.map((cell) => {
              const visual = SLOT_STATUS_VISUAL[cell.status]
              const isBackroom = staffStore.isBackroomReported(shelfId, cell.pos)
              const lowConf = isLowConfidence(cell.conf)
              return (
                <View key={cell.pos} style={styles.issueCard}>
                  <View style={styles.issueTop}>
                    <Text style={styles.issueTitle}>
                      {cell.pos} · {cell.sku}
                    </Text>
                    <Text style={[styles.issueStatus, { color: visual.color }]}>
                      {visual.symbol} {visual.label} ({cell.facing})
                    </Text>
                    {lowConf || isBackroom ? (
                      <View style={styles.badgeRow}>
                        {lowConf ? (
                          <Text style={styles.lowConfBadge}>Hệ thống chưa chắc</Text>
                        ) : null}
                        {isBackroom ? (
                          <Text style={styles.backroomBadge}>Đã báo hết kho</Text>
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.issueActions}>
                    <Pressable
                      style={styles.fillBtn}
                      onPress={() => openAfterCamera([cell])}
                      accessibilityRole="button"
                      accessibilityLabel={
                        lowConf
                          ? `Sửa & chụp After ô ${cell.pos}`
                          : `Châm & chụp After ô ${cell.pos}`
                      }
                    >
                      <Text style={styles.fillText} numberOfLines={1}>
                        {lowConf ? "Sửa & chụp After" : "Châm & chụp After"}
                      </Text>
                    </Pressable>
                    <View style={styles.secondaryActions}>
                      <Pressable
                        style={styles.outlineBtn}
                        onPress={() =>
                          setBackroomTarget({ shelf: shelfId, pos: cell.pos, sku: cell.sku })
                        }
                        accessibilityRole="button"
                        accessibilityLabel={`Báo hết kho ${cell.sku}`}
                      >
                        <Text style={styles.outlineText} numberOfLines={1}>
                          Hết kho
                        </Text>
                      </Pressable>
                      <Pressable
                        style={styles.outlineBtn}
                        onPress={() => {
                          setAiWrongPos(cell.pos)
                          setAiWrongReason("")
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Báo hệ thống nhận diện sai ô ${cell.pos}`}
                      >
                        <Text style={styles.outlineText} numberOfLines={2}>
                          Hệ thống nhận diện sai
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                  {aiWrongPos === cell.pos ? (
                    <View style={styles.reasonRow}>
                      <TextInput
                        style={styles.reasonInput}
                        value={aiWrongReason}
                        onChangeText={setAiWrongReason}
                        placeholder="Nhập lý do hệ thống nhận diện sai"
                        placeholderTextColor="#7F838E"
                        accessibilityLabel="Lý do hệ thống nhận diện sai"
                      />
                      <Pressable
                        style={[
                          styles.reasonConfirm,
                          !aiWrongReason.trim() && styles.reasonConfirmDisabled,
                        ]}
                        disabled={!aiWrongReason.trim()}
                        onPress={() => {
                          const reason = aiWrongReason.trim()
                          if (!reason) return
                          resolveActionMutation.mutate(
                            {
                              shelf: shelfId,
                              pos: cell.pos,
                              action: "hệ thống nhận diện sai",
                              reason,
                            },
                            {
                              onSuccess: () => {
                                showToast(`Đã ghi nhận ô ${cell.pos}: hệ thống nhận diện sai`)
                                setAiWrongPos(null)
                                setAiWrongReason("")
                              },
                            },
                          )
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Xác nhận hệ thống nhận diện sai ô ${cell.pos}`}
                      >
                        <Text style={styles.reasonConfirmText}>Ghi nhận</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              )
            })}
          </View>
        )}
      </ScrollView>

      {activeTask && activeTask.status !== "Hoàn tất" ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {(() => {
            const capturedCount = activeTask.capturedShelves?.length ?? 0
            const totalShelves = activeTask.shelves?.length ?? 0
            const allShelvesCaptured = totalShelves > 0 && capturedCount >= totalShelves

            if (pendingAfterCells.length > 0) {
              return (
                <View style={styles.bottomRow}>
                  {!allShelvesCaptured ? (
                    <Pressable
                      style={styles.secondaryCta}
                      onPress={() => {
                        router.push({
                          pathname: "/(app)/capture",
                          params: { taskId: activeTask.id },
                        })
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Chụp kệ tiếp theo ${capturedCount}/${totalShelves}`}
                    >
                      <Text style={styles.secondaryCtaText} numberOfLines={1}>
                        Kệ tiếp ({capturedCount}/{totalShelves})
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    style={[styles.primaryCta, !allShelvesCaptured && styles.primaryCtaFlex]}
                    onPress={() => openAfterCamera(pendingAfterCells)}
                    accessibilityRole="button"
                    accessibilityLabel={`Chụp After ${pendingAfterCells.length} ô`}
                  >
                    <Text style={styles.primaryCtaText} numberOfLines={1}>
                      Chụp After ({pendingAfterCells.length} ô)
                    </Text>
                  </Pressable>
                </View>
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
                  router.push({
                    pathname: "/(app)/capture",
                    params: { taskId: activeTask.id },
                  })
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
      ) : issueCells.length > 0 ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            style={styles.primaryCta}
            onPress={() => {
              addToRefillRun(issueCells)
              router.push({
                pathname: "/(app)/refill-run",
                params: shiftId ? { shiftId } : {},
              })
            }}
            accessibilityRole="button"
            accessibilityLabel={`Mở lượt châm của ca ${issueCells.length} ô`}
          >
            <Text style={styles.primaryCtaText}>Mở lượt châm của ca ({issueCells.length} ô)</Text>
          </Pressable>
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
  skeletonGrid: {
    height: 230,
    borderRadius: 12,
    backgroundColor: "#293042",
    opacity: 0.65,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#293042",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    paddingVertical: 8,
  },
  legendItem: {
    fontSize: 13,
    fontWeight: "500",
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
  cleanTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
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
  issueSection: {
    gap: 10,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  issueCard: {
    backgroundColor: "#293042",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#545968",
    padding: 12,
    gap: 10,
  },
  issueTop: {
    gap: 4,
  },
  issueTitle: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
  issueStatus: {
    fontSize: 12.5,
    fontWeight: "500",
  },
  issueActions: {
    gap: 8,
  },
  secondaryActions: {
    flexDirection: "row",
    gap: 8,
  },
  outlineBtn: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  outlineText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
  fillBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  fillText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
    textAlign: "center",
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
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  lowConfBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: "rgba(204, 139, 55, 0.2)",
    color: "#CC8B37",
    fontSize: 11,
    fontWeight: "500",
  },
  backroomBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: "rgba(127, 131, 142, 0.22)",
    color: "#A9ACB3",
    fontSize: 11,
    fontWeight: "500",
  },
  reasonRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  reasonInput: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#545968",
    backgroundColor: "#202634",
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "400",
    paddingHorizontal: 10,
  },
  reasonConfirm: {
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  reasonConfirmDisabled: {
    opacity: 0.45,
  },
  reasonConfirmText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
})
