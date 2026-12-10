import { useNavigate } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"
import { useAlertsQuery, useShelfCellsQuery } from "../api/use-staff-queries"
import type { StaffAlertsSearch } from "@/lib/route-search"
import { BackroomSheet } from "./backroom-sheet"
import { ShelfGrid } from "./shelf-grid"

export type StaffAlertsPageProps = StaffAlertsSearch

type AlertFilter = NonNullable<StaffAlertsSearch["filter"]>

const FILTER_CHIPS: ReadonlyArray<{ key: AlertFilter; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "empty", label: "Trống" },
  { key: "wrong", label: "Sai SKU" },
  { key: "pending_approval", label: "Chờ duyệt" },
]

function AlertThumb({ color, isEmpty }: { color: string; isEmpty: boolean }) {
  return (
    <div className="h-[56px] w-[56px] shrink-0 overflow-hidden rounded-[4px] border border-border bg-[#151922]">
      <svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">
        <rect width="56" height="56" fill="#151922" />
        {isEmpty ? (
          <>
            <rect
              x="8"
              y="8"
              width="40"
              height="40"
              rx="4"
              fill="rgba(217,83,79,0.15)"
              stroke={color}
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text x="28" y="33" textAnchor="middle" fill="#D9534F" fontSize="16" fontWeight="500">
              !
            </text>
          </>
        ) : (
          <>
            <rect x="12" y="16" width="12" height="28" rx="3" fill={color} opacity="0.9" />
            <rect x="30" y="16" width="12" height="28" rx="3" fill={color} opacity="0.5" />
            <rect
              x="4"
              y="4"
              width="48"
              height="48"
              rx="4"
              fill="none"
              stroke={color}
              strokeWidth="2"
            />
          </>
        )}
      </svg>
    </div>
  )
}

