import { Plus } from "@phosphor-icons/react"
import type { Sku } from "@retaileye/shared"
import { useCallback, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useImportSkusMutation } from "../api/use-admin-mutations"
import { useAdminUiQuery, useSkusQuery } from "../api/use-admin-queries"
import { parseSkuCsv } from "../lib/csv"
import { matchesSearch } from "../lib/format"
import { extractVolume, getAbbr, nextSkuCodeInfo, SKU_PALETTE } from "../lib/sku-meta"
import { AdminBadge } from "./badge"
import { ConfirmDelete } from "./dialogs/confirm-delete"
import { ScanModal } from "./dialogs/scan-modal"
import { SkuFormModal } from "./dialogs/sku-form-modal"
import { EmptyRow } from "./empty-row"
import { PageCard } from "./page-card"
import { SkuThumb } from "./sku-thumb"
import {
  AdminTable,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  AdminTableTd,
  AdminTableTh,
} from "./table"

const MAX_CSV_BYTES = 1024 * 1024

interface SkusPageProps {
  readonly searchQuery: string
}

export function SkusPage({ searchQuery }: SkusPageProps) {
  const { data: skus = [] } = useSkusQuery()
  const { data: ui } = useAdminUiQuery()
  const importSkus = useImportSkusMutation()

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [scanOpen, setScanOpen] = useState(false)
  const [editingSku, setEditingSku] = useState<Sku | null>(null)
  const [deletingSku, setDeletingSku] = useState<Sku | null>(null)
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null)

  const filteredSkus = skus.filter((sku) =>
    matchesSearch([sku.code, sku.barcode, sku.name, sku.group, sku.volume], searchQuery),
  )

  const handleOpenAdd = () => {
    setEditingSku(null)
    setScannedBarcode(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (sku: Sku) => {
    setEditingSku(sku)
    setScannedBarcode(null)
    setFormOpen(true)
  }

  const handleOpenScan = () => {
    setFormOpen(false)
    setScanOpen(true)
  }

  const handleScanOpenChange = (nextOpen: boolean) => {
    setScanOpen(nextOpen)
    if (!nextOpen) {
      setFormOpen(true)
    }
  }

  const handleBarcodeDetected = (code: string) => {
    setScannedBarcode(code)
    setScanOpen(false)
    setFormOpen(true)
    toast.success(`Đã quét mã vạch ${code}`)
  }

  const handleClearScannedBarcode = useCallback(() => {
    setScannedBarcode(null)
  }, [])

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    if (file.size > MAX_CSV_BYTES) {
      toast.error(`File CSV vượt quá giới hạn ${MAX_CSV_BYTES / 1024 / 1024}MB.`)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const { rows, skipped } = parseSkuCsv(String(reader.result ?? ""), skus)
      const workingSkus = [...skus]
      const toImport: Sku[] = rows.map((row, idx) => {
        const code = row.code || nextSkuCodeInfo(workingSkus).code
        const item: Sku = {
          code,
          barcode: row.barcode,
          name: row.name,
          group: row.group,
          volume: row.volume || extractVolume(row.name),
          hasPhoto: false,
          abbr: getAbbr(row.name),
          color: SKU_PALETTE[idx % SKU_PALETTE.length]!,
        }
        workingSkus.unshift(item)
        return item
      })

      if (toImport.length === 0) {
        toast.success(`Đã import 0 SKU${skipped ? ` · bỏ qua ${skipped} dòng lỗi` : ""}`)
        return
      }

      importSkus.mutate(toImport, {
        onSuccess: (imported) => {
          toast.success(
            `Đã import ${imported.length} SKU${skipped ? ` · bỏ qua ${skipped} dòng lỗi` : ""}`,
          )
        },
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : "Không thể import CSV")
        },
      })
    }
    reader.readAsText(file)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-[#94989B]">
          Barcode EAN-13 để đối chiếu với POS · ảnh mẫu để AI nhận diện
        </span>
        <div className="inline-flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            aria-label="Chọn file CSV để import SKU"
            hidden
            onChange={handleCsvChange}
          />
          <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
            Import CSV
          </Button>
          <Button type="button" onClick={handleOpenAdd}>
            <Plus weight="thin" aria-hidden="true" />
            Thêm SKU
          </Button>
        </div>
      </div>

      <PageCard title="Danh mục SKU" countLabel={`${filteredSkus.length} SKU`}>
        <AdminTable>
          <AdminTableHead>
            <tr>
              <AdminTableTh>Ảnh mẫu</AdminTableTh>
              <AdminTableTh>Mã</AdminTableTh>
              <AdminTableTh>Barcode (EAN-13)</AdminTableTh>
              <AdminTableTh>Tên</AdminTableTh>
              <AdminTableTh>Nhóm</AdminTableTh>
              <AdminTableTh>Dung tích</AdminTableTh>
              <AdminTableTh>Trạng thái ảnh</AdminTableTh>
              <AdminTableTh>Thao tác</AdminTableTh>
            </tr>
          </AdminTableHead>
          <AdminTableBody>
            {filteredSkus.length === 0 ? (
              <EmptyRow colSpan={8} message="Không có SKU phù hợp" />
            ) : (
              filteredSkus.map((sku) => (
                <AdminTableRow key={sku.code}>
                  <AdminTableTd>
                    <SkuThumb abbr={sku.abbr} color={sku.color} />
                  </AdminTableTd>
                  <AdminTableTd className="font-medium text-white">{sku.code}</AdminTableTd>
                  <AdminTableTd>{sku.barcode || ui.skuUnknownBarcode}</AdminTableTd>
                  <AdminTableTd>{sku.name}</AdminTableTd>
                  <AdminTableTd>{sku.group}</AdminTableTd>
                  <AdminTableTd>{sku.volume}</AdminTableTd>
                  <AdminTableTd>
                    <AdminBadge variant={sku.hasPhoto ? "success" : "muted"}>
                      {sku.hasPhoto ? ui.skuPhotoLabel : ui.skuNoPhotoLabel}
                    </AdminBadge>
                  </AdminTableTd>
                  <AdminTableTd>
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                        onClick={() => handleOpenEdit(sku)}
                      >
                        Sửa
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                        onClick={() => setDeletingSku(sku)}
                      >
                        Xoá
                      </Button>
                    </div>
                  </AdminTableTd>
                </AdminTableRow>
              ))
            )}
          </AdminTableBody>
        </AdminTable>
      </PageCard>

      <SkuFormModal
        open={formOpen}
        editingSku={editingSku}
        skus={skus}
        scannedBarcode={scannedBarcode}
        onClearScannedBarcode={handleClearScannedBarcode}
        onOpenScan={handleOpenScan}
        onOpenChange={setFormOpen}
      />

      <ScanModal
        open={scanOpen}
        skus={skus}
        onOpenChange={handleScanOpenChange}
        onDetected={handleBarcodeDetected}
      />

      <ConfirmDelete sku={deletingSku} onClose={() => setDeletingSku(null)} />
    </>
  )
}
