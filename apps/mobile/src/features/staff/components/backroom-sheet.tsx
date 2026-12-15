import { StaffBackroomRequestSchema } from "@retaileye/shared"
import { useState } from "react"
import { Pressable, StyleSheet, Text, TextInput } from "react-native"
import { useSubmitBackroomMutation } from "../api/use-staff-mutations"
import { StaffSheet } from "./staff-sheet"

export interface BackroomTarget {
  shelf: string
  pos: string
  sku: string
}

export interface BackroomSheetProps {
  target: BackroomTarget | null
  onClose: () => void
  onSubmitted?: (sku: string) => void
}

export function BackroomSheet({ target, onClose, onSubmitted }: BackroomSheetProps) {
  const [prevTarget, setPrevTarget] = useState<BackroomTarget | null>(target)
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const submitMutation = useSubmitBackroomMutation()

  if (target !== prevTarget) {
    setPrevTarget(target)
    if (target) {
      setNote("")
      setError(null)
    }
  }

  function handleSubmit() {
    if (!target) return
    setError(null)
    const parsed = StaffBackroomRequestSchema.safeParse({
      sku: target.sku,
      note: note.trim(),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Yêu cầu không hợp lệ")
      return
    }
    submitMutation.mutate(parsed.data, {
      onSuccess: () => {
        onClose()
        onSubmitted?.(target.sku)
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
