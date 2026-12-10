import { type Thresholds, ThresholdsSchema } from "@retaileye/shared"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useUpdateThresholdsMutation } from "../api/use-admin-mutations"
import { useThresholdsQuery } from "../api/use-admin-queries"
import { Field } from "./field"
import { PageCard } from "./page-card"

type ThresholdKey = keyof Thresholds

interface ThresholdFieldConfig {
  readonly key: ThresholdKey
  readonly id: string
  readonly label: string
  readonly validationLabel: string
  readonly hint: string
  readonly min: number
  readonly max: number
}

const THRESHOLD_FIELDS: readonly ThresholdFieldConfig[] = [
  {
    key: "minFacings",
    id: "thMinFacings",
    label: "Số lượng tối thiểu",
    validationLabel: "Số lượng tối thiểu",
    hint: "Số lượng tối thiểu/ô (1–20)",
    min: 1,
    max: 20,
  },
  {
    key: "minConfidence",
    id: "thConfidence",
    label: "Độ tin cậy tối thiểu (%)",
    validationLabel: "Độ tin cậy tối thiểu",
    hint: "Ngưỡng AI tự tin (50–99%)",
    min: 50,
    max: 99,
  },
  {
    key: "maxDismissal",
    id: "thDismissal",
    label: "Tỷ lệ bỏ qua (%)",
    validationLabel: "Tỷ lệ bỏ qua tối đa",
    hint: "Ngưỡng cảnh báo tỷ lệ bỏ qua (1–50%)",
    min: 1,
    max: 50,
  },
  {
    key: "targetCoverage",
    id: "thCoverage",
    label: "Độ phủ mục tiêu (%)",
    validationLabel: "Độ phủ mục tiêu",
    hint: "Độ phủ chụp ảnh toàn chuỗi (50–100%)",
    min: 50,
    max: 100,
  },
]

const INVALID_INPUT_CLASS = "border-[#e08a86] shadow-[0_0_0_3px_rgba(224,138,134,0.15)]"

export function ThresholdsPage() {
  const { data: thresholds } = useThresholdsQuery()
  const updateThresholds = useUpdateThresholdsMutation()

  const [values, setValues] = useState<Record<ThresholdKey, string>>({
    minFacings: "3",
    minConfidence: "70",
    maxDismissal: "15",
    targetCoverage: "85",
  })
  const [invalidKeys, setInvalidKeys] = useState<Partial<Record<ThresholdKey, boolean>>>({})
  const [error, setError] = useState<string | null>(null)

  const inputRefs = useRef<Partial<Record<ThresholdKey, HTMLInputElement | null>>>({})

  useEffect(() => {
    if (!thresholds) return
    setValues({
      minFacings: String(thresholds.minFacings),
      minConfidence: String(thresholds.minConfidence),
      maxDismissal: String(thresholds.maxDismissal),
      targetCoverage: String(thresholds.targetCoverage),
    })
  }, [thresholds])

  function handleChange(key: ThresholdKey, nextValue: string) {
    setValues((prev) => ({ ...prev, [key]: nextValue }))
    if (invalidKeys[key]) {
      setInvalidKeys((prev) => ({ ...prev, [key]: false }))
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const nextInvalid: Partial<Record<ThresholdKey, boolean>> = {}
    const parsedNumbers: Record<ThresholdKey, number> = {
      minFacings: 0,
      minConfidence: 0,
      maxDismissal: 0,
      targetCoverage: 0,
    }
    let firstFailed: { key: ThresholdKey; msg: string } | null = null

    for (const field of THRESHOLD_FIELDS) {
      const raw = values[field.key].trim()
      const num = /^-?\d+$/.test(raw) ? Number.parseInt(raw, 10) : Number.NaN
      const valid = Number.isInteger(num) && num >= field.min && num <= field.max
      if (!valid) {
        nextInvalid[field.key] = true
        if (!firstFailed) {
          firstFailed = {
            key: field.key,
            msg: `${field.validationLabel} phải từ ${field.min} đến ${field.max}.`,
          }
        }
      } else {
        parsedNumbers[field.key] = num
      }
    }

    setInvalidKeys(nextInvalid)
    if (firstFailed) {
      setError(firstFailed.msg)
      inputRefs.current[firstFailed.key]?.focus()
      return
    }

    const zodResult = ThresholdsSchema.safeParse(parsedNumbers)
    if (!zodResult.success) {
      setError("Giá trị ngưỡng không hợp lệ.")
      return
    }

    setError(null)
    updateThresholds.mutate(zodResult.data, {
      onSuccess: () => {
        toast.success("Đã lưu ngưỡng hệ thống")
      },
      onError: (err) => {
        setError(err instanceof Error ? err.message : "Không thể lưu ngưỡng hệ thống")
      },
    })
  }

  return (
    <PageCard
      title="Ngưỡng phân loại & cảnh báo hệ thống"
      countLabel="Áp dụng cho cảnh báo mới"
      bodyClassName="p-5"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {THRESHOLD_FIELDS.map((field) => (
            <Field key={field.key} htmlFor={field.id} label={field.label} hint={field.hint}>
              <Input
                ref={(el) => {
                  inputRefs.current[field.key] = el
                }}
                id={field.id}
                type="number"
                min={field.min}
                max={field.max}
                value={values[field.key]}
                onChange={(e) => handleChange(field.key, e.target.value)}
                className={cn(invalidKeys[field.key] ? INVALID_INPUT_CLASS : null)}
                required
              />
            </Field>
          ))}
        </div>

        {error ? (
          <p className="mt-2.5 mb-0 text-[11px] text-[#e08a86]" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={updateThresholds.isPending}>
            Lưu ngưỡng
          </Button>
        </div>
      </form>
    </PageCard>
  )
}
