import type { TaskPriority } from "@retaileye/shared"
import { createContext, type ReactNode, useCallback, useContext, useState } from "react"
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
import { useAddTaskMutation } from "../api/use-manager-mutations"
import { useEmployeesQuery, useTasksQuery } from "../api/use-manager-queries"

interface AssignDialogContextValue {
  openAssign: (target: string) => void
}

const AssignDialogContext = createContext<AssignDialogContextValue | null>(null)

export function useAssignDialog(): AssignDialogContextValue {
  const ctx = useContext(AssignDialogContext)
  if (!ctx) {
    return { openAssign: () => {} }
  }
  return ctx
}

export function AssignTaskDialogProvider({ children }: { children: ReactNode }) {
  const { data: tasksData } = useTasksQuery()
  const defaultTarget = tasksData.defaultTargetShelf
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState(defaultTarget)

  const openAssign = useCallback(
    (nextTarget: string) => {
      setTarget(nextTarget || defaultTarget)
      setOpen(true)
    },
    [defaultTarget],
  )

  return (
    <AssignDialogContext.Provider value={{ openAssign }}>
      {children}
      <AssignTaskDialog open={open} target={target} onOpenChange={setOpen} />
    </AssignDialogContext.Provider>
  )
}

export interface AssignTaskDialogProps {
  open: boolean
  target: string
  onOpenChange: (open: boolean) => void
}

export function AssignTaskDialog({ open, target, onOpenChange }: AssignTaskDialogProps) {
  const { data: employees = [] } = useEmployeesQuery()
  const { data: tasksData } = useTasksQuery()
  const { tasks, defaultDeadline } = tasksData
  const addTask = useAddTaskMutation()

  const defaultEmployee = employees[0]?.name ?? ""
  const [employee, setEmployee] = useState(defaultEmployee)
  const [deadline, setDeadline] = useState<string>(defaultDeadline)
  const [priority, setPriority] = useState<TaskPriority>("Bình thường")
  const [note, setNote] = useState("")

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setNote("")
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const selectedEmp = employee || defaultEmployee
    addTask.mutate(
      {
        target,
        employee: selectedEmp,
        deadline: deadline.trim() || defaultDeadline,
        priority,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          setNote("")
          toast.success(`Đã giao việc cho ${selectedEmp}`)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Giao việc</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-0.5 rounded-[3.2px] border-l-[3px] border-l-primary bg-secondary px-3 py-2.5">
              <span className="text-[11px] text-[#94989B] uppercase">Đối tượng</span>
              <strong className="text-[13.2px] font-medium text-white">{target}</strong>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="assignEmployee" className="text-[12px] font-medium text-foreground">
                Nhân viên thực hiện
              </Label>
              <Select value={employee} onValueChange={setEmployee}>
                <SelectTrigger id="assignEmployee">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => {
                    const openCount = tasks.filter(
                      (t) => t.employee === emp.name && t.status === "Đang mở",
                    ).length
                    return (
                      <SelectItem key={emp.name} value={emp.name}>
                        {emp.name} ({emp.shift} · {openCount} việc đang mở)
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="assignDeadline" className="text-[12px] font-medium text-foreground">
                  Hạn hoàn thành
                </Label>
                <Input
                  id="assignDeadline"
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="assignPriority" className="text-[12px] font-medium text-foreground">
                  Mức độ ưu tiên
                </Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
                  <SelectTrigger id="assignPriority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bình thường">Bình thường</SelectItem>
                    <SelectItem value="Gấp">Gấp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="assignNote" className="text-[12px] font-medium text-foreground">
                Ghi chú
              </Label>
              <textarea
                id="assignNote"
                rows={3}
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập hướng dẫn châm hàng hoặc kiểm tra lại..."
                className="min-h-[70px] w-full resize-y rounded-[3.2px] border border-[#94989B] bg-card px-[11.2px] py-2 text-[13.2px] font-normal text-input-text outline-none transition-colors focus:border-primary"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit">Giao</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
