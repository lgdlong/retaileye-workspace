import { AdminUserSchema, type UserRole } from "@retaileye/shared"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCreateUserMutation } from "../../api/use-admin-mutations"
import { useAdminUiQuery, useStoresQuery } from "../../api/use-admin-queries"
import { USER_ROLE_OPTIONS } from "../../lib/format"

interface UserModalProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

function toStoreShortName(name: string, brandPrefix: string): string {
  const trimmed = name.trim()
  if (!trimmed.toLowerCase().startsWith(brandPrefix.toLowerCase())) return trimmed
  return trimmed.slice(brandPrefix.length).trim() || trimmed
}

function isChainWideRole(role: UserRole): boolean {
  return role === "CHAIN_MANAGER" || role === "ADMIN"
}

export function UserModal({ open, onOpenChange }: UserModalProps) {
  const { data: stores = [] } = useStoresQuery()
  const { data: ui } = useAdminUiQuery()
  const storeOptions = useMemo(() => {
    const names = stores.map((s) => toStoreShortName(s.name, ui.storeBrandPrefix))
    return Array.from(new Set(names))
  }, [stores, ui.storeBrandPrefix])

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<UserRole>("STAFF")
  const [store, setStore] = useState(ui.defaultUserStore)
  const [nameError, setNameError] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const createUser = useCreateUserMutation()
  const chainWide = isChainWideRole(role)
  const effectiveStore = chainWide
    ? ui.chainWideStore
    : store || storeOptions[0] || ui.defaultUserStore

  function resetForm() {
    setName("")
    setEmail("")
    setRole("STAFF")
    setStore(storeOptions[0] ?? ui.defaultUserStore)
    setNameError(null)
    setEmailError(null)
    setSubmitError(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) resetForm()
    onOpenChange(nextOpen)
  }

  function handleRoleChange(nextRole: UserRole) {
    setRole(nextRole)
    if (!isChainWideRole(nextRole) && (!store || store === ui.chainWideStore)) {
      setStore(storeOptions[0] ?? ui.defaultUserStore)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    let hasError = false
    if (!trimmedName) {
      setNameError("Họ tên không được để trống")
      hasError = true
    } else {
      setNameError(null)
    }

    const emailCheck = AdminUserSchema.shape.email.safeParse(trimmedEmail)
    if (!emailCheck.success) {
      setEmailError("Email không hợp lệ")
      hasError = true
    } else {
      setEmailError(null)
    }

    if (hasError) return

    setSubmitError(null)
    createUser.mutate(
      {
        name: trimmedName,
        email: trimmedEmail,
        role,
        store: effectiveStore,
        status: "active",
      },
      {
        onSuccess: (created) => {
          toast.success(`Đã thêm người dùng ${created.name}`)
          handleOpenChange(false)
        },
        onError: (err) => {
          setSubmitError(err instanceof Error ? err.message : "Không thể thêm người dùng")
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Thêm người dùng</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="userNameInput">Họ tên</Label>
              <Input
                id="userNameInput"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (nameError) setNameError(null)
                }}
                placeholder={ui.userNamePlaceholder}
                aria-invalid={Boolean(nameError)}
                className={nameError ? "border-[#e08a86]" : undefined}
              />
              {nameError ? (
                <p className="m-0 text-[11px] text-[#e08a86]" role="alert">
                  {nameError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="userEmailInput">Email</Label>
              <Input
                id="userEmailInput"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (emailError) setEmailError(null)
                }}
                placeholder={ui.userEmailPlaceholder}
                aria-invalid={Boolean(emailError)}
                className={emailError ? "border-[#e08a86]" : undefined}
              />
              {emailError ? (
                <p className="m-0 text-[11px] text-[#e08a86]" role="alert">
                  {emailError}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="userRoleInput">Vai trò</Label>
                <Select value={role} onValueChange={(v) => handleRoleChange(v as UserRole)}>
                  <SelectTrigger id="userRoleInput">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="userStoreInput">Cửa hàng</Label>
                <Select value={effectiveStore} onValueChange={setStore} disabled={chainWide}>
                  <SelectTrigger id="userStoreInput">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {chainWide ? (
                      <SelectItem value={ui.chainWideStore}>{ui.chainWideStore}</SelectItem>
                    ) : (
                      storeOptions.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {submitError ? (
              <p className="m-0 text-[11px] text-[#e08a86]" role="alert">
                {submitError}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={createUser.isPending}>
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
