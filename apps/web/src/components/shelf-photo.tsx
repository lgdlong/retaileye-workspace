import type { StoreSlotStatus } from "@retaileye/shared"

const BOTTLES: Record<StoreSlotStatus, number> = {
  ok: 4,
  low: 1,
  empty: 0,
  unchecked: 2,
  wrong: 4,
}

const COLUMN_COLORS = ["#D9534F", "#1F9BCF", "#4BBF73", "#CC8B37"]
const WRONG_COLOR = "#9B2C6F"

/** Ảnh before mô phỏng: kệ 4×3 vẽ từ trạng thái thật, dùng thay ảnh chụp khi prototype chưa có ảnh. */
export function ShelfPhoto({ cells, label }: { cells: StoreSlotStatus[]; label: string }) {
  return (
    <svg
      viewBox="0 0 320 196"
      role="img"
      aria-label={label}
      className="w-full rounded-[4px] border border-border"
    >
      <defs>
        <linearGradient id="shelfPhotoLight" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#EEF0F4" />
          <stop offset="0.6" stopColor="#CDD2DA" />
          <stop offset="1" stopColor="#AEB4BF" />
        </linearGradient>
        <radialGradient id="shelfPhotoShade" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <rect width="320" height="196" fill="url(#shelfPhotoLight)" />
      <rect x="4" y="4" width="4" height="188" fill="#6B7280" />
      <rect x="312" y="4" width="4" height="188" fill="#6B7280" />
      {cells.slice(0, 12).map((cell, idx) => {
        const x = 10 + (idx % 4) * 75
        const y = 10 + Math.floor(idx / 4) * 58
        const count = BOTTLES[cell]
        const color = cell === "wrong" ? WRONG_COLOR : COLUMN_COLORS[idx % 4]
        const startX = x + 35 - ((count - 1) * 12) / 2 - 4.5
        return (
          <g key={idx}>
            <rect x={x} y={y + 52} width={75} height={7} fill="#5C626E" />
            {cell === "empty" ? (
              <rect x={x + 6} y={y + 44} width={58} height={6} fill="#000000" opacity="0.08" />
            ) : null}
            <g opacity={cell === "unchecked" ? 0.35 : 1}>
              {Array.from({ length: count }, (_, i) => (
                <g key={i} transform={`translate(${startX + i * 12}, ${y + 52})`}>
                  <rect x="1.5" y="-40" width="6" height="4" rx="1" fill="#5B6068" />
                  <rect y="-34" width="9" height="34" rx="2" fill={color} />
                  <rect y="-22" width="9" height="10" fill="#FFFFFF" opacity="0.55" />
                </g>
              ))}
            </g>
          </g>
        )
      })}
      <rect x="4" y="184" width="312" height="8" fill="#5C626E" />
      <rect width="320" height="196" fill="url(#shelfPhotoShade)" />
    </svg>
  )
}
