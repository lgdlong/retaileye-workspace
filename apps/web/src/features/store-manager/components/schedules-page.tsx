import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAddScheduleMutation } from "../api/use-manager-mutations"
import { useEmployeesQuery, useSchedulesQuery } from "../api/use-manager-queries"
import { StatusBadge } from "./status-badge"

export function SchedulesPage() {
  const { data: schedulesData } = useSchedulesQuery()
  const { data: employees = [] } = useEmployeesQuery()
  const addSchedule = useAddScheduleMutation()

  const { schedules, shelfOptions, defaultShelf, defaultStart, defaultDuration, heading } =
    schedulesData
  const defaultEmployee = employees[0]?.name ?? ""
  const [shelf, setShelf] = useState<string>(defaultShelf)
  const [start, setStart] = useState<string>(defaultStart)
  const [duration, setDuration] = useState<number>(defaultDuration)
  const [employee, setEmployee] = useState(defaultEmployee)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const selectedEmp = employee || defaultEmployee
    const clampedDuration = Math.min(180, Math.max(15, Number(duration) || defaultDuration))
    addSchedule.mutate(
      {
        shelf,
        start: start.trim() || defaultStart,
        duration: clampedDuration,
        employee: selectedEmp,
      },
      {
        onSuccess: () => {
          toast.success("Đã tạo ca kiểm tra mới")
        },
      },
    )
  }

  return (
    <>
      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">Thêm ca kiểm tra mới</h2>
        </div>
        <div className="p-5">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-[1.2fr_0.8fr_0.8fr_1.2fr_auto] items-end gap-3"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="m8Shelf" className="text-[12px] font-medium text-foreground">
                Chọn kệ
              </Label>
              <Select value={shelf} onValueChange={setShelf}>
                <SelectTrigger id="m8Shelf">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {shelfOptions.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="m8Start" className="text-[12px] font-medium text-foreground">
                Giờ bắt đầu
              </Label>
              <Input
                id="m8Start"
                type="text"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                placeholder="HH:mm"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="m8Duration" className="text-[12px] font-medium text-foreground">
                Số phút
              </Label>
              <Input
                id="m8Duration"
                type="number"
                min={15}
                max={180}
                value={duration}
                onChange={(e) => {
                  const parsed = Number.parseInt(e.target.value, 10)
                  setDuration(Number.isNaN(parsed) ? defaultDuration : parsed)
                }}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="m8Employee" className="text-[12px] font-medium text-foreground">
                Nhân viên
              </Label>
              <Select value={employee} onValueChange={setEmployee}>
                <SelectTrigger id="m8Employee">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.name} value={emp.name}>
                      {emp.name} ({emp.shift})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit">Tạo ca</Button>
          </form>
        </div>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">{heading}</h2>
          <span className="text-[12px] text-[#94989B]">Tổng {schedules.length} ca định kỳ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tên ca
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tần suất
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Kệ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Giờ bắt đầu
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Thời lượng
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Nhân viên
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((sc) => (
                <tr key={sc.id} className="hover:bg-white/[0.02]">
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <strong className="font-medium text-white">{sc.name}</strong>
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {sc.freq}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {sc.shelf}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {sc.start}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {sc.duration} phút
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {sc.employee}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <StatusBadge label={sc.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
