# SePay Design System (`DESIGN.md`)

> Extracted from:
>
> - **Marketing Site:** `https://sepay.vn/` (live DOM & computed styles)
> - **Dashboard App (`my.sepay.vn`):** Saved HTML/CSS from `Tổng quan`, `Giao dịch`, `Webhooks`, `Tạo QR`, and `Giới thiệu` (`sepay-ui.css`, `dark.css`, `transactions-v3.css`, `webhooks-v2.css`)

SePay uses a **two-tier Bootstrap 5 design system**:

1. **Marketing (`sepay.vn`):** Light, airy, high-trust fintech aesthetic (`Inter`, `#3E6AC8` brand blue, `#F7FAFF` tinted blocks, `8px` flat cards).
2. **Dashboard (`my.sepay.vn`):** Dense, high-contrast operational console built on **AppStack (Bootstrap 5.1.3)** + **`sepay-ui.css`** (`Poppins`, Dark Mode `#202634` canvas / `#293042` surfaces, `#3F80EA` primary, compact `13.2px` data typography, bank brand dual-color tokens, and soft translucent status pills).

---

## Part 1: Shared SePay UI System (`sepay-ui.css`)

### 1.1 Semantic & Alert Tokens

```css
:root {
  /* Semantic Aliases */
  --sp-color-primary: var(--bs-primary);
  --sp-color-success: var(--bs-success);
  --sp-color-danger: var(--bs-danger);
  --sp-color-warning: var(--bs-warning);
  --sp-color-info: var(--bs-info);
  --sp-color-muted: var(--bs-secondary);

  /* Amount Display */
  --sp-amount-in-color: var(--bs-success);
  --sp-amount-out-color: var(--bs-danger);

  /* Logo Sizing */
  --sp-logo-sm: 20px;
  --sp-logo-md: 32px;
  --sp-logo-lg: 48px;

  /* Motion */
  --sp-transition-fast: 150ms ease;
  --sp-transition-normal: 300ms ease;

  /* Soft Badge Text Colors (Light Mode) */
  --sp-badge-primary-color: var(--bs-primary);
  --sp-badge-success-color: #146c43;
  --sp-badge-warning-color: #997404;
  --sp-badge-danger-color: #b02a37;
  --sp-badge-info-color: #087990;
  --sp-badge-pending-color: #664d03;
  --sp-badge-pending-bg: #fff3cd;

  /* Alert Component Tokens */
  --sp-alert-info-border: #bae6fd;
  --sp-alert-info-bg: #f0f9ff;
  --sp-alert-info-color: #0c4a6e;
  --sp-alert-warning-border: #fde68a;
  --sp-alert-warning-bg: #fffbeb;
  --sp-alert-warning-color: #78350f;
  --sp-alert-success-border: #bbf7d0;
  --sp-alert-success-bg: #f0fdf4;
  --sp-alert-success-color: #14532d;
  --sp-alert-danger-border: #fecaca;
  --sp-alert-danger-bg: #fef2f2;
  --sp-alert-danger-color: #7f1d1d;
}
```

### 1.2 Bank Brand Dual-Color Tokens

Used for bank selector cards, account badges, and QR headers:

| Bank         | Primary (`--sp-bank-*-c1`) | Secondary (`--sp-bank-*-c2`) |
| :----------- | :------------------------- | :--------------------------- |
| Default      | `#3E6AC8`                  | `#4A7BF7`                    |
| Vietcombank  | `#02633F`                  | `#8DC740`                    |
| BIDV         | `#116664`                  | `#FFC632`                    |
| VietinBank   | `#015893`                  | `#D71048`                    |
| Techcombank  | `#EC2027`                  | `#EC2027`                    |
| MBBank       | `#1E26CF`                  | `#F43B64`                    |
| ACB          | `#1F419B`                  | `#00AEEF`                    |
| VPBank       | `#159A49`                  | `#DF2B2F`                    |
| TPBank       | `#5F2885`                  | `#F2991B`                    |
| Sacombank    | `#004C98`                  | `#004C98`                    |
| OCB          | `#E49F14`                  | `#008C4F`                    |
| MSB          | `#EB2F34`                  | `#F17430`                    |
| KienlongBank | `#F2622C`                  | `#329AD4`                    |
| ShinhanBank  | `#0F4C9C`                  | `#0084C7`                    |

---

## Part 2: Dashboard App (`my.sepay.vn`)

### 2.1 Library Stack

- **Core:** AppStack Bootstrap 5.1.3 (`dark.css` + Bootstrap 5.2 polyfill vars in `sepay-ui.css`)
- **Icons:** `bootstrap-icons`, `Font Awesome 6`
- **UI Plugins:** `simplebar` (custom sidebar scrollbar), `tom-select` (`tom-select.bootstrap5.css`), `daterangepicker`, `DataTables` (Bootstrap 5 + Responsive + RowReorder), `notyf` (toasts), `driver.js` (`driver.css` + `sepay-tour-guide.css` onboarding tours), `global-search.css`, `sp-bank-select.css`.

