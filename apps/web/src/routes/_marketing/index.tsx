import { createFileRoute, Link } from "@tanstack/react-router"
import { Network, ScanLine, ShieldCheck, Store } from "lucide-react"

export const Route = createFileRoute("/_marketing/")({
  component: DashboardHomePage,
})

const ROLE_CARDS = [
  {
    to: "/staff",
    title: "Store Staff",
    description: "Ca kiểm tra, quét QR, kết quả phân tích, châm hàng",
    icon: ScanLine,
  },
  {
    to: "/manager",
    title: "Store Manager",
    description: "Ca làm, planogram, nhiệm vụ, cảnh báo, châm hàng",
    icon: Store,
  },
  {
    to: "/chain",
    title: "Chain Manager",
    description: "So sánh cửa hàng, chất lượng kệ, thiếu hàng, spot audit",
    icon: Network,
  },
  {
    to: "/admin",
    title: "Quản trị cửa hàng",
    description: "Người dùng, cửa hàng, kệ, SKU, ngưỡng cảnh báo",
    icon: ShieldCheck,
  },
] as const

function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="m-0 text-[26.4px] font-medium text-white">RetailEye</h1>
        <p className="text-[13.2px] font-normal text-muted-foreground">
          Chọn giao diện theo vai trò để xem prototype.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {ROLE_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.to}
              to={card.to}
              className="group flex flex-col gap-2 rounded-[4px] border border-border bg-card px-4 py-4 no-underline shadow-sm transition-colors hover:border-primary/60 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-[15px] font-medium text-white">{card.title}</span>
              <span className="text-[13.2px] font-normal leading-[1.5] text-[#94989B]">
                {card.description}
              </span>
              <span className="font-mono text-[11.5px] font-normal text-[#94989B]">{card.to}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
