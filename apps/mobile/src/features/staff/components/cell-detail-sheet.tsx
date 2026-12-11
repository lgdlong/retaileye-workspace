import type { StaffShelfCell } from "@retaileye/shared"
import { useEffect, useState } from "react"
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"
import { StaffSheet } from "./staff-sheet"

export interface CellDetailSheetProps {
  cell: StaffShelfCell | null
  shelfId: string
  onClose: () => void
  onRestockCell: (cell: StaffShelfCell) => void
  onReportBackroom: (cell: StaffShelfCell) => void
  onReportAiWrong: (cell: StaffShelfCell, reason: string) => void
}

export function CellDetailSheet({
  cell,
  shelfId,
  onClose,
  onRestockCell,
  onReportBackroom,
  onReportAiWrong,
}: CellDetailSheetProps) {
  const [aiWrongOpen, setAiWrongOpen] = useState(false)
  const [reason, setReason] = useState("")

  useEffect(() => {
    setAiWrongOpen(false)
    setReason("")
  }, [cell?.pos])

  if (!cell) {
    return null
  }

  const visual = SLOT_STATUS_VISUAL[cell.status]

  return (
    <StaffSheet visible={Boolean(cell)} title={`${shelfId} · Ô ${cell.pos}`} onClose={onClose}>
      <View style={styles.infoBox}>
        <View style={styles.row}>
          <Text style={styles.label}>Sản phẩm</Text>
          <Text style={styles.value}>{cell.sku}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Trạng thái</Text>
          <View style={styles.statusRow}>
            <visual.Icon size={13} color={visual.color} strokeWidth={2.5} />
            <Text style={[styles.value, { color: visual.color }]}>{visual.label}</Text>
          </View>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Số lượng</Text>
          <Text style={styles.value}>{cell.facing}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Độ tin cậy AI</Text>
          <Text style={styles.value}>{cell.conf}%</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.primaryBtn}
          onPress={() => {
            onClose()
            onRestockCell(cell)
          }}
          accessibilityRole="button"
          accessibilityLabel="Châm ô này"
        >
          <Text style={styles.primaryText}>Châm ô này</Text>
        </Pressable>

        <Pressable
          style={styles.outlineBtn}
          onPress={() => {
            onClose()
            onReportBackroom(cell)
          }}
          accessibilityRole="button"
          accessibilityLabel="Báo hết kho"
        >
          <Text style={styles.outlineText}>Hết kho</Text>
        </Pressable>

        <Pressable
          style={styles.outlineBtn}
          onPress={() => setAiWrongOpen((open) => !open)}
          accessibilityRole="button"
          accessibilityLabel={`Báo hệ thống nhận diện sai ô ${cell.pos}`}
        >
          <Text style={styles.outlineText}>Hệ thống nhận diện sai</Text>
        </Pressable>

        {aiWrongOpen ? (
          <View style={styles.reasonRow}>
            <TextInput
              style={styles.reasonInput}
              value={reason}
              onChangeText={setReason}
              placeholder="Nhập lý do hệ thống nhận diện sai"
              placeholderTextColor="#7F838E"
              accessibilityLabel="Lý do hệ thống nhận diện sai"
            />
            <Pressable
              style={[styles.reasonConfirm, !reason.trim() && styles.reasonConfirmDisabled]}
              disabled={!reason.trim()}
              onPress={() => {
                const value = reason.trim()
                if (!value) return
                onClose()
                onReportAiWrong(cell, value)
              }}
              accessibilityRole="button"
              accessibilityLabel={`Xác nhận hệ thống nhận diện sai ô ${cell.pos}`}
            >
              <Text style={styles.reasonConfirmText}>Ghi nhận</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </StaffSheet>
  )
}

const styles = StyleSheet.create({
  infoBox: {
    backgroundColor: "#202634",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    padding: 12,
    gap: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  label: {
    color: "#7F838E",
    fontSize: 13,
    fontWeight: "400",
  },
  value: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
  },
  actions: {
    gap: 8,
  },
  outlineBtn: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  outlineText: {
    color: "#FFFFFF",
    fontSize: 14,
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
    fontSize: 14,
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
