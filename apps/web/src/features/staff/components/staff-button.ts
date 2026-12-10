import { cva } from "class-variance-authority"

// Một nguồn cho mọi nút trong app Staff: trước đây mỗi nút copy một chuỗi class
// riêng nên chiều cao lệch 32/37/39px. `md` = CTA/form 40px, `sm` = nút trong hàng.
export const staffButton = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[3.2px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary-fill text-white hover:bg-primary-fill-hover",
        secondary:
          "border border-border bg-secondary text-foreground hover:border-[#94989B] hover:text-white",
      },
      size: {
        md: "h-10 px-4 text-[13.2px]",
        sm: "h-8 px-2.5 text-[12px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
)
