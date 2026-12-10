import type { CSSProperties } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Sonner tô nền/viền toast bằng CSS variable; class Tailwind trên `toast` bị CSS riêng của nó đè.
// Bốn cặp màu dưới đây là bộ `richColors`: thành công xanh lá, lỗi đỏ, thông tin xanh dương, cảnh báo hổ phách.
const sonnerTheme = {
  "--normal-bg": "var(--color-card)",
  "--normal-text": "#ffffff",
  "--normal-border": "var(--color-border-subtle)",
  "--border-radius": "4px",
  "--success-bg": "#1c3a2a",
  "--success-border": "rgba(75, 191, 115, 0.55)",
  "--success-text": "#e8f7ee",
  "--error-bg": "#3a1f20",
  "--error-border": "rgba(217, 83, 79, 0.55)",
  "--error-text": "#fbe9e8",
  "--info-bg": "#152b3a",
  "--info-border": "rgba(31, 155, 207, 0.55)",
  "--info-text": "#e6f2f9",
  "--warning-bg": "#362a16",
  "--warning-border": "rgba(204, 139, 55, 0.55)",
  "--warning-text": "#faf0df",
} as CSSProperties

function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="top-right"
      closeButton
      richColors
      style={sonnerTheme}
      toastOptions={{
        classNames: {
          description: "text-current/80",
          actionButton: "bg-primary-fill text-white",
          cancelButton: "bg-secondary text-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
