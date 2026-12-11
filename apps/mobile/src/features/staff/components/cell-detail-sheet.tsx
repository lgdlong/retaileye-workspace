import type { StaffShelfCell } from "@retaileye/shared"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"
import { StaffSheet } from "./staff-sheet"

export interface CellDetailSheetProps {
  cell: StaffShelfCell | null
  shelfId: string
  onClose: () => void
  onRestockCell: (cell: StaffShelfCell) => void
  onReportBackroom: (cell: StaffShelfCell) => void
}

export function CellDetailSheet({
  cell,
  shelfId,
  onClose,
  onRestockCell,
  onReportBackroom,
}: CellDetailSheetProps) {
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
          <Text style={[styles.value, { color: visual.color }]}>
            {visual.symbol} {visual.label}
          </Text>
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
    flexDirection: "row",
    gap: 10,
  },
  outlineBtn: {
    flex: 1,
    minHeight: 48,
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
    flex: 1.4,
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
})
