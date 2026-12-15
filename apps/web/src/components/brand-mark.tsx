/** Logo RetailEye: khung 4 dấu góc QR + mắt quét, chấm giữa là điểm cảnh báo phát hiện được. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="4 8 40 40"
      aria-hidden="true"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="currentColor" strokeWidth="2.6">
        <path d="M14 9H5V18" />
        <path d="M34 9H43V18" />
        <path d="M5 38V47H14" />
        <path d="M43 38V47H34" />
      </g>
      <path
        d="M11 28C17 19 31 19 37 28C31 37 17 37 11 28Z"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle cx="24" cy="28" r="4.2" fill="#CC8B37" />
    </svg>
  )
}
