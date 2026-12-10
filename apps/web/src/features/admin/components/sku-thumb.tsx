interface SkuThumbProps {
  readonly abbr: string
  readonly color: string
}

export function SkuThumb({ abbr, color }: SkuThumbProps) {
  return (
    <div
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-[4px] text-[12px] font-medium tracking-[0.03em] text-white"
      style={{ backgroundColor: color }}
    >
      {abbr}
    </div>
  )
}
