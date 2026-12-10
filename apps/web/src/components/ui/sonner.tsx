import { Toaster as Sonner, type ToasterProps } from "sonner"

function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      toastOptions={{
        classNames: {
          toast: "bg-card text-white border border-border-subtle shadow-lg",
          description: "text-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
