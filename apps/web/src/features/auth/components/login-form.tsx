import { LoginRequestSchema } from "@retaileye/shared"
import { LogIn } from "lucide-react"
import { type FormEvent, useState } from "react"
import { useLoginMutation } from "../api/use-auth"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [validationError, setValidationError] = useState<string | null>(null)
  const loginMutation = useLoginMutation()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    const parsed = LoginRequestSchema.safeParse({ email, password })
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Dữ liệu đăng nhập không hợp lệ")
      return
    }

    loginMutation.mutate(parsed.data)
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 space-y-1">
        <h1 className="text-[26.4px] font-medium text-white">Đăng nhập RetailEye</h1>
        <p className="text-[13.2px] font-normal text-muted-foreground">
          Sử dụng tài khoản cửa hàng để truy cập hệ thống quản trị.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-[13.2px] font-normal text-foreground">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="manager@retaileye.vn"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13.2px] font-normal text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-[13.2px] font-normal text-foreground">
            Mật khẩu
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13.2px] font-normal text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        {validationError ? (
          <p role="alert" className="text-[12.5px] font-normal text-destructive">
            {validationError}
          </p>
        ) : null}

        {loginMutation.isError ? (
          <p role="alert" className="text-[12.5px] font-normal text-destructive">
            {loginMutation.error.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-[13.2px] font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          <span>{loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}</span>
        </button>
      </form>
    </div>
  )
}
