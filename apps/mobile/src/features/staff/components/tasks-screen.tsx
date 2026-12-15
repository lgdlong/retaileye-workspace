import { parseTaskCell, type StaffAlertTab, type Task } from "@retaileye/shared"
import { useRouter } from "expo-router"
import { CheckCircle2, Search, X } from "lucide-react-native"
import { useCallback, useState } from "react"
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { staffStore } from "../api/staff-store"
import { useStaffAlerts, useStaffAssignedTasks } from "../api/use-staff-queries"
import { useFocusCleanup } from "../hooks/use-focus-cleanup"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"

type FilterChip = "all" | "empty" | "wrong" | "approval"

const FILTER_OPTIONS: { id: FilterChip; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "empty", label: "Trống" },
  { id: "wrong", label: "Sai SKU" },
  { id: "approval", label: "Chờ duyệt" },
]

export function TasksScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const alertsQuery = useStaffAlerts()
  const assignedTasksQuery = useStaffAssignedTasks()
  const assignedTasks = assignedTasksQuery.data ?? []

  const [activeTab, setActiveTab] = useState<StaffAlertTab>("pending")
  const [filter, setFilter] = useState<FilterChip>("all")
  const [searchText, setSearchText] = useState("")

  const dismissOnBlur = useCallback(() => {}, [])
  useFocusCleanup(dismissOnBlur)

  const allAlerts = alertsQuery.data ?? []
  const pendingCount = allAlerts.filter((a) => a.tab === "pending").length

  const filtered = allAlerts.filter((alert) => {
    if (alert.tab !== activeTab) return false
    if (filter === "empty" && alert.status !== "empty") return false
    if (filter === "wrong" && alert.status !== "wrong") return false
    if (filter === "approval" && !alert.pendingApproval) return false

    const q = searchText.trim().toLowerCase()
    if (q) {
      const hay = `${alert.shelf} ${alert.pos} ${alert.sku}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  function openAssignedTask(task: Task) {
    const cell = parseTaskCell(task)
    if (!cell) return
    const shelfCell = staffStore.cellsFor(cell.shelfId).find((c) => c.pos === cell.pos)
    const queue = [
      {
        shelf: cell.shelfId,
        pos: cell.pos,
        sku: shelfCell?.sku ?? task.target.split("—")[1]?.trim() ?? "",
        facing: shelfCell?.facing ?? "0/4",
      },
    ]
    router.push({
      pathname: "/(app)/restock",
      params: { queue: JSON.stringify(queue) },
    })
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Cần xử lý</Text>
      </View>

      <View style={styles.tabRow}>
        <Pressable
          style={[styles.tabBtn, activeTab === "pending" && styles.tabBtnActive]}
          onPress={() => setActiveTab("pending")}
          accessibilityRole="button"
          accessibilityLabel={`Cần xử lý ${pendingCount}`}
        >
          <Text style={[styles.tabText, activeTab === "pending" && styles.tabTextActive]}>
            Cần xử lý ({pendingCount})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabBtn, activeTab === "done" && styles.tabBtnActive]}
          onPress={() => setActiveTab("done")}
          accessibilityRole="button"
          accessibilityLabel="Đã xong"
        >
          <Text style={[styles.tabText, activeTab === "done" && styles.tabTextActive]}>
            Đã xong
          </Text>
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Search size={18} color="#7F838E" strokeWidth={2} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm SKU hoặc tên kệ..."
          placeholderTextColor="#7F838E"
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
        />
        {searchText ? (
          <Pressable
            onPress={() => setSearchText("")}
            accessibilityRole="button"
            accessibilityLabel="Xóa tìm kiếm"
            hitSlop={10}
          >
            <X size={18} color="#A9ACB3" strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id
          return (
            <Pressable
              key={opt.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setFilter(opt.id)}
              accessibilityRole="button"
              accessibilityLabel={`Lọc ${opt.label}`}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
            </Pressable>
          )
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={alertsQuery.isRefetching}
            onRefresh={() => void alertsQuery.refetch()}
            tintColor="#3F80EA"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "pending" && assignedTasks.length > 0 ? (
          <View style={styles.assignedSection}>
            <Text style={styles.assignedTitle}>Việc được giao ({assignedTasks.length})</Text>
            {assignedTasks.map((task) => (
              <Pressable
                key={task.id}
                style={styles.taskCard}
                onPress={() => openAssignedTask(task)}
                accessibilityRole="button"
                accessibilityLabel={`Việc được giao ${task.target}`}
              >
                <View style={styles.rowTop}>
                  <Text style={[styles.rowTitle, { flex: 1 }]}>{task.target}</Text>
                  <View
                    style={[
                      styles.priorityPill,
                      task.priority === "Gấp" && styles.priorityPillUrgent,
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        task.priority === "Gấp" && styles.priorityTextUrgent,
                      ]}
                    >
                      {task.priority}
                    </Text>
                  </View>
                </View>
                {task.note ? <Text style={styles.rowMeta}>{task.note}</Text> : null}
                <Text style={styles.rowMeta}>Hạn {task.deadline}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {alertsQuery.isLoading ? (
          <View style={styles.skeletonGroup}>
            {[1, 2, 3].map((idx) => (
              <View key={idx} style={styles.skeletonRow} />
            ))}
          </View>
        ) : filtered.length === 0 && (activeTab !== "pending" || assignedTasks.length === 0) ? (
          <View style={styles.emptyBox}>
            <CheckCircle2 size={32} color="#4BBF73" strokeWidth={2} />
            <Text style={styles.emptyText}>
              {activeTab === "pending"
                ? "Không còn cảnh báo nào"
                : "Chưa có việc nào hoàn thành hôm nay"}
            </Text>
          </View>
        ) : (
          filtered.map((alert) => {
            const visual = SLOT_STATUS_VISUAL[alert.status]
            return (
              <Pressable
                key={alert.id}
                style={styles.alertRow}
                onPress={() =>
                  router.push({
                    pathname: "/(app)/(tabs)/tasks/[taskId]",
                    params: { taskId: alert.id },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`${alert.shelf} ${alert.pos} ${alert.sku}`}
              >
                <View style={[styles.thumb, { borderColor: visual.color }]}>
                  <visual.Icon size={16} color={visual.color} strokeWidth={2.5} />
                </View>

                <View style={styles.rowBody}>
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>
                      {alert.shelf} · {alert.pos}
                    </Text>
                    {alert.pendingApproval ? (
                      <View style={styles.pendingPill}>
                        <Text style={styles.pendingText}>Chờ duyệt</Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={styles.rowSku}>{alert.sku}</Text>
                  <Text style={[styles.rowMeta, { color: visual.color }]}>
                    {visual.label} · {alert.time}
                  </Text>
                </View>
              </Pressable>
            )
          })
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#202634",
  },
  appBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  appBarTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "500",
  },
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: "#293042",
    borderRadius: 10,
    padding: 4,
    borderWidth: 1,
    borderColor: "#545968",
  },
  tabBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnActive: {
    backgroundColor: "#3F80EA",
  },
  tabText: {
    color: "#A9ACB3",
    fontSize: 13.5,
    fontWeight: "500",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 10,
    minHeight: 44,
    borderRadius: 10,
    backgroundColor: "#293042",
    borderWidth: 1,
    borderColor: "#545968",
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13.5,
  },
  chipsScroll: {
    flexGrow: 0,
    marginBottom: 10,
  },
  chipsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#293042",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: {
    backgroundColor: "#3F80EA",
    borderColor: "#3F80EA",
  },
  chipText: {
    color: "#A9ACB3",
    fontSize: 12.5,
    fontWeight: "500",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  skeletonGroup: {
    gap: 10,
  },
  skeletonRow: {
    height: 82,
    borderRadius: 12,
    backgroundColor: "#293042",
    opacity: 0.6,
  },
  emptyBox: {
    marginTop: 48,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    color: "#A9ACB3",
    fontSize: 14,
  },
  alertRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#293042",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#545968",
    padding: 12,
    gap: 12,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1.5,
    backgroundColor: "#202634",
    alignItems: "center",
    justifyContent: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rowTitle: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
  pendingPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(204, 139, 55, 0.2)",
  },
  pendingText: {
    color: "#CC8B37",
    fontSize: 11,
    fontWeight: "500",
  },
  rowSku: {
    color: "#A9ACB3",
    fontSize: 13.2,
  },
  rowMeta: {
    fontSize: 12,
    fontWeight: "500",
  },
  assignedSection: {
    gap: 8,
    marginBottom: 10,
  },
  assignedTitle: {
    color: "#A9ACB3",
    fontSize: 12,
    fontWeight: "500",
  },
  taskCard: {
    backgroundColor: "#293042",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(63, 128, 234, 0.45)",
    padding: 12,
    gap: 4,
  },
  priorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(31, 155, 207, 0.2)",
  },
  priorityPillUrgent: {
    backgroundColor: "rgba(217, 83, 79, 0.2)",
  },
  priorityText: {
    fontSize: 11,
    fontWeight: "500",
    color: "#1F9BCF",
  },
  priorityTextUrgent: {
    color: "#D9534F",
  },
})
