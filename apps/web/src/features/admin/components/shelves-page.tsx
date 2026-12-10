import { Plus } from "@phosphor-icons/react"
import type { Shelf } from "@retaileye/shared"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useShelvesQuery } from "../api/use-admin-queries"
import { matchesSearch, QR_STATUS_BADGE, QR_STATUS_LABELS, SHELF_TYPE_LABELS } from "../lib/format"
import { AdminBadge } from "./badge"
import { QrModal } from "./dialogs/qr-modal"
import { ShelfModal } from "./dialogs/shelf-modal"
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

interface ShelvesPageProps {
  readonly searchQuery: string
}

export function ShelvesPage({ searchQuery }: ShelvesPageProps) {
  const { data: shelves = [] } = useShelvesQuery()
  const [shelfModalOpen, setShelfModalOpen] = useState(false)
  const [activeQrCode, setActiveQrCode] = useState<string | null>(null)

  const filteredShelves = shelves.filter((sh) =>
    matchesSearch(
      [sh.code, sh.store, SHELF_TYPE_LABELS[sh.type], QR_STATUS_LABELS[sh.qrStatus]],
      searchQuery,
    ),
  )

  const activeShelf: Shelf | null = activeQrCode
    ? (shelves.find((s) => s.code === activeQrCode) ?? null)
    : null

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-[#94989B]">Đăng ký kệ trước khi dán mã QR lên kệ</span>
        <Button type="button" onClick={() => setShelfModalOpen(true)}>
          <Plus aria-hidden="true" />
          Thêm kệ
        </Button>
      </div>

      <PageCard title="Danh sách kệ & mã QR" countLabel={`${filteredShelves.length} kệ`}>
        <AdminTable>
          <AdminTableHead>
            <tr>
              <AdminTableTh>Mã kệ</AdminTableTh>
              <AdminTableTh>Cửa hàng</AdminTableTh>
              <AdminTableTh>Loại</AdminTableTh>
              <AdminTableTh>Số ô</AdminTableTh>
              <AdminTableTh>QR</AdminTableTh>
            </tr>
          </AdminTableHead>
          <AdminTableBody>
            {filteredShelves.length === 0 ? (
              <EmptyRow colSpan={5} message="Không có kệ phù hợp" />
            ) : (
              filteredShelves.map((shelf) => (
                <AdminTableRow key={shelf.code}>
                  <AdminTableTd className="font-medium text-white">{shelf.code}</AdminTableTd>
                  <AdminTableTd>{shelf.store}</AdminTableTd>
                  <AdminTableTd>{SHELF_TYPE_LABELS[shelf.type]}</AdminTableTd>
                  <AdminTableTd>{shelf.slots}</AdminTableTd>
                  <AdminTableTd>
                    <div className="inline-flex items-center gap-2">
                      <AdminBadge variant={QR_STATUS_BADGE[shelf.qrStatus]}>
                        {QR_STATUS_LABELS[shelf.qrStatus]}
                      </AdminBadge>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveQrCode(shelf.code)}
                      >
                        In QR
                      </Button>
                    </div>
                  </AdminTableTd>
                </AdminTableRow>
              ))
            )}
          </AdminTableBody>
        </AdminTable>
      </PageCard>

      <ShelfModal open={shelfModalOpen} onOpenChange={setShelfModalOpen} />
      <QrModal shelf={activeShelf} onClose={() => setActiveQrCode(null)} />
    </>
  )
}
