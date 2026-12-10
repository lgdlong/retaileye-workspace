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
import type { ChainSearchParams } from "../lib/search"
import { ChainBadge, type ChainBadgeVariant } from "./chain-badge"

const SHELF_OPTIONS = ["Kệ 1 (mát)", "Kệ 2 (khô)", "Kệ 3 (mát)", "Tất cả kệ"] as const

const TIME_SLOT_OPTIONS = [
  "09:30–11:30",
  "11:30–13:00 (Cao điểm)",
  "14:00–16:00",
  "17:00–19:00 (Cao điểm)",
] as const

function statusBadgeVariant(badge: string): ChainBadgeVariant {
  if (badge === "badge-info") return "info"
  if (badge === "badge-success") return "success"
  if (badge === "badge-warning") return "warning"
  if (badge === "badge-danger") return "danger"
  return "muted"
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

  const stores = data?.stores ?? []
  const history = data?.history ?? []
  const randomConfig = data?.randomConfig ?? {
    openHour: "06:00",
    closeHour: "22:00",
    peakWindows: ["11:30-13:00", "17:00-19:00"],
    photosPerWeek: 6,
    minDuration: 60,
  }

  // Send tab state
  const [selectedStores, setSelectedStores] = useState<string[]>(["ck-q1", "ck-td"])
  const [shelf, setShelf] = useState<string>("Kệ 3 (mát)")
  const [timeSlot, setTimeSlot] = useState<string>("14:00–16:00")
  const [deadline, setDeadline] = useState<string>("2026-03-12T16:00")
  const [note, setNote] = useState<string>("")

  // Config tab state
  const [openHour, setOpenHour] = useState<string>(randomConfig.openHour)
  const [closeHour, setCloseHour] = useState<string>(randomConfig.closeHour)
  const [photosPerWeek, setPhotosPerWeek] = useState<string>(String(randomConfig.photosPerWeek))
  const [minDuration, setMinDuration] = useState<string>(String(randomConfig.minDuration))

  // Add peak window modal
  const [addPeakOpen, setAddPeakOpen] = useState(false)
  const [newPeakValue, setNewPeakValue] = useState("20:00-21:00")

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
      search: (prev: ChainSearchParams) => ({
        ...prev,
        tab: nextTab,
      }),
      replace: true,
    })
  }

  const toggleStore = (storeId: string) => {
    setSelectedStores((prev) =>
      prev.includes(storeId) ? prev.filter((id) => id !== storeId) : [...prev, storeId],
    )
  }

  const handleSendSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (selectedStores.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 cửa hàng.")
      return
    }
    const deadlineIso = deadline || "2026-03-12T16:00"
    sendSpotAudit.mutate(
      {
        storeIds: selectedStores,
        shelf,
        timeSlot,
        deadline: deadlineIso,
      },
      {
        onSuccess: () => {
          toast.success(`Đã gửi kiểm tra đột xuất tới ${selectedStores.length} cửa hàng`)
        },
      },
    )
  }

  const handleConfigSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    saveRandomConfig.mutate(
      {
        openHour: openHour.trim() || "06:00",
        closeHour: closeHour.trim() || "22:00",
        photosPerWeek: Number.parseInt(photosPerWeek, 10) || 6,
        minDuration: Number.parseInt(minDuration, 10) || 60,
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
                  <span className="text-[12px] font-medium text-foreground">Chọn cửa hàng</span>
                  <div className="flex flex-col gap-2">
                    {stores.map((st) => {
                      const checked = selectedStores.includes(st.id)
                      return (
                        <label
                          key={st.id}
                          className="flex cursor-pointer items-center justify-between gap-2.5 rounded-[3.2px] border border-border-subtle bg-secondary px-3 py-2 text-white transition-colors hover:border-primary"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStore(st.id)}
                              className="h-3.5 w-3.5 accent-primary"
                            />
                            <span>{st.name}</span>
                          </span>
                          <span className="text-[11px] text-[#94989B]">
                            Độ phủ {st.coverage.toFixed(1).replace(".", ",")}%
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="c4ShelfSelect"
                      className="text-[12px] font-medium text-foreground"
                    >
                      Chọn kệ
                    </Label>
                    <Select value={shelf} onValueChange={setShelf}>
                      <SelectTrigger id="c4ShelfSelect" className="w-full bg-card">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SHELF_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        {TIME_SLOT_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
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
                    placeholder="Ví dụ: Kiểm tra châm hàng Sting 330ml đầu giờ chiều..."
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
              <h2 className="m-0 text-[13.2px] font-medium text-white">
                Lịch sử kiểm tra đột xuất hôm nay (12/03)
              </h2>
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
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-b border-border-subtle hover:bg-white/[0.02]">
                      <td className="p-3 text-[13.2px] font-medium text-white">{h.store}</td>
                      <td className="p-3 text-[13.2px] text-foreground">{h.shelf}</td>
                      <td className="p-3 text-[13.2px] text-foreground">{h.timeSlot}</td>
                      <td className="p-3 text-[13.2px] text-foreground">{h.deadline}</td>
                      <td className="p-3 text-[13.2px]">
                        <ChainBadge label={h.status} variant={statusBadgeVariant(h.badge)} />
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
            <span className="text-[11px] text-[#94989B]">Áp dụng cho cả 3 cửa hàng Circle K</span>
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
                      setNewPeakValue("20:00-21:00")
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
                Khung giờ (VD: 20:00-21:00)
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
