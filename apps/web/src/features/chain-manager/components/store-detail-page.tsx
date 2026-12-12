import type { StoreSlotStatus } from "@retaileye/shared"
import { Link, useNavigate, useRouterState } from "@tanstack/react-router"
import { useState } from "react"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useChainStoresQuery } from "../api/use-chain-queries"
import type { ChainSearchParams } from "@/lib/route-search"
import { ChainBadge, type ChainBadgeVariant } from "./chain-badge"

interface SlotStatusMeta {
  text: string
  variant: ChainBadgeVariant
  tileBorder: string
  photoClass: string
}

const SLOT_STATUS_MAP: Record<StoreSlotStatus, SlotStatusMeta> = {
  ok: {
    text: "Đủ hàng",
    variant: "success",
    tileBorder: "border-l-[3px] border-l-success",
    photoClass: "border-success/35 bg-success/8",
  },
  low: {
    text: "Sắp hết",
    variant: "warning",
    tileBorder: "border-l-[3px] border-l-warning",
    photoClass: "border-2 border-warning bg-warning/16 text-white",
  },
  empty: {
    text: "Trống",
    variant: "danger",
    tileBorder: "border-l-[3px] border-l-destructive",
    photoClass: "border-2 border-destructive bg-destructive/16 text-white",
  },
  wrong: {
    text: "Sai SKU",
    variant: "info",
    tileBorder: "border-l-[3px] border-l-info",
    photoClass: "border-2 border-info bg-info/16 text-white",
  },
  unchecked: {
    text: "Chưa kiểm",
    variant: "muted",
    tileBorder: "border-l-[3px] border-l-[#94989B]",
    photoClass: "",
  },
}