### 2.2 Color Palette (Dark Theme — `dark.css`)

| Role                     | Token                           | Hex / Value            | Usage                                                                        |
| :----------------------- | :------------------------------ | :--------------------- | :--------------------------------------------------------------------------- |
| Page Canvas              | `--bs-body-bg`                  | `#202634`              | Main viewport background                                                     |
| Surface / Card / Sidebar | `--bs-white`                    | `#293042`              | Cards, sidebar, inputs, dropdowns                                            |
| Elevated Neutral         | `--bs-light`                    | `#343A4B`              | Subtle elevated containers                                                   |
| Primary                  | `--bs-primary`, `--bs-blue`     | `#3F80EA`              | Links, active states, borders, icons — nền nút dùng `--primary-fill` (2.2.1) |
| Primary Hover            | `--bs-link-hover-color`         | `#3266BB`              | Hover state                                                                  |
| Success                  | `--bs-success`, `--bs-green`    | `#4BBF73`              | Incoming money, active webhooks                                              |
| Info                     | `--bs-info`, `--bs-cyan`        | `#1F9BCF`              | Informational badges/buttons                                                 |
| Warning                  | `--bs-warning`, `--bs-yellow`   | `#CC8B37`              | Pending/warning states                                                       |
| Danger                   | `--bs-danger`, `--bs-red`       | `#D9534F`              | Errors, outgoing money, alerts                                               |
| Body Text                | `--bs-body-color`               | `#A9ACB3`              | Default text & table cells                                                   |
| Heading / High Contrast  | `--bs-gray-900` / `#FFFFFF`     | `#EAEAEC` / `#FFFFFF`  | `h1`, card titles, active nav                                                |
| Muted / Secondary        | `--bs-secondary`                | `#7F838E`              | Non-text only (SVG stroke, legend dot) — xem 2.2.1                           |
| Border                   | `--bs-border-color`             | `#545968`              | Table row dividers, tab underlines                                           |
| Translucent Border       | `--bs-border-color-translucent` | `hsla(0,0%,100%,.175)` | Subtle card/modal dividers                                                   |

> **Lưu ý:** các dòng Muted, Primary, Danger, Info có override để đạt WCAG AA — xem **2.2.1** trước khi dùng.

### 2.2.1 RetailEye contrast overrides (hiện hành)

Bảng 2.2 ghi giá trị **trích từ `my.sepay.vn`**. Mock UI trong `mock-ui/` dùng các override dưới đây để chữ nhỏ (10.56–13.2px) đạt WCAG AA 4.5:1; khi làm UI trong repo này, các giá trị này **thay thế** bảng 2.2.

| Token                                 | Giá trị hiện hành          | Thay cho                                            | Tương phản đo được                                        |
| ------------------------------------- | -------------------------- | --------------------------------------------------- | --------------------------------------------------------- |
| `--text-muted`                        | `#94989B`                  | `#7F838E` (3.47:1)                                  | 4.53:1 trên `#293042`                                     |
| `--primary-fill`                      | `#3266BB`, hover `#2C5EA8` | `#3F80EA` (chữ trắng trên nền: 3.83:1)              | 5.59:1                                                    |
| `.badge-danger` / `.badge-info` (chữ) | `#D97E7A` / `#699BCF`      | `#D9534F` / `#1F9BCF` (3.09 / 3.73:1 trên nền tint) | 4.20 / 4.03:1 trên nền tint 8% — **chưa đạt 4.5**, còn mở |
| `.badge-danger-solid` (nền)           | `#B8443F`, chữ `#FFFFFF`   | `#D9534F` (trắng trên nền: 3.96:1)                  | 5.33:1                                                    |

Ghi chú:

- `--primary` (`#3F80EA`) **vẫn giữ** cho link, viền, icon, thanh tiến trình; chỉ nền nút có chữ trắng chuyển sang `--primary-fill`.
- `#7F838E` chỉ còn ở **non-text**: nét SVG `--status-not-checked` và chấm legend; `.form-control` border dùng `var(--text-muted)` = `#94989B`.
- Badge chữ chưa đạt AA: nếu cần, đổi sang `#E69490` / `#88B5E3` (4.56 / 4.77:1 trên card elevated `#343A4B`) hoặc bỏ nền tint 8% thành nền đặc.
- Mọi nút dùng `white-space: nowrap` để nhãn không bẻ dòng trong cột bảng hẹp.

### 2.3 Typography

