import { Bell, MagnifyingGlass } from "@phosphor-icons/react"
import type * as React from "react"
import { Input } from "@/components/ui/input"

export interface TopbarSearchProps {
  value: string
  onChange: (value: string) => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void
  placeholder: string
  ariaLabel?: string
}

export interface TopbarBellProps {
  title: string
  badgeCount?: number
  onClick: () => void
}

export interface TopbarProps {
  title: string
  leadingControl?: React.ReactNode
  search: TopbarSearchProps
  bell: TopbarBellProps
  userTitle: string
  userInitial?: string
}

export function Topbar({
  title,
  leadingControl,
  search,
  bell,
  userTitle,
  userInitial = "A",
}: TopbarProps) {
  const showBellBadge = typeof bell.badgeCount === "number" && bell.badgeCount > 0

  return (
    <header className="z-10 flex h-[65.45px] min-h-[65.45px] items-center justify-between border-b border-border-subtle bg-card px-6 shadow-[0_0_32px_0_rgba(41,48,66,0.1)]">
      <div>
        <h1 className="m-0 text-[20px] leading-[1.2] font-medium text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-[14px]">
        {leadingControl}
        <div className="relative w-[240px]">
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-[10px] -translate-y-1/2 text-[#94989B]"
          />
          <Input
            type="text"
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
            onKeyDown={search.onKeyDown}
            placeholder={search.placeholder}
            aria-label={search.ariaLabel ?? "Tìm kiếm toàn cục"}
            className="w-full pl-[32px] placeholder:text-[#94989B]"
          />
        </div>

        <button
          type="button"
          title={bell.title}
          aria-label="Thông báo"
          onClick={bell.onClick}
          className="relative flex size-8 cursor-pointer items-center justify-center rounded-[4px] border border-border-subtle bg-transparent text-foreground transition-colors hover:bg-secondary hover:text-white"
        >
          <Bell aria-hidden="true" />
          {showBellBadge ? (
            <span className="absolute -top-[5px] -right-[5px] flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-medium text-white">
              {bell.badgeCount}
            </span>
          ) : (
            <span
              hidden
              className="absolute -top-[5px] -right-[5px] hidden h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-medium text-white"
            >
              0
            </span>
          )}
        </button>

        <div
          title={userTitle}
          className="flex size-8 cursor-default items-center justify-center rounded-full bg-primary-fill text-[13.2px] font-medium text-white"
        >
          {userInitial}
        </div>
      </div>
    </header>
  )
}
