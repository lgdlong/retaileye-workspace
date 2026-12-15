import { StaffBackroomRequestSchema } from "@retaileye/shared"
import { Minus, Plus } from "lucide-react-native"
import { useState } from "react"
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native"
import { useSubmitBackroomMutation } from "../api/use-staff-mutations"
import { BACKROOM_PRESET_QUANTITIES } from "../lib/status-meta"
import { StaffSheet } from "./staff-sheet"

export interface BackroomTarget {
  shelf: string
  pos: string
  sku: string
}

export interface BackroomSheetProps {
  target: BackroomTarget | null
  onClose: () => void
  onSubmitted?: (sku: string, qty: number) => void
}

export function BackroomSheet({ target, onClose, onSubmitted }: BackroomSheetProps) {
  const [prevTarget, setPrevTarget] = useState<BackroomTarget | null>(target)
  const [qtyText, setQtyText] = useState("12")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const submitMutation = useSubmitBackroomMutation()

  if (target !== prevTarget) {
    setPrevTarget(target)
    if (target) {
      setQtyText("12")
      setNote("")
      setError(null)
    }
  }

  const qtyValue = Math.max(1, Number.parseInt(qtyText || "1", 10) || 1)

  function adjustQty(delta: number) {
    const next = Math.max(1, qtyValue + delta)
    setQtyText(String(next))
  }

  function handleSubmit() {
    if (!target) return
    setError(null)
    const parsed = StaffBackroomRequestSchema.safeParse({
      sku: target.sku,
      qty: qtyValue,
      note: note.trim(),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Số lượng không hợp lệ")
      return
    }
    submitMutation.mutate(parsed.data, {
      onSuccess: () => {
        onClose()
        onSubmitted?.(target.sku, parsed.data.qty ?? qtyValue)
      },
      onError: (err) => {
        setError(err.message)
      },
    })
  }

  return (
    <StaffSheet
      visible={Boolean(target)}
      title={target ? `Báo hết kho · ${target.shelf} ${target.pos}` : "Báo hết kho"}
      onClose={onClose}
    >
      {target ? <Text style={styles.skuTitle}>{target.sku}</Text> : null}

      <Text style={styles.sectionLabel}>Số lượng đề nghị nhập</Text>

      <View style={styles.presetRow}>
        {BACKROOM_PRESET_QUANTITIES.map((preset) => {
          const active = qtyValue === preset
          return (
            <Pressable
              key={preset}
              style={[styles.presetChip, active && styles.presetChipActive]}
              onPress={() => setQtyText(String(preset))}
              accessibilityRole="button"
              accessibilityLabel={`Chọn ${preset} sản phẩm`}
            >
              <Text style={[styles.presetText, active && styles.presetTextActive]}>{preset}</Text>
            </Pressable>
          )
        })}
      </View>

      <View style={styles.stepperRow}>
        <Pressable
          style={styles.stepperBtn}
          onPress={() => adjustQty(-1)}
          accessibilityRole="button"
          accessibilityLabel="Giảm số lượng"
        >
          <Minus size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>

        <TextInput
          style={styles.qtyInput}
          value={qtyText}
          onChangeText={(text) => setQtyText(text.replace(/[^0-9]/g, ""))}
          keyboardType="number-pad"
          returnKeyType="done"
          accessibilityLabel="Số lượng nhập thêm"
        />

        <Pressable
          style={styles.stepperBtn}
          onPress={() => adjustQty(1)}
          accessibilityRole="button"
          accessibilityLabel="Tăng số lượng"
        >
          <Plus size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>
      </View>

      <TextInput
        style={styles.noteInput}
        placeholder="Ghi chú thêm (tùy chọn)..."
        placeholderTextColor="#7F838E"
        value={note}
        onChangeText={setNote}
        returnKeyType="done"
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Pressable
        style={[styles.submitBtn, submitMutation.isPending && styles.submitDisabled]}
        onPress={handleSubmit}
        disabled={submitMutation.isPending}
        accessibilityRole="button"
        accessibilityLabel="Xác nhận hết kho"
      >
        <Text style={styles.submitText}>
          {submitMutation.isPending ? "Đang gửi..." : "Xác nhận hết kho"}
        </Text>
      </Pressable>
    </StaffSheet>
  )
}

const styles = StyleSheet.create({
  skuTitle: {
    color: "#A9ACB3",
    fontSize: 13.5,
    fontWeight: "400",
  },
  sectionLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  presetChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    backgroundColor: "#202634",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  presetChipActive: {
    backgroundColor: "rgba(63, 128, 234, 0.22)",
    borderColor: "#3F80EA",
  },
  presetText: {
    color: "#A9ACB3",
    fontSize: 14,
    fontWeight: "500",
  },
  presetTextActive: {
    color: "#FFFFFF",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#343A4B",
    borderWidth: 1,
    borderColor: "#545968",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyInput: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#202634",
    borderWidth: 1,
    borderColor: "#545968",
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
  },
  noteInput: {
    minHeight: 46,
    borderRadius: 10,
    backgroundColor: "#202634",
    borderWidth: 1,
    borderColor: "#545968",
    color: "#FFFFFF",
    fontSize: 13.5,
    paddingHorizontal: 12,
  },
  errorText: {
    color: "#D9534F",
    fontSize: 12.5,
  },
  submitBtn: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#3F80EA",
    alignItems: "center",
    justifyContent: "center",
  },
  submitDisabled: {
    opacity: 0.65,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "500",
  },
})