- **Font Family:** `'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`
- **Monospace:** `SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace`
- **Scale:**
  - `body`: `13.2px` (`0.825rem`), weight `400`, line-height `1.625` (`21.45px`)
  - `h1` / Page Title: `26.4px`, weight `500`, `#FFFFFF` — **mock RetailEye dùng `20px`** cho tiêu đề trang (mật độ bảng dày); `26.4px` giữ làm giá trị gốc của `my.sepay.vn`
  - Table `th`: `13.2px`, weight `700`, `#A9ACB3`, padding `12px`
  - Table `td`: `13.2px`, weight `400`, `#A9ACB3`, padding `12px`, bottom border `1px solid #545968`
  - Micro Badges: `10.56px`–`11px`, weight `500`

### 2.4 Layout Shell & Chrome

- **Sidebar (`#sidebar` / `.sidebar`):**
  - Width: `260px`, Background: `#293042`, Scrollbar: `simplebar`
  - Nav item padding: `10px 26px`, font-size `13.2px`
  - Inactive text: `#94989B` (`--text-muted`; bản gốc `rgba(233, 236, 239, 0.5)` = 4.00:1, dưới AA); Active text: `#E9ECEF`
  - Inline pill badges on nav items (e.g., `Mới` in `badge bg-danger` / `bg-primary rounded-pill`)
- **Topbar (`.navbar`):**
  - Height: `65.45px`, shadow: `0 0 32px 0 rgba(41, 48, 66, 0.1)`
  - Includes global search (`global-search.css`), notification filter bell, account/compliance banner.
- **Cards (`.card`):**
  - Background: `#293042`, border-radius: `4px` (`0.2rem`), shadow: `0 0 14px 0 rgba(41, 48, 66, 0.05)`
  - `.card-header`: padding `16px 20px`, background `#293042`
- **Inputs & Buttons:**
  - `.form-control`: height `31.45px`, bg `#293042`, text `#BFC1C6`, border `1px solid var(--text-muted)` (`#94989B`), radius `3.2px`, padding `4px 11.2px`
  - `.btn-primary`: bg `#3266BB` (`--primary-fill`, hover `#2C5EA8`), text `#FFFFFF`, radius `3.2px`, padding `4px 11.2px`, font-size `13.2px`
  - `.btn-sm`: compact toolbar actions (`btn-outline-primary`, `btn-outline-secondary`, `rounded`)

### 2.5 Page-Specific Component Patterns

#### A. `Giao dịch` (`transactions-v3.css`)

- **Columns:** `ID`, `Thời gian` (nowrap `min-width: 140px`), `Tài khoản`, `Số tiền`, `Lũy kế`, `Nội dung`, `Mã thanh toán`, `Mã tham chiếu`, `Tự động`
- **Toolbar:** Date range picker (`min-width: 180px`), `btn-sm btn-outline-secondary` / `btn-outline-primary`, mobile filter toggle (`.sp-txn-filter-toggle`).
- **Soft Status Pills (`.sp-txn-badge`):**
  - Pill shape (`rounded-pill`), `padding: 0.125rem 0.5rem`, `font-size: 0.6875rem` (`11px`), `gap: 3px`, `1px solid` tinted border:
  - `.sp-txn-badge-success`: `bg: rgba(var(--bs-success-rgb), 0.08)`, `border: rgba(..., 0.15)`, `color: var(--bs-success)`
  - `.sp-txn-badge-warning`: `bg: rgba(var(--bs-warning-rgb), 0.10)`, `border: rgba(..., 0.20)`, `color: var(--bs-warning)`
  - `.sp-txn-badge-danger`: `bg: rgba(var(--bs-danger-rgb), 0.08)`, `border: rgba(..., 0.15)`, `color: var(--bs-danger)`
  - `.sp-txn-badge-info`: `bg: rgba(var(--bs-info-rgb), 0.08)`, `border: rgba(..., 0.15)`, `color: var(--bs-info)`
  - `.sp-txn-badge-muted`: `bg: rgba(var(--bs-secondary-rgb), 0.08)`, `border: rgba(..., 0.12)`, `color: var(--bs-secondary)`

#### B. `Webhooks` (`webhooks-v2.css`)

- **Horizontal Scroll Tabs (`.sp-wh-tabs`):** `border-bottom: 1px solid var(--bs-border-color)`, hidden scrollbar.
- **Webhook Row Meta:**
  - Domain label (`.sp-wh-domain`, `12px`, `max-width: 180px`) + hover-reveal copy URL icon (`.sp-wh-copy-url`, `opacity: 0 -> 0.7`)
  - Auth type chip (`.sp-wh-auth-badge`, `11px`, `padding: 2px 8px`, `radius: 4px`, `bg: var(--bs-tertiary-bg)`)
  - Stacked bank mini-logos (`.sp-wh-bank-logo`, `16x16px`, `radius: 2px`)
