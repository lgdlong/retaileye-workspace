import type { CSSProperties } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Sonner tô nền/viền toast bằng CSS variable; class Tailwind trên `toast` bị CSS riêng của nó đè.
const sonnerTheme = {
  "--normal-bg": "var(--color-card)",
  "--normal-text": "#ffffff",
  "--normal-border": "var(--color-border-subtle)",
  "--border-radius": "4px",
} as CSSProperties

function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="top-right"
      closeButton
      style={sonnerTheme}
      toastOptions={{
        classNames: {
          description: "text-foreground",
          actionButton: "bg-primary-fill text-white",
          cancelButton: "bg-secondary text-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
