import type { StaffShift } from "@retaileye/shared"
import { useRouter } from "expo-router"
import { Camera, LogOut, User, Zap } from "lucide-react-native"
import { useCallback, useEffect, useState } from "react"
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useMobileLogout } from "@/features/auth"
import { useAcceptSpotAuditMutation } from "../api/use-staff-mutations"
import {
  useStaffCapturedShelves,
  useStaffShifts,
  useStaffSpotAudits,
  useStaffStoreInfo,
} from "../api/use-staff-queries"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { shiftShelfIds } from "../lib/shift-shelves"
import { StaffSheet } from "./staff-sheet"

type ShiftSegment = "today" | "week"

function statusPillColors(status: StaffShift["status"]) {
  if (status === "Đã xong") {
    return { bg: "rgba(75, 191, 115, 0.16)", text: "#4BBF73" }
  }
  if (status === "Đang làm") {
    return { bg: "rgba(204, 139, 55, 0.18)", text: "#CC8B37" }
  }
  return { bg: "rgba(127, 131, 142, 0.18)", text: "#A9ACB3" }
}

export function ShiftsScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const logout = useMobileLogout()
  const [segment, setSegment] = useState<ShiftSegment>("today")
  const [accountSheetOpen, setAccountSheetOpen] = useState(false)

  const shiftsQuery = useStaffShifts()
  const capturedQuery = useStaffCapturedShelves()
  const storeQuery = useStaffStoreInfo()
  const spotAuditsQuery = useStaffSpotAudits()
  const acceptMutation = useAcceptSpotAuditMutation()
  const [spotError, setSpotError] = useState<string | null>(null)

  const currentStaff = storeQuery.data?.staff ?? ""
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])

  function formatCountdown(deadlineIso: string | null | undefined): string | null {
    if (!deadlineIso) return null
    const target = new Date(deadlineIso).getTime()
    if (Number.isNaN(target)) return null
    const diffSec = Math.max(0, Math.floor((target - nowMs) / 1000))
    if (diffSec === 0) return "Hết hạn"
    if (diffSec >= 86_400) return null
    const hrs = Math.floor(diffSec / 3600)
    const mins = Math.floor((diffSec % 3600) / 60)
    return hrs > 0 ? `còn ${hrs}g${String(mins).padStart(2, "0")}p` : `còn ${mins}p`
  }

  const visibleSpotAudits = (spotAuditsQuery.data ?? []).filter(
    (t) => t.status === "Mở" || t.status === "Đã nhận",
  )
  const spotCards = segment === "today" ? visibleSpotAudits : []

  const closeSheets = useCallback(() => {
    setAccountSheetOpen(false)
  }, [])
  useFocusCleanup(closeSheets)

  const list =
    segment === "today" ? (shiftsQuery.data?.today ?? []) : (shiftsQuery.data?.week ?? [])

  function openCapture(shift?: StaffShift) {
    const capturedMap = capturedQuery.data ?? {}
    const ids = shift ? shiftShelfIds(shift.shelves) : []
    const shelfId = ids.find((id) => !capturedMap[id]) ?? ids[0]
    router.push({
      pathname: "/(app)/capture",
      params: {
        ...(shift ? { shiftId: shift.id } : {}),
        ...(shelfId ? { shelfId } : {}),
      },
    })
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Ca kiểm tra</Text>
        <View style={styles.appBarActions}>
          <Pressable
            style={styles.quickCaptureBtn}
            onPress={() => openCapture()}
            accessibilityRole="button"
            accessibilityLabel="Chụp kệ nhanh"
            hitSlop={8}
          >
            <Camera size={18} color="#FFFFFF" strokeWidth={2} />
            <Text style={styles.quickCaptureText}>Chụp nhanh</Text>
          </Pressable>
          <Pressable
            style={styles.avatarBtn}
            onPress={() => setAccountSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Tài khoản nhân viên"
            hitSlop={8}
          >
            <User size={20} color="#FFFFFF" strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      <View style={styles.segmentWrap}>
        <Pressable
          style={[styles.segmentBtn, segment === "today" && styles.segmentBtnActive]}
          onPress={() => setSegment("today")}
          accessibilityRole="button"
          accessibilityLabel="Hôm nay"
        >
          <Text style={[styles.segmentText, segment === "today" && styles.segmentTextActive]}>
            Hôm nay
          </Text>
        </Pressable>
        <Pressable
          style={[styles.segmentBtn, segment === "week" && styles.segmentBtnActive]}
          onPress={() => setSegment("week")}
          accessibilityRole="button"
          accessibilityLabel="Tuần này"
        >
          <Text style={[styles.segmentText, segment === "week" && styles.segmentTextActive]}>
            Tuần này
          </Text>
        </Pressable>
      </View>

      {shiftsQuery.isError ? (
        <Pressable
          style={styles.errorBanner}
          onPress={() => void shiftsQuery.refetch()}
          accessibilityRole="button"
          accessibilityLabel="Thử tải lại danh sách ca"
        >
          <Text style={styles.errorBannerText}>Không tải được ca · Chạm để thử lại</Text>
        </Pressable>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={shiftsQuery.isRefetching}
            onRefresh={() => void shiftsQuery.refetch()}
            tintColor="#3F80EA"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {spotError ? <Text style={styles.spotErrorText}>{spotError}</Text> : null}
        {!shiftsQuery.isLoading
          ? spotCards.map((task) => {
              const shelfLabel =
                task.shelves && task.shelves.length > 0 ? task.shelves.join(", ") : task.shelf
              const isOpen = task.status === "Mở"
              const isMine = task.assignee === currentStaff
              const rawFirstShelf = task.shelves?.[0] ?? task.shelf
              const firstShelfId = rawFirstShelf
                .replace(/\s*\(.*\)$/, "")
                .split(",")[0]
                ?.trim()
              const totalShelves = task.shelves?.length ?? 0
              const capturedCount = task.capturedShelves?.length ?? 0
              const countdown = formatCountdown(task.deadlineIso)
              return (
                <Pressable
                  key={task.id}
                  style={[styles.card, styles.cardUrgent]}
                  disabled={isOpen || !isMine}
                  onPress={() => {
                    if (isOpen || !isMine) return
                    router.push({
                      pathname: "/(app)/capture",
                      params: {
                        taskId: task.id,
                        ...(firstShelfId ? { shelfId: firstShelfId } : {}),
                      },
                    })
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Đột xuất ${shelfLabel}`}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.titleRow}>
                      <Zap size={16} color="#CC8B37" strokeWidth={2} />
                      <Text style={styles.cardTitle}>Đột xuất · {countdown ?? task.deadline}</Text>
                    </View>
                    <View
                      style={[
                        styles.pill,
                        {
                          backgroundColor: isOpen
                            ? "rgba(63, 128, 234, 0.18)"
                            : "rgba(204, 139, 55, 0.18)",
                        },
                      ]}
                    >
                      <Text style={[styles.pillText, { color: isOpen ? "#3F80EA" : "#CC8B37" }]}>
                        {isOpen ? "Chưa chụp" : "Đang làm"}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardShelves}>{shelfLabel}</Text>
                  <Text style={styles.cardProgress}>
                    {capturedCount}/{totalShelves} kệ chụp
                  </Text>
                  {isOpen ? (
                    <Pressable
                      style={styles.spotAcceptBtn}
                      disabled={acceptMutation.isPending}
                      onPress={(e) => {
                        e.stopPropagation()
                        setSpotError(null)
                        acceptMutation.mutate(task.id, {
                          onSuccess: (res) => {
                            if (!res.ok) {
                              setSpotError(res.reason)
                              return
                            }
                            router.push({
                              pathname: "/(app)/capture",
                              params: {
                                taskId: task.id,
                                ...(firstShelfId ? { shelfId: firstShelfId } : {}),
                              },
                            })
                          },
                        })
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Nhận nhiệm vụ ${task.id}`}
                    >
                      <Text style={styles.spotAcceptBtnText}>Nhận</Text>
                    </Pressable>
                  ) : !isMine ? (
                    <Text style={styles.cardProgress}>Người nhận: {task.assignee ?? "—"}</Text>
                  ) : null}
                </Pressable>
              )
            })
          : null}
        {shiftsQuery.isLoading ? (
          <View style={styles.skeletonGroup}>
            {[1, 2, 3].map((idx) => (
              <View key={idx} style={styles.skeletonCard} />
            ))}
          </View>
        ) : list.length === 0 && spotCards.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Hôm nay chưa có ca nào được giao</Text>
            <Pressable
              style={styles.emptyCta}
              onPress={() => openCapture()}
              accessibilityRole="button"
              accessibilityLabel="Chụp tự do"
            >
              <Text style={styles.emptyCtaText}>Chụp tự do</Text>
            </Pressable>
          </View>
        ) : (
          list.map((shift) => {
            const pill = statusPillColors(shift.status)
            return (
              <Pressable
                key={shift.id}
                style={[styles.card, shift.urgent && styles.cardUrgent]}
                onPress={() => openCapture(shift)}
                accessibilityRole="button"
                accessibilityLabel={`${shift.title ?? shift.titlePrefix ?? "Ca"} ${shift.shelves}`}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.titleRow}>
                    {shift.urgent ? <Zap size={16} color="#CC8B37" strokeWidth={2} /> : null}
                    <Text style={styles.cardTitle}>
                      {shift.title ?? `${shift.titlePrefix ?? ""}${shift.countdown ?? ""}`}
                    </Text>
                  </View>
                  <View style={[styles.pill, { backgroundColor: pill.bg }]}>
                    <Text style={[styles.pillText, { color: pill.text }]}>{shift.status}</Text>
                  </View>
                </View>

                <Text style={styles.cardShelves}>{shift.shelves}</Text>
                <Text style={styles.cardProgress}>{shift.progress}</Text>
                {shift.status === "Đang làm" ? (
                  <Pressable
                    style={styles.refillBtn}
                    onPress={(e) => {
                      e.stopPropagation()
                      router.push({
                        pathname: "/(app)/refill-run",
                        params: { shiftId: shift.id },
                      })
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Lượt châm của ca ${shift.id}`}
                  >
                    <Text style={styles.refillBtnText}>Lượt châm của ca</Text>
                  </Pressable>
                ) : null}
              </Pressable>
            )
          })
        )}
      </ScrollView>

      <StaffSheet
        visible={accountSheetOpen}
        title={storeQuery.data?.staff ?? "Nhân viên"}
        onClose={() => setAccountSheetOpen(false)}
      >
        <Text style={styles.storeMeta}>
          {storeQuery.data
            ? `${storeQuery.data.store} · Planogram ${storeQuery.data.planogram}`
            : "Store Staff"}
        </Text>
        <Pressable
          style={styles.logoutBtn}
          onPress={() => {
            setAccountSheetOpen(false)
            logout()
            router.replace("/(auth)/login")
          }}
          accessibilityRole="button"
          accessibilityLabel="Đăng xuất"
        >
          <LogOut size={18} color="#D9534F" strokeWidth={2} />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </Pressable>
      </StaffSheet>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#202634",
  },
  appBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  appBarTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "500",
  },
  appBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  quickCaptureBtn: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#3F80EA",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quickCaptureText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#293042",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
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
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "rgba(217, 83, 79, 0.2)",
    borderWidth: 1,
    borderColor: "#D9534F",
  },
  errorBannerText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    gap: 10,
  },
  skeletonGroup: {
    gap: 10,
  },
  skeletonCard: {
    height: 98,
    borderRadius: 12,
    backgroundColor: "#293042",
    opacity: 0.6,
  },
  emptyBox: {
    marginTop: 40,
    alignItems: "center",
    gap: 14,
  },
  emptyTitle: {
    color: "#A9ACB3",
    fontSize: 14,
  },
  emptyCta: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCtaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  card: {
    backgroundColor: "#293042",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#545968",
    padding: 14,
    gap: 6,
  },
  cardUrgent: {
    borderColor: "#3F80EA",
    borderWidth: 1.5,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
    flexShrink: 1,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 11.5,
    fontWeight: "500",
  },
  cardShelves: {
    color: "#A9ACB3",
    fontSize: 13.2,
    fontWeight: "400",
  },
  cardProgress: {
    color: "#7F838E",
    fontSize: 12.5,
    fontWeight: "400",
  },
  refillBtn: {
    marginTop: 6,
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#3F80EA",
    backgroundColor: "rgba(63, 128, 234, 0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  spotErrorText: {
    color: "#D9534F",
    fontSize: 12,
  },
  spotAcceptBtn: {
    marginTop: 4,
    minHeight: 40,
    borderRadius: 8,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  spotAcceptBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  refillBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  storeMeta: {
    color: "#A9ACB3",
    fontSize: 13.5,
  },
  logoutBtn: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D9534F",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    color: "#D9534F",
    fontSize: 14,
    fontWeight: "500",
  },
})