- **Monitoring Table Columns:** `Webhook`, `Tỷ lệ thành công`, `Lỗi liên tiếp`, `Hoạt động 24 giờ qua`, `Gửi thành công lần cuối` + delivery log drawers (`Chi tiết`, `time`, `txn`, `url`, `status`).
- **Error Banner (`.sp-wh-error-banner`):** `padding: 10px 16px`, `radius: 0.5rem`, `bg: #fff3cd`, `border: 1px solid rgba(255, 193, 7, 0.3)`, `color: #856404`.
- **Toggle Buttons (`.sp-toggle-btn` / `.active`)** & skeleton loaders (`.sp-skel-badge`).

#### C. `Tổng quan` & `Tạo QR`

- **Tổng quan:** KPI `<h1>` balance figure (`156,800 đ`), sub-account inflow breakdown table (`Tài khoản phụ`, `Tiền vào`, `%`), quick-action primary/warning/link buttons.
- **Tạo QR:** Custom bank selector (`sp-cb-select-option-icon-badge`), clean split form + QR preview card with `btn-sm btn-light rounded-pill` quick-amount chips.

#### D. Select Boxes & Filter Controls (`sepay-ui.css`, `tom-select.bootstrap5.css`, `sp-bank-select.css`)

- **TomSelect (`.ts-wrapper`, `.ts-control`, `.ts-dropdown`):** Bootstrap 5 styled single/multi-tag select; focus ring `0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.25)`, option padding `0.375rem 0.5rem`, `border-radius: 0.25rem`.
- **Rich Custom Select (`.sp-cb-select`):** Trigger with icon/logo badge (`.sp-cb-select-value`), hover border `--bs-gray-400`, open/focus ring `0 0 0 .2rem rgba(var(--bs-primary-rgb), .25)`.
- **Searchable Bank Selector (`.sp-bank-select`):** Bordered `8px` container with `.sp-bank-select-search-wrap` header (`var(--bs-tertiary-bg)`), scrollable list, and interactive row highlight (`rgba(63, 128, 234, 0.04)`).
- **Filter Pills (`.sp-filter-pill`) & Popover (`.sp-filter-popover`):** Rounded pill toggles (`border-color: var(--bs-border-color)` -> active `--bs-primary` fill `#fff` text) and elevated dark popover (`box-shadow: 0 4px 16px rgba(0, 0, 0, .6)`).

---

## Part 3: Marketing Site (`https://sepay.vn/`)

### 3.1 Color Palette (Light Theme — `theme.min.css`)

| Role            | Token                         | Hex / Value               | Usage                                             |
| :-------------- | :---------------------------- | :------------------------ | :------------------------------------------------ |
| Primary         | `--bs-primary`, `--bs-blue`   | `#3E6AC8`                 | Primary CTAs, brand accents                       |
| Primary Hover   | `--bs-link-hover-color`       | `#4A7BF7`                 | Hover state                                       |
| Soft Primary BG | —                             | `rgba(55, 125, 255, 0.1)` | `btn-soft-primary` (`Tài liệu API`)               |
| Dark Navy       | `--bs-dark`                   | `#21325B`                 | Deep navy accents                                 |
| Success / Teal  | `--bs-success`, `--bs-teal`   | `#00C9A7`                 | Positive highlights                               |
| Danger          | `--bs-danger`, `--bs-red`     | `#ED4C78`                 | Alert badges                                      |
| White Surface   | `--bs-body-bg`                | `#FFFFFF`                 | Page & card backgrounds                           |
| Tinted Surface  | `--bs-light`, `--bs-gray-100` | `#F7FAFF`                 | Feature callout containers (`bg-light rounded-2`) |
| Heading Text    | `--bs-gray-900`               | `#1E2022`                 | `h1`, `h2`, card titles                           |
| Body Text       | `--bs-body-color`             | `#677788`                 | Paragraphs & descriptions                         |
| Border          | `--bs-border-color`           | `rgba(33, 50, 91, 0.1)`   | `1px solid` dividers                              |

### 3.2 Typography & Spacing (`sepay.vn`)

- **Font Family:** `'Inter', sans-serif` (weights `400`, `600`)
- **`body`:** `16px`, line-height `24px` (`1.5`), `#677788`
- **`h1` / `h2`:** `27.2px`–`28px`, weight `600`, line-height `1.2`, `#1E2022`
- **Navbar:** `height: 72px`, `position: absolute` over hero, mega-menu + `btn-soft-primary btn-sm` + `btn-primary btn-sm`
- **Buttons:** `radius: 5px`, padding `9.8px 16px` (`8px 16px` for `btn-sm`)
- **Cards:** `card shadow-none`, `bg: #FFFFFF`, `radius: 8px`, `card-body` padding `32px`
- **Section Spacing:** `48px` (compact), `80px` (standard), `120px` (hero/showcase)
