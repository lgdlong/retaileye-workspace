import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useState } from "react"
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
import { cn } from "@/lib/utils"
import {
  useAddPeakWindowMutation,
  useRemovePeakWindowMutation,
  useSaveRandomConfigMutation,
  useSendSpotAuditMutation,
} from "../api/use-chain-mutations"
import { useChainSpotAuditQuery } from "../api/use-chain-queries"
import type { ChainSearchParams } from "@/lib/route-search"
import { ChainBadge, type ChainBadgeVariant } from "./chain-badge"

function statusBadgeVariant(badge: string, status?: string): ChainBadgeVariant {
  if (status === "Hoàn tất") return "success"
  if (status === "Đã nhận") return "warning"
  if (status === "Quá hạn") return "danger"
  if (status === "Mở") return "info"
  if (badge === "badge-info") return "info"
  if (badge === "badge-success") return "success"
  if (badge === "badge-warning") return "warning"
  if (badge === "badge-danger") return "danger"
  return "muted"
}

function overdueReasonLabel(reason: string | null | undefined): string {
  if (reason === "no_accept") return "Chưa có người nhận"
  if (reason === "not_completed") return "Đã nhận nhưng chưa xong"
  return "—"
}

export function SpotAuditPage() {
  const navigate = useNavigate()
  const { data } = useChainSpotAuditQuery()
  const sendSpotAudit = useSendSpotAuditMutation()
  const addPeakWindow = useAddPeakWindowMutation()
  const removePeakWindow = useRemovePeakWindowMutation()
  const saveRandomConfig = useSaveRandomConfigMutation()

  const searchTab = useRouterState({
    select: (s) => (s.location.search as ChainSearchParams).tab,
  })
  const activeTab: "send" | "config" = searchTab === "config" ? "config" : "send"

  const stores = data.stores
  const history = data.history
  const randomConfig = data.randomConfig
  const ui = data.ui
  const defaults = ui.defaults

  // Send tab state — 1 cửa hàng, nhiều kệ thuộc cửa hàng đó
  const [selectedStoreId, setSelectedStoreId] = useState<string>(defaults.storeId)
  const [selectedShelves, setSelectedShelves] = useState<string[]>(
    defaults.shelf ? [defaults.shelf] : [],
  )
  const [timeSlot, setTimeSlot] = useState<string>(defaults.timeSlot)
  const [deadline, setDeadline] = useState<string>(defaults.deadline)
  const [note, setNote] = useState<string>("")

  const selectedStore = stores.find((s) => s.id === selectedStoreId) ?? stores[0]
  const storeShelfOptions = selectedStore
    ? selectedStore.shelves.map((sh) => sh.name)
    : ui.shelfOptions

  // Config tab state
  const [openHour, setOpenHour] = useState<string>(randomConfig.openHour)
  const [closeHour, setCloseHour] = useState<string>(randomConfig.closeHour)
  const [photosPerWeek, setPhotosPerWeek] = useState<string>(String(randomConfig.photosPerWeek))
  const [minDuration, setMinDuration] = useState<string>(String(randomConfig.minDuration))

  // Add peak window modal
  const [addPeakOpen, setAddPeakOpen] = useState(false)
  const [newPeakValue, setNewPeakValue] = useState(defaults.peakWindow)

  useEffect(() => {
    setOpenHour(randomConfig.openHour)
    setCloseHour(randomConfig.closeHour)
    setPhotosPerWeek(String(randomConfig.photosPerWeek))
    setMinDuration(String(randomConfig.minDuration))
  }, [
    randomConfig.openHour,
    randomConfig.closeHour,
    randomConfig.photosPerWeek,
    randomConfig.minDuration,
  ])

  const handleTabChange = (nextTab: "send" | "config") => {
    void navigate({
      to: "/chain/spot-audit",
      search: (prev) => ({
        ...prev,
        tab: nextTab,
      }),
      replace: true,
    })
  }

  const handleSelectStore = (storeId: string) => {
    setSelectedStoreId(storeId)
    const nextStore = stores.find((s) => s.id === storeId)
    const nextFirstShelf = nextStore?.shelves[0]?.name
    setSelectedShelves(nextFirstShelf ? [nextFirstShelf] : [])
  }

  const toggleShelf = (shelfName: string) => {
    setSelectedShelves((prev) =>
      prev.includes(shelfName) ? prev.filter((name) => name !== shelfName) : [...prev, shelfName],
    )
  }

  const handleSendSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedStoreId || selectedShelves.length === 0) {
      toast.error("Vui lòng chọn 1 cửa hàng và ít nhất 1 kệ.")
      return
    }
    const deadlineIso = deadline || defaults.deadline
    sendSpotAudit.mutate(
      {
        storeId: selectedStoreId,
        shelves: selectedShelves,
        timeSlot,
        deadline: deadlineIso,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success(
            `Đã gửi kiểm tra đột xuất (${selectedShelves.length} kệ) tới ${selectedStore?.name ?? selectedStoreId}`,
          )
        },
      },
    )
  }

  const handleConfigSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    saveRandomConfig.mutate(
      {
        openHour: openHour.trim() || randomConfig.openHour,
        closeHour: closeHour.trim() || randomConfig.closeHour,
        photosPerWeek: Number.parseInt(photosPerWeek, 10) || randomConfig.photosPerWeek,
        minDuration: Number.parseInt(minDuration, 10) || randomConfig.minDuration,
      },
      {
        onSuccess: () => {
          toast.success("Đã lưu cấu hình chụp ngẫu nhiên cho toàn chuỗi")
        },
      },
    )
  }

  const handleAddPeakSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = newPeakValue.trim()
    if (trimmed && !randomConfig.peakWindows.includes(trimmed)) {
      addPeakWindow.mutate(trimmed)
    }
    setAddPeakOpen(false)
  }

  return (
    <>
      <div
        role="tablist"
        aria-label="Chức năng kiểm tra đột xuất"
        className="flex items-center gap-5 border-b border-border"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "send"}
          onClick={() => handleTabChange("send")}
          className={cn(
            "-mb-px cursor-pointer border-0 border-b-2 bg-transparent px-1 py-2.5 text-[13.2px] font-medium transition-colors",
            activeTab === "send"
              ? "border-primary text-primary"
              : "border-transparent text-[#94989B] hover:text-white",
          )}
        >
          Gửi kiểm tra đột xuất
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "config"}
          onClick={() => handleTabChange("config")}
          className={cn(
            "-mb-px cursor-pointer border-0 border-b-2 bg-transparent px-1 py-2.5 text-[13.2px] font-medium transition-colors",
            activeTab === "config"
              ? "border-primary text-primary"
              : "border-transparent text-[#94989B] hover:text-white",
          )}
        >
          Cấu hình chụp ngẫu nhiên
        </button>
      </div>

      {activeTab === "send" ? (
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
              <h2 className="m-0 text-[13.2px] font-medium text-white">
                Gửi yêu cầu kiểm tra đột xuất
              </h2>
              <span className="text-[11px] text-[#94989B]">
                Không báo trước · countdown tại cửa hàng
              </span>
            </div>
            <div className="p-5">
              <form noValidate onSubmit={handleSendSubmit} className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-medium text-foreground">
                    Chọn cửa hàng (1 cửa hàng)
                  </span>
                  <div className="flex flex-col gap-2">
                    {stores.map((st) => {
                      const checked = selectedStoreId === st.id
                      return (
                        <label
                          key={st.id}
                          className="flex cursor-pointer items-center justify-between gap-2.5 rounded-[3.2px] border border-border-subtle bg-secondary px-3 py-2 text-white transition-colors hover:border-primary"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="spotAuditStore"
                              checked={checked}
                              onChange={() => handleSelectStore(st.id)}
                              className="h-3.5 w-3.5 accent-primary"
                            />
                            <span>{st.name}</span>
                          </span>
                          <span className="text-[11px] text-[#94989B]">
                            {st.shelves.length} kệ · Độ phủ{" "}
                            {st.coverage.toFixed(1).replace(".", ",")}%
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-foreground">
                      Chọn kệ thuộc cửa hàng ({selectedShelves.length}/{storeShelfOptions.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedShelves(
                          selectedShelves.length === storeShelfOptions.length
                            ? []
                            : [...storeShelfOptions],
                        )
                      }
                      className="text-[11px] font-medium text-primary hover:underline"
                    >
                      {selectedShelves.length === storeShelfOptions.length
                        ? "Bỏ chọn tất cả"
                        : "Chọn tất cả"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {storeShelfOptions.map((opt) => {
                      const checked = selectedShelves.includes(opt)
                      return (
                        <label
                          key={opt}
                          className="flex cursor-pointer items-center gap-2 rounded-[3.2px] border border-border-subtle bg-secondary px-2.5 py-1.5 text-[12.5px] text-white transition-colors hover:border-primary"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleShelf(opt)}
                            className="h-3.5 w-3.5 accent-primary"
                          />
                          <span className="truncate">{opt}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="c4TimeSlotSelect"
                    className="text-[12px] font-medium text-foreground"
                  >
                    Khung giờ
                  </Label>
                  <Select value={timeSlot} onValueChange={setTimeSlot}>
                    <SelectTrigger id="c4TimeSlotSelect" className="w-full bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ui.timeSlotOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="c4DeadlineInput"
                    className="text-[12px] font-medium text-foreground"
                  >
                    Hạn hoàn thành
                  </Label>
                  <Input
                    id="c4DeadlineInput"
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="c4NoteInput" className="text-[12px] font-medium text-foreground">
                    Ghi chú
                  </Label>
                  <textarea
                    id="c4NoteInput"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={ui.notePlaceholder}
                    className="w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-1.5 text-[13.2px] text-[#BFC1C6] placeholder:text-[#94989B]/60 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" className="whitespace-nowrap">
                    Gửi kiểm tra đột xuất
                  </Button>
                </div>
              </form>
            </div>
          </div>

          <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
              <h2 className="m-0 text-[13.2px] font-medium text-white">{ui.historyTitle}</h2>
              <ChainBadge label={`${history.length} lượt`} variant="info" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse tabular-nums">
                <thead>
                  <tr>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Cửa hàng
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Kệ
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Khung giờ
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Hạn
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Trạng thái
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Người nhận
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Nhận / Xong
                    </th>
                    <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                      Lý do quá hạn
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-b border-border-subtle hover:bg-white/[0.02]">
                      <td className="p-3 text-[13.2px] font-medium text-white">{h.store}</td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        {h.shelves && h.shelves.length > 0 ? h.shelves.join(", ") : h.shelf}
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">{h.timeSlot}</td>
                      <td className="p-3 text-[13.2px] text-foreground">{h.deadline}</td>
                      <td className="p-3 text-[13.2px]">
                        <ChainBadge
                          label={h.status}
                          variant={statusBadgeVariant(h.badge, h.status)}
                        />
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">{h.assignee ?? "—"}</td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        {h.completedAt
                          ? `Xong ${h.completedAt}`
                          : h.acceptedAt
                            ? `Nhận ${h.acceptedAt}`
                            : "—"}
                      </td>
                      <td className="p-3 text-[13.2px] text-foreground">
                        {overdueReasonLabel(h.overdueReason)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Cấu hình chụp ngẫu nhiên toàn chuỗi
            </h2>
            <span className="text-[11px] text-[#94989B]">{ui.configScopeLabel}</span>
          </div>
          <div className="p-5">
            <form
              noValidate
              onSubmit={handleConfigSubmit}
              className="flex max-w-[680px] flex-col gap-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cfgOpenHour" className="text-[12px] font-medium text-foreground">
                    Giờ bắt đầu hoạt động
                  </Label>
                  <Input
                    id="cfgOpenHour"
                    type="text"
                    value={openHour}
                    onChange={(e) => setOpenHour(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cfgCloseHour" className="text-[12px] font-medium text-foreground">
                    Giờ kết thúc hoạt động
                  </Label>
                  <Input
                    id="cfgCloseHour"
                    type="text"
                    value={closeHour}
                    onChange={(e) => setCloseHour(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-foreground">
                  Khung giờ cao điểm cần tránh
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {randomConfig.peakWindows.map((win) => (
                    <span
                      key={win}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-1 text-[12px] font-medium text-white"
                    >
                      <span>{win}</span>
                      <button
                        type="button"
                        aria-label={`Xóa khung giờ ${win}`}
                        onClick={() => removePeakWindow.mutate(win)}
                        className="cursor-pointer border-0 bg-transparent px-0.5 text-[13.2px] leading-none text-[#94989B] hover:text-destructive"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="whitespace-nowrap"
                    onClick={() => {
                      setNewPeakValue(defaults.peakWindow)
                      setAddPeakOpen(true)
                    }}
                  >
                    + Thêm
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="cfgPhotosPerWeek"
                    className="text-[12px] font-medium text-foreground"
                  >
                    Số ảnh / tuần mỗi cửa hàng
                  </Label>
                  <Input
                    id="cfgPhotosPerWeek"
                    type="number"
                    min={1}
                    max={30}
                    value={photosPerWeek}
                    onChange={(e) => setPhotosPerWeek(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="cfgMinDuration"
                    className="text-[12px] font-medium text-foreground"
                  >
                    Thời lượng tối thiểu (phút)
                  </Label>
                  <Input
                    id="cfgMinDuration"
                    type="number"
                    min={30}
                    max={180}
                    step={15}
                    value={minDuration}
                    onChange={(e) => setMinDuration(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-start">
                <Button type="submit" className="whitespace-nowrap">
                  Lưu cấu hình
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Dialog open={addPeakOpen} onOpenChange={setAddPeakOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Thêm khung giờ cao điểm cần tránh</DialogTitle>
          </DialogHeader>
          <form id="addPeakForm" onSubmit={handleAddPeakSubmit}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="newPeakInput" className="text-[12px] font-medium text-foreground">
                {ui.peakWindowHint}
              </Label>
              <Input
                id="newPeakInput"
                type="text"
                value={newPeakValue}
                onChange={(e) => setNewPeakValue(e.target.value)}
                required
              />
            </div>
          </form>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="whitespace-nowrap"
              onClick={() => setAddPeakOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" form="addPeakForm" className="whitespace-nowrap">
              Thêm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
