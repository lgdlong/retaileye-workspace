import { Info } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useSubmitRestockMutation } from "../api/use-manager-mutations"
import { useRestockQuery } from "../api/use-manager-queries"
import { StatusBadge } from "./status-badge"

export function RestockPage() {
  const { data: restockData } = useRestockQuery()
  const { requests, heading } = restockData
  const submitRestock = useSubmitRestockMutation()

  const handleSubmit = () => {
    submitRestock.mutate(undefined, {
      onSuccess: () => {
        toast.success(
          `Đã gửi đề nghị nhập hàng (${new Set(requests.map((r) => r.skuCode)).size} SKU)`,
        )
      },
    })
  }

  return (
    <>
      <div className="flex items-center gap-2.5 rounded-[4px] border border-info/25 border-l-[3px] border-l-info bg-info/8 px-4 py-3 text-[13.2px] text-white">
        <Info size={16} className="shrink-0 text-info" aria-hidden="true" />
        <span>
          Phiếu này chỉ để ghi nhận nhu cầu nhập hàng khi hết kho sau. Việc đặt hàng chính thức thực
          hiện ngoài hệ thống.
        </span>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">{heading}</h2>
          <Button type="button" onClick={handleSubmit}>
            Gửi đề nghị
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Mã SKU
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tên sản phẩm
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tồn kho
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Đề nghị nhập
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Lý do
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Trạng thái
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Nguồn
                </th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.skuCode} className="hover:bg-white/[0.02]">
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <span className="text-[#94989B]">{r.skuCode}</span>
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <strong className="font-medium text-white">{r.name}</strong>
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {r.stock}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <strong className="font-medium text-white">{r.suggest}</strong>
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {r.reason}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <StatusBadge label={r.status} />
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <Link to="/manager/alerts" className="text-info hover:underline">
                      {r.source}
                    </Link>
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