export function StaffAlertsPage({
  view = "pending",
  filter = "all",
  q = "",
  alert: alertId,
}: StaffAlertsPageProps) {
  const navigate = useNavigate()
  const { data: alertsData } = useAlertsQuery()
  const alerts = alertsData.alerts

  const [searchOpen, setSearchOpen] = useState(Boolean(q))
  const [backroomSku, setBackroomSku] = useState<string | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    function onToggleSearch() {
      setSearchOpen((prev) => {
        const next = !prev
        if (next) {
          window.setTimeout(() => {
            searchInputRef.current?.focus()
          }, 0)
        }
        return next
      })
    }
    window.addEventListener("staff:toggle-alert-search", onToggleSearch)
    return () => window.removeEventListener("staff:toggle-alert-search", onToggleSearch)
  }, [])

  const selectedAlert = alertId ? alerts.find((a) => a.id === alertId) : undefined
  const detailShelfId = selectedAlert?.shelf ?? "Kệ 3"
  const { data: shelfData } = useShelfCellsQuery(detailShelfId)

  const pendingCount = alerts.filter((a) => a.tab === "pending").length

  if (selectedAlert) {
    const meta = STAFF_STATUS_META[selectedAlert.status]
    return (
      <section aria-label="Chi tiết cảnh báo" className="flex flex-col gap-3 pb-4">
        <ShelfGrid cells={shelfData.cells} highlightPos={selectedAlert.pos} />

        <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-medium text-white">
              {selectedAlert.sku} · số lượng {selectedAlert.facing}
            </span>
            <span
              className={cn(
                "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                meta.badgeClass,
              )}
            >
              {meta.label}
            </span>
          </div>
          <div className="mt-1 text-[12px] text-[#94989B]">{selectedAlert.duration}</div>
        </div>

        <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm">
          <div className="mb-2 text-[13.5px] font-medium text-white">Lịch sử ô này</div>
          <div className="ml-1 flex flex-col gap-2 border-l-2 border-border pl-3">
            {selectedAlert.history.map((h, idx) => {
              const hMeta = STAFF_STATUS_META[h.status]
              return (
                <div
                  key={`${h.time}-${idx}`}
                  className="flex items-center justify-between text-[12.5px]"
                >
                  <span className="text-[12px] text-[#94989B]">{h.time}</span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                      hMeta.badgeClass,
                    )}
                  >
                    {h.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              void navigate({
                to: "/staff/tasks",
                search: {
                  shelf: selectedAlert.shelf,
                  queue: selectedAlert.pos,
                  back: "s4",
                  view,
                  filter,
                  q: q || undefined,
                  alert: selectedAlert.id,
                },
              })
            }}
            className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
          >
            Châm ngay
          </button>
          <button
            type="button"
            onClick={() => setBackroomSku(selectedAlert.sku)}
            className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
          >
            Báo hết kho
          </button>
        </div>

        <BackroomSheet
          open={Boolean(backroomSku)}
          onOpenChange={(open) => {
            if (!open) setBackroomSku(null)
          }}
          sku={backroomSku ?? ""}
        />
      </section>
    )
  }

  const normalizedQuery = q.trim().toLowerCase()
  const filtered = alerts.filter((a) => {
    if (a.tab !== view) return false
    if (filter === "empty" && a.status !== "empty") return false
    if (filter === "wrong" && a.status !== "wrong") return false
    if (filter === "pending_approval" && !a.pendingApproval) return false
    if (normalizedQuery) {
      const hay = `${a.shelf} ${a.pos} ${a.sku}`.toLowerCase()
      if (!hay.includes(normalizedQuery)) return false
    }
    return true
  })

  return (
    <section aria-label="Cảnh báo" className="flex flex-col gap-3 pb-4">
      {searchOpen ? (
        <div>
          <input
            ref={searchInputRef}
            type="text"
            value={q}
            onChange={(e) => {
              const next = e.target.value
              void navigate({
                to: "/staff/alerts",
                search: {
                  view,
                  filter,
                  q: next || undefined,
                },
                replace: true,
              })
            }}
            placeholder="Tìm theo kệ hoặc SKU..."
            aria-label="Tìm theo kệ hoặc SKU"
            className="h-8 w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-1 text-[13.2px] text-[#BFC1C6] outline-none placeholder:text-[#7F838E] focus:border-primary"
          />
        </div>
      ) : null}

      <div className="flex gap-4 border-b border-border" role="tablist" aria-label="Trạng thái">
        <button
          type="button"
          role="tab"
          aria-selected={view === "pending"}
          onClick={() => {
            void navigate({
              to: "/staff/alerts",
              search: { view: "pending", filter, q: q || undefined },
            })
          }}
          className={cn(
            "-mb-px cursor-pointer border-b-2 bg-transparent py-2 text-[13.2px] font-medium whitespace-nowrap transition-colors",
            view === "pending"
              ? "border-primary text-white"
              : "border-transparent text-[#94989B] hover:text-foreground",
          )}
        >
          Cần xử lý ({pendingCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "done"}
          onClick={() => {
            void navigate({
              to: "/staff/alerts",
              search: { view: "done", filter, q: q || undefined },
            })
          }}
          className={cn(
            "-mb-px cursor-pointer border-b-2 bg-transparent py-2 text-[13.2px] font-medium whitespace-nowrap transition-colors",
            view === "done"
              ? "border-primary text-white"
              : "border-transparent text-[#94989B] hover:text-foreground",
          )}
        >
          Đã xong
        </button>
      </div>

      <div
        className="flex gap-1.5 overflow-x-auto pb-0.5"
        role="group"
        aria-label="Bộ lọc cảnh báo"
      >
        {FILTER_CHIPS.map((chip) => {
          const active = filter === chip.key
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              onClick={() => {
                void navigate({
                  to: "/staff/alerts",
                  search: { view, filter: chip.key, q: q || undefined },
                })
              }}
              className={cn(
                "cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors",
                active
                  ? "border-primary bg-primary/16 text-white"
                  : "border-border bg-card text-foreground hover:border-[#94989B]",
              )}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 text-center text-[12px] text-[#94989B] shadow-sm">
            Không có cảnh báo phù hợp
          </div>
        ) : (
          filtered.map((a) => {
            const meta = STAFF_STATUS_META[a.status]
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  void navigate({
                    to: "/staff/alerts",
                    search: { view, filter, q: q || undefined, alert: a.id },
                  })
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-[4px] border border-border bg-card px-3.5 py-3 text-left shadow-sm transition-colors hover:border-[#94989B]"
              >
                <AlertThumb color={meta.color} isEmpty={a.status === "empty"} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-medium text-white">
                    {a.shelf} · {a.pos} · {a.sku}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                        meta.badgeClass,
                      )}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[12px] text-[#94989B]">{a.time}</span>
                    {a.pendingApproval ? (
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                          STAFF_STATUS_META.low.badgeClass,
                        )}
                      >
                        Chờ duyệt
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </section>
  )
}
