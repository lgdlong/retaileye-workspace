import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"

interface FieldProps {
  readonly htmlFor: string
  readonly label: string
  readonly hint?: string
  readonly children: ReactNode
}

export function Field({ htmlFor, label, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <span className="text-[11px] text-[#94989B]">{hint}</span> : null}
    </div>
  )
}