export function StoreDetailPage() {
  const navigate = useNavigate()
  const { data } = useChainStoresQuery()

  const search = useRouterState({
    select: (s) => s.location.search as ChainSearchParams,
  })

  const ui = data.ui
  const [selectedShelfName, setSelectedShelfName] = useState(ui.defaultShelfName)
  const [selectedSlotCode, setSelectedSlotCode] = useState(ui.defaultSlotCode)

  const stores = data.stores
  const targets = data.targets

  const activeStoreId =
    search.store ?? (search.scope && search.scope !== "all" ? search.scope : ui.defaultStoreId)
  const store = stores.find((s) => s.id === activeStoreId) ?? stores[0]

  if (!store) return null

  const shelf = store.shelves.find((sh) => sh.name === selectedShelfName) ?? store.shelves[0]
  if (!shelf) return null

  const selectedSlot = shelf.slots.find((sl) => sl.code === selectedSlotCode) ?? shelf.slots[0]
  if (!selectedSlot) return null

  const selStatus = SLOT_STATUS_MAP[selectedSlot.status]

  const handleStoreChange = (nextStoreId: string) => {
    void navigate({
      to: "/chain/store-detail",
      search: (prev) => ({
        q: prev.q,
        scope: prev.scope,
        tab: prev.tab,
        store: nextStoreId,
      }),
      replace: true,
    })
  }

  const handleShelfKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>, name: string) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    setSelectedShelfName(name)
  }

  const handleSlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, code: string) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    setSelectedSlotCode(code)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] text-[#94989B]">
            <Link to="/chain/compare" className="text-info hover:underline">
              Chuỗi {ui.brand}
            </Link>{" "}
            › {store.name} › {shelf.name}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Label htmlFor="c3StoreSelect" className="m-0 text-[12px] font-medium text-foreground">
            Cửa hàng:
          </Label>
          <Select value={store.id} onValueChange={handleStoreChange}>
            <SelectTrigger id="c3StoreSelect" className="w-[180px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {stores.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            OSA cửa hàng
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {store.osa.toFixed(1).replace(".", ",")}%
          </span>
          <span
            className={cn(
              "text-[11px] font-medium",
              store.osa >= targets.osa ? "text-success" : "text-destructive",
            )}
          >
            {store.osa >= targets.osa ? "Đạt chỉ tiêu" : "Dưới chỉ tiêu"}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Độ phủ cửa hàng
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {store.coverage.toFixed(1).replace(".", ",")}%
          </span>
          <span
            className={cn(
              "text-[11px] font-medium",
              store.coverage >= targets.coverage ? "text-success" : "text-warning",
            )}
          >
            {store.coverage >= targets.coverage ? "Đạt độ phủ" : "Thiếu độ phủ"}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border">
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Điểm tin cậy
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {store.trust === null ? "—" : `${store.trust}/100`}
          </span>
          <span
            className={cn(
              "text-[11px] font-medium",
              store.trust !== null && store.trust >= 80 ? "text-success" : "text-warning",
            )}
          >
            Bác bỏ {store.dismissal}% · Bỏ sót {store.missed} ca
          </span>
        </div>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">
            Danh sách kệ · {store.name} (chọn 1 kệ để xem lưới 3x4)
          </h2>
          <ChainBadge label="Chế độ chỉ đọc (Chain Manager)" variant="muted" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tên kệ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Nhóm hàng
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  OSA
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Độ phủ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Ô lỗi
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Ảnh gần nhất
                </th>
              </tr>
            </thead>
            <tbody>
              {store.shelves.map((sh) => {
                const active = sh.name === shelf.name
                return (
                  <tr
                    key={sh.name}
                    tabIndex={0}
                    role="button"
                    onClick={() => setSelectedShelfName(sh.name)}
                    onKeyDown={(e) => handleShelfKeyDown(e, sh.name)}
                    className={cn(
                      "cursor-pointer border-b border-border-subtle transition-colors hover:bg-white/[0.02]",
                      active && "bg-primary/10",
                    )}
                  >
                    <td className="p-3 text-[13.2px] font-medium text-white">{sh.name}</td>
                    <td className="p-3 text-[13.2px] text-foreground">{sh.type}</td>
                    <td className="p-3 text-[13.2px] text-foreground">
                      {sh.osa.toFixed(1).replace(".", ",")}%
                    </td>
                    <td className="p-3 text-[13.2px] text-foreground">
                      {sh.coverage.toFixed(1).replace(".", ",")}%
                    </td>
                    <td className="p-3 text-[13.2px] text-foreground">{sh.errorSlots}</td>
                    <td className="p-3 text-[13.2px] text-foreground">{sh.lastPhoto}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">Lưới ô 3x4 · {shelf.name}</h2>
            <span className="text-[11px] text-[#94989B]">
              Bấm vào ô để xem ảnh &amp; SKU kỳ vọng
            </span>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-4 gap-2.5">
              {shelf.slots.map((sl) => {
                const st = SLOT_STATUS_MAP[sl.status]
                const isSelected = sl.code === selectedSlot.code
                return (
                  <div
                    key={sl.code}
                    tabIndex={0}
                    role="button"
                    onClick={() => setSelectedSlotCode(sl.code)}
                    onKeyDown={(e) => handleSlotKeyDown(e, sl.code)}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-[4px] border border-border bg-secondary p-3 transition-colors hover:border-primary",
                      st.tileBorder,
                      isSelected && "border-2 border-primary bg-primary/12",
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-[#94989B]">{sl.code}</span>
                      <ChainBadge label={st.text} variant={st.variant} />
                    </div>
                    <span className="text-[13.2px] font-medium text-white">{sl.sku}</span>
                    <span className="text-[11px] text-foreground">Số lượng: {sl.facing}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <aside
          aria-label="Chi tiết ô kệ"
          className="flex max-h-[calc(100vh-150px)] w-[420px] flex-col gap-4 overflow-y-auto rounded-[4px] border-l border-border bg-card p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="text-[15px] font-medium text-white">
              {shelf.name} · {selectedSlot.code}
            </strong>
            <ChainBadge label={selStatus.text} variant={selStatus.variant} />
          </div>

          <div className="flex flex-col gap-2 rounded-[4px] border border-border bg-background p-3">
            <div className="flex justify-between text-[11px] text-[#94989B]">
              <span>
                Ảnh chụp {selectedSlot.time} · {ui.todayLabel}
              </span>
              <span>{store.name}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {shelf.slots.map((sl) => {
                const st = SLOT_STATUS_MAP[sl.status]
                const isCur = sl.code === selectedSlot.code
                const photoCls =
                  isCur && !st.photoClass ? SLOT_STATUS_MAP.wrong.photoClass : st.photoClass
                return (
                  <div
                    key={sl.code}
                    className={cn(
                      "flex h-[52px] flex-col items-center justify-center rounded-[3px] border border-border-subtle bg-secondary p-1 text-center text-[10.56px] text-foreground",
                      photoCls,
                    )}
                    style={isCur ? { outline: "2px solid #FFFFFF" } : undefined}
                  >
                    <strong>{sl.code}</strong>
                    <span>{sl.sku.split(" ")[0]}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
              <span className="text-[#94989B]">Cửa hàng</span>
              <span className="text-right font-medium text-white">{store.name}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
              <span className="text-[#94989B]">Vị trí ô</span>
              <span className="text-right font-medium text-white">{selectedSlot.code}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
              <span className="text-[#94989B]">SKU kỳ vọng</span>
              <span className="text-right font-medium text-white">{selectedSlot.sku}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
              <span className="text-[#94989B]">Số lượng hiện tại / chuẩn</span>
              <span className="text-right font-medium text-white">{selectedSlot.facing}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
              <span className="text-[#94989B]">Trạng thái</span>
              <span className="text-right font-medium text-white">{selStatus.text}</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
