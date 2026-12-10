import { Plus } from "@phosphor-icons/react"
import type { UserRole } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStoresQuery, useUsersQuery } from "../api/use-admin-queries"
import {
  matchesSearch,
  STORE_STATUS_BADGE,
  STORE_STATUS_LABELS,
  USER_ROLE_BADGE,
  USER_ROLE_LABELS,
  USER_ROLE_OPTIONS,
} from "../lib/format"
import { AdminBadge } from "./badge"
import { DataTabs } from "./data-tabs"
import { UserModal } from "./dialogs/user-modal"
import { EmptyRow } from "./empty-row"
import { PageCard } from "./page-card"
import {
  AdminTable,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  AdminTableTd,
  AdminTableTh,
} from "./table"

const ALL_ROLES_VALUE = "__ALL__"

interface UsersPageProps {
  readonly searchQuery: string
  readonly roleFilter?: UserRole
}

export function UsersPage({ searchQuery, roleFilter }: UsersPageProps) {
  const navigate = useNavigate()
  const { data: stores = [] } = useStoresQuery()
  const { data: users = [] } = useUsersQuery()
  const [modalOpen, setModalOpen] = useState(false)

  const filteredUsers = users.filter((u) => {
    const roleMatch = !roleFilter || u.role === roleFilter
    return (
      roleMatch && matchesSearch([u.name, u.email, USER_ROLE_LABELS[u.role], u.store], searchQuery)
    )
  })

  function handleRoleFilterChange(value: string) {
    const nextRole = value === ALL_ROLES_VALUE ? undefined : (value as UserRole)
    void navigate({
      to: "/admin/users",
      search: (prev) => ({
        ...prev,
        role: nextRole,
      }),
    })
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DataTabs
          active="users"
          items={[
            { id: "stores", to: "/admin/stores", label: "Cửa hàng", count: stores.length },
            { id: "users", to: "/admin/users", label: "Người dùng", count: users.length },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={roleFilter ?? ALL_ROLES_VALUE} onValueChange={handleRoleFilterChange}>
            <SelectTrigger
              id="roleFilterSelect"
              aria-label="Lọc theo vai trò"
              className="w-[170px] bg-card"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_ROLES_VALUE}>Tất cả vai trò</SelectItem>
              {USER_ROLE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="button" onClick={() => setModalOpen(true)}>
            <Plus aria-hidden="true" />
            Thêm người dùng
          </Button>
        </div>
      </div>

      <PageCard title="Danh sách người dùng" countLabel={`${filteredUsers.length} tài khoản`}>
        <AdminTable>
          <AdminTableHead>
            <tr>
              <AdminTableTh>Họ tên</AdminTableTh>
              <AdminTableTh>Email</AdminTableTh>
              <AdminTableTh>Vai trò</AdminTableTh>
              <AdminTableTh>Cửa hàng</AdminTableTh>
              <AdminTableTh>Trạng thái</AdminTableTh>
            </tr>
          </AdminTableHead>
          <AdminTableBody>
            {filteredUsers.length === 0 ? (
              <EmptyRow colSpan={5} message="Không có người dùng phù hợp" />
            ) : (
              filteredUsers.map((user) => (
                <AdminTableRow key={user.email}>
                  <AdminTableTd className="font-medium text-white">{user.name}</AdminTableTd>
                  <AdminTableTd>{user.email}</AdminTableTd>
                  <AdminTableTd>
                    <AdminBadge variant={USER_ROLE_BADGE[user.role]}>
                      {USER_ROLE_LABELS[user.role]}
                    </AdminBadge>
                  </AdminTableTd>
                  <AdminTableTd>{user.store}</AdminTableTd>
                  <AdminTableTd>
                    <AdminBadge variant={STORE_STATUS_BADGE[user.status]}>
                      {STORE_STATUS_LABELS[user.status]}
                    </AdminBadge>
                  </AdminTableTd>
                </AdminTableRow>
              ))
            )}
          </AdminTableBody>
        </AdminTable>
      </PageCard>

      <UserModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  )
}
