import type { StaffShelfCell } from "@retaileye/shared"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { SLOT_STATUS_VISUAL } from "../lib/status-meta"

export interface ShelfGridProps {
  cells: readonly StaffShelfCell[]
  highlightPos?: string
  onCellPress?: (cell: StaffShelfCell) => void
}

/**
 * 3x4 physical shelf map matching DESIGN.md dark palette + corner status symbols
 * so store staff can locate problem slots at a glance under bright store lights.
 */
export function ShelfGrid({ cells, highlightPos, onCellPress }: ShelfGridProps) {
  const rows = [0, 1, 2]

  return (
    <View style={styles.grid}>
      {rows.map((rowIdx) => {
        const rowCells = cells.filter((c) => c.row === rowIdx).sort((a, b) => a.col - b.col)

        return (
          <View key={rowIdx} style={styles.row}>
            {rowCells.map((cell) => {
              const visual = SLOT_STATUS_VISUAL[cell.status]
              const isHighlighted = highlightPos === cell.pos

              return (
                <Pressable
                  key={cell.pos}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: visual.bgTint,
                      borderColor: isHighlighted ? "#FFFFFF" : visual.color,
                      borderWidth: isHighlighted ? 2 : 1.2,
                    },
                  ]}
                  onPress={() => onCellPress?.(cell)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ô ${cell.pos}, ${cell.sku}, ${visual.label}`}
                >
                  <View style={styles.cellTop}>
                    <Text style={styles.posText} maxFontSizeMultiplier={1.2}>
                      {cell.pos}
                    </Text>
                    <Text
                      style={[styles.symbolText, { color: visual.color }]}
                      maxFontSizeMultiplier={1.1}
                    >
                      {visual.symbol}
                    </Text>
                  </View>

                  <Text style={styles.skuText} numberOfLines={1} maxFontSizeMultiplier={1.15}>
                    {cell.sku}
                  </Text>

                  <Text
                    style={[styles.facingText, { color: visual.color }]}
                    maxFontSizeMultiplier={1.15}
                  >
                    {cell.facing}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  cell: {
    flex: 1,
    minHeight: 68,
    borderRadius: 8,
    padding: 7,
    justifyContent: "space-between",
  },
  cellTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  posText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "500",
  },
  symbolText: {
    fontSize: 13,
    fontWeight: "500",
  },
  skuText: {
    color: "#A9ACB3",
    fontSize: 11,
    fontWeight: "400",
  },
  facingText: {
    fontSize: 11.5,
    fontWeight: "500",
  },
})
