import { formatCurrencyVnd } from "@retaileye/shared"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_marketing/")({
  component: DashboardHomePage,
})

const SAMPLE_METRICS = [
  {
    label: "Doanh thu hôm nay",
    value: formatCurrencyVnd(18_450_000),
    badge: "+12.4%",
    tone: "success",
  },
  { label: "Đơn hàng đang xử lý", value: "42", badge: "Trực tuyến", tone: "info" },
  { label: "Cảnh báo tồn kho", value: "5", badge: "Cần nhập", tone: "warning" },
] as const

const SAMPLE_ROWS = [
  { id: "ORD-1024", store: "Chi nhánh Quận 1", total: 1_250_000, status: "Hoàn tất" },
  { id: "ORD-1025", store: "Chi nhánh Quận 3", total: 890_000, status: "Đang giao" },
] as const

function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[26.4px] font-medium text-white">Tổng quan hệ thống RetailEye</h1>
          <p className="text-[13.2px] font-normal text-muted-foreground">
            Giao diện chuẩn DESIGN.md (Poppins 400/500, chỉ th dùng 700).
          </p>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {SAMPLE_METRICS.map((metric) => (
          <div key={metric.label} className="rounded-lg border border-border bg-card p-5">
            <p className="text-[13.2px] font-normal text-muted-foreground">{metric.label}</p>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-[22px] font-medium text-white">{metric.value}</span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-success">
                {metric.badge}
              </span>
            </div>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-[15px] font-medium text-white">Đơn hàng gần đây</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.2px]">
            <thead className="border-b border-border bg-secondary/40">
              <tr>
                <th className="px-5 py-3 font-bold text-white">Mã đơn</th>
                <th className="px-5 py-3 font-bold text-white">Cửa hàng</th>
                <th className="px-5 py-3 font-bold text-white">Giá trị</th>
                <th className="px-5 py-3 font-bold text-white">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_ROWS.map((row) => (
                <tr key={row.id}>
                  <td className="px-5 py-3 font-normal text-white">{row.id}</td>
                  <td className="px-5 py-3 font-normal text-foreground">{row.store}</td>
                  <td className="px-5 py-3 font-normal text-foreground">
                    {formatCurrencyVnd(row.total)}
                  </td>
                  <td className="px-5 py-3 font-normal text-foreground">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
