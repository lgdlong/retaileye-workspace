import { Plus } from "@phosphor-icons/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useStoresQuery, useUsersQuery } from "../api/use-admin-queries"
import { matchesSearch, STORE_STATUS_BADGE, STORE_STATUS_LABELS } from "../lib/format"
import { AdminBadge } from "./badge"
import { DataTabs } from "./data-tabs"
import { StoreModal } from "./dialogs/store-modal"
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

interface StoresPageProps {
  readonly searchQuery: string
}

export function StoresPage({ searchQuery }: StoresPageProps) {
  const { data: stores = [] } = useStoresQuery()
  const { data: users = [] } = useUsersQuery()
  const [modalOpen, setModalOpen] = useState(false)

  const filteredStores = stores.filter((s) =>
    matchesSearch(
      [s.code, s.name, s.address, STORE_STATUS_LABELS[s.status], s.status],
      searchQuery,
    ),
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DataTabs
          active="stores"
          items={[
            { id: "stores", to: "/admin/stores", label: "Cửa hàng", count: stores.length },
            { id: "users", to: "/admin/users", label: "Người dùng", count: users.length },
          ]}
        />
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus aria-hidden="true" />
          Thêm cửa hàng
        </Button>
      </div>

      <PageCard title="Danh sách cửa hàng" countLabel={`${filteredStores.length} cửa hàng`}>
        <AdminTable>
          <AdminTableHead>
            <tr>
              <AdminTableTh>Mã</AdminTableTh>
              <AdminTableTh>Tên</AdminTableTh>
              <AdminTableTh>Địa chỉ</AdminTableTh>
              <AdminTableTh>Số kệ</AdminTableTh>
              <AdminTableTh>Trạng thái</AdminTableTh>
            </tr>
          </AdminTableHead>
          <AdminTableBody>
            {filteredStores.length === 0 ? (
              <EmptyRow colSpan={5} message="Không có cửa hàng phù hợp" />
            ) : (
              filteredStores.map((store) => (
                <AdminTableRow key={`${store.code}-${store.name}`}>
                  <AdminTableTd className="font-medium text-white">{store.code}</AdminTableTd>
                  <AdminTableTd>{store.name}</AdminTableTd>
                  <AdminTableTd>{store.address}</AdminTableTd>
                  <AdminTableTd>{store.shelvesCount}</AdminTableTd>
                  <AdminTableTd>
                    <AdminBadge variant={STORE_STATUS_BADGE[store.status]}>
                      {STORE_STATUS_LABELS[store.status]}
                    </AdminBadge>
                  </AdminTableTd>
                </AdminTableRow>
              ))
            )}
          </AdminTableBody>
        </AdminTable>
      </PageCard>

      <StoreModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  )
}
