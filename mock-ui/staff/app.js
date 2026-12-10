// Mock UI RetailEye — staff — dữ liệu, state, helper, router.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

const STORE_INFO = {
  store: "Circle K Q1",
  staff: "Nguyễn Văn A",
  planogram: "v3 (12/03)",
}

const STATUS_META = {
  stocked: { label: "Đủ", color: "#4BBF73", badgeClass: "badge-success" },
  low_stock: { label: "Sắp hết", color: "#CC8B37", badgeClass: "badge-warning" },
  empty: { label: "Trống", color: "#D9534F", badgeClass: "badge-danger" },
  wrong_product: { label: "Sai SKU", color: "#1F9BCF", badgeClass: "badge-info" },
  not_checked: { label: "Chưa đọc", color: "#7F838E", badgeClass: "badge-muted" },
}

const SHELVES = [
  { id: "Kệ 1", label: "Kệ 1 (mát)", floor: "Tầng 1", counter: "Kệ 1/3 trong ca" },
  { id: "Kệ 2", label: "Kệ 2 (khô)", floor: "Tầng 1", counter: "Kệ 2/3 trong ca" },
  { id: "Kệ 3", label: "Kệ 3 (mát)", floor: "Tầng 2", counter: "Kệ 2/3 trong ca" },
  { id: "Kệ 4", label: "Kệ 4 (khô)", floor: "Tầng 1", counter: "Kệ 1/1 trong ca" },
]

// Exact 3x4 grid for S3 (left->right, top->bottom)
const S3_CELLS = [
  {
    pos: "H1·C1",
    row: 0,
    col: 0,
    sku: "Sting 330ml",
    facing: "4/4",
    status: "stocked",
    conf: 96,
    skuColor: "#D9534F",
  },
  {
    pos: "H1·C2",
    row: 0,
    col: 1,
    sku: "Sting 330ml",
    facing: "4/4",
    status: "stocked",
    conf: 94,
    skuColor: "#D9534F",
  },
  {
    pos: "H1·C3",
    row: 0,
    col: 2,
    sku: "Revive",
    facing: "1/4",
    status: "low_stock",
    conf: 81,
    skuColor: "#1F9BCF",
  },
  {
    pos: "H1·C4",
    row: 0,
    col: 3,
    sku: "Revive",
    facing: "4/4",
    status: "stocked",
    conf: 92,
    skuColor: "#1F9BCF",
  },

  {
    pos: "H2·C1",
    row: 1,
    col: 0,
    sku: "Aquafina 500ml",
    facing: "4/4",
    status: "stocked",
    conf: 95,
    skuColor: "#3F80EA",
  },
  {
    pos: "H2·C2",
    row: 1,
    col: 1,
    sku: "Sting 330ml",
    facing: "0/4",
    status: "empty",
    conf: 72,
    skuColor: "#D9534F",
  },
  {
    pos: "H2·C3",
    row: 1,
    col: 2,
    sku: "Aquafina 500ml",
    facing: "4/4",
    status: "stocked",
    conf: 91,
    skuColor: "#3F80EA",
  },
  {
    pos: "H2·C4",
    row: 1,
    col: 3,
    sku: "Number 1",
    facing: "6/6",
    status: "stocked",
    conf: 90,
    skuColor: "#CC8B37",
  },

  {
    pos: "H3·C1",
    row: 2,
    col: 0,
    sku: "Number 1",
    facing: "3/6",
    status: "wrong_product",
    conf: 68,
    skuColor: "#CC8B37",
  },
  {
    pos: "H3·C2",
    row: 2,
    col: 1,
    sku: "Number 1",
    facing: "0/6",
    status: "empty",
    conf: 76,
    skuColor: "#CC8B37",
  },
  {
    pos: "H3·C3",
    row: 2,
    col: 2,
    sku: "Revive",
    facing: "—",
    status: "not_checked",
    conf: 41,
    skuColor: "#1F9BCF",
  },
  {
    pos: "H3·C4",
    row: 2,
    col: 3,
    sku: "Aquafina 500ml",
    facing: "—",
    status: "not_checked",
    conf: 38,
    skuColor: "#3F80EA",
  },
]

// Mỗi kệ có planogram riêng: cùng lưới 3x4, chỉ khai báo ô lệch so với lưới gốc (Kệ 3).
const PLANOGRAM_VARIANTS = {
  // Kệ 1: sạch, chỉ còn 1 ô sai SKU (H1·C1 = Aquafina, khớp alert a4 đã châm)
  "Kệ 1": {
    "H1·C1": { status: "stocked", sku: "Aquafina 500ml", skuColor: "#3F80EA" },
    "H2·C2": "stocked",
    "H3·C2": "stocked",
    "H3·C3": "stocked",
    "H3·C4": "stocked",
  },
  // Kệ 2: không còn ô lỗi, chỉ 1 ô sắp hết (Revive)
  "Kệ 2": {
    "H1·C2": { status: "low_stock", sku: "Revive", skuColor: "#1F9BCF" },
    "H2·C2": "stocked",
    "H3·C1": "stocked",
    "H3·C2": "stocked",
    "H3·C3": "stocked",
    "H3·C4": "stocked",
  },
  // Kệ 4: đã châm xong, không còn ô lỗi nhưng AI còn 2 ô chưa đọc
  "Kệ 4": { "H2·C2": "stocked", "H3·C1": "stocked", "H3·C2": "stocked" },
}

function cellsFor(shelfId) {
  if (!state.cellsByShelf[shelfId]) {
    const variant = PLANOGRAM_VARIANTS[shelfId] || {}
    state.cellsByShelf[shelfId] = S3_CELLS.map(function (base) {
      const cell = Object.assign({}, base)
      const raw = variant[cell.pos]
      if (!raw) return cell
      const next = typeof raw === "string" ? raw : raw.status
      if (typeof raw !== "string") Object.assign(cell, raw)
      cell.status = next
      const full = cell.facing.split("/")[1] || "4"
      if (next === "not_checked") {
        cell.facing = "—"
        cell.conf = 40
      } else if (next === "empty") {
        cell.facing = "0/" + full
        cell.conf = 70
      } else if (next === "low_stock") {
        cell.facing = "1/" + full
        cell.conf = 80
      } else if (cell.facing.indexOf("/") === -1) {
        cell.facing = full + "/" + full
        cell.conf = 92
      }
      return cell
    })
  }
  return state.cellsByShelf[shelfId]
}

// Mô phỏng AI đọc kệ: lần chụp đầu giữ nguyên ô "chưa đọc", chụp lại mới đọc được hết.
function markShelfCaptured(shelfId) {
  const reshoot = Boolean(state.capturedShelves[shelfId])
  state.capturedShelves[shelfId] = true
  if (!reshoot) return
  cellsFor(shelfId).forEach(function (cell) {
    if (cell.status !== "not_checked") return
    const full = cell.facing.indexOf("/") === -1 ? "4" : cell.facing.split("/")[1]
    cell.status = "stocked"
    cell.facing = full + "/" + full
    cell.conf = 88
  })
}

const S1_DATA = {
  today: [
    {
      id: "shift-1",
      title: "Ca định kỳ · 08:00–10:00",
      shelves: "Kệ 1, 2, 3",
      progress: "0/3 kệ chụp",
      pillText: "Chưa chụp",
      pillClass: "badge-muted",
      urgent: false,
      action: "s2",
    },
    {
      id: "shift-2",
      titlePrefix: "Đột xuất · ",
      countdown: "còn 2g15p",
      shelves: "Kệ 4",
      progress: "0/1 kệ chụp",
      pillText: "Chưa chụp",
      pillClass: "badge-muted",
      urgent: true,
      action: "s2",
    },
    {
      id: "shift-3",
      title: "Ca định kỳ · 14:00–16:00",
      shelves: "Kệ 1, 2",
      progress: "2/2 kệ chụp",
      pillText: "Đã xong",
      pillClass: "badge-success",
      urgent: false,
      action: "done",
    },
  ],
  week: [
    {
      id: "week-1",
      title: "Thứ 3 · Ca sáng 08:00–10:00",
      shelves: "Kệ 1, 2, 3",
      progress: "3/3 kệ chụp",
      pillText: "Đã xong",
      pillClass: "badge-success",
      urgent: false,
      action: "done",
    },
    {
      id: "week-2",
      title: "Thứ 4 · Kiểm tra Planogram v3",
      shelves: "Kệ 3",
      progress: "1/1 kệ chụp",
      pillText: "Đã xong",
      pillClass: "badge-success",
      urgent: false,
      action: "done",
    },
  ],
}

const S4_ALERTS = [
  {
    id: "a1",
    tab: "pending",
    shelf: "Kệ 3",
    pos: "H2·C2",
    row: 1,
    col: 1,
    sku: "Sting 330ml",
    facing: "0/4",
    status: "empty",
    time: "09:12",
    duration: "Mất hàng từ 09:12 · 2 giờ",
    pendingApproval: true,
    skuColor: "#D9534F",
    history: [
      { time: "09:12", label: "Trống", badgeClass: "badge-danger" },
      { time: "08:40", label: "Đủ", badgeClass: "badge-success" },
    ],
  },
  {
    id: "a2",
    tab: "pending",
    shelf: "Kệ 1",
    pos: "H3·C1",
    row: 2,
    col: 0,
    sku: "Number 1",
    facing: "3/6",
    status: "wrong_product",
    time: "08:55",
    duration: "Phát hiện sai SKU từ 08:55",
    pendingApproval: false,
    skuColor: "#CC8B37",
    history: [
      { time: "08:55", label: "Sai SKU", badgeClass: "badge-info" },
      { time: "07:30", label: "Đủ", badgeClass: "badge-success" },
    ],
  },
  {
    id: "a3",
    tab: "pending",
    shelf: "Kệ 2",
    pos: "H1·C2",
    row: 0,
    col: 1,
    sku: "Revive",
    facing: "1/4",
    status: "low_stock",
    time: "08:40",
    duration: "Sắp hết từ 08:40",
    pendingApproval: false,
    skuColor: "#1F9BCF",
    history: [
      { time: "08:40", label: "Sắp hết", badgeClass: "badge-warning" },
      { time: "07:00", label: "Đủ", badgeClass: "badge-success" },
    ],
  },
  {
    id: "a4",
    tab: "done",
    shelf: "Kệ 1",
    pos: "H1·C1",
    row: 0,
    col: 0,
    sku: "Aquafina 500ml",
    facing: "4/4",
    status: "stocked",
    time: "07:50",
    duration: "Đã châm xong lúc 07:50",
    pendingApproval: false,
    skuColor: "#3F80EA",
    history: [
      { time: "07:50", label: "Đủ", badgeClass: "badge-success" },
      { time: "07:15", label: "Trống", badgeClass: "badge-danger" },
    ],
  },
]

const state = {
  route: "s1",
  s1Seg: "today",
  s2Mode: "A", // 'A' or 'B'
  s2Torch: false,
  s2Free: false,
  s2Shelf: SHELVES[2], // Kệ 3 (mát)
  cellsByShelf: {},
  capturedShelves: {},
  s4Tab: "pending",
  s4Filter: "all",
  s4SearchOpen: false,
  s4SearchQuery: "",
  s4SelectedAlert: null,
  s5Task: null,
  s5Queue: [],
  s5Index: 0,
  s5BackTo: "s4",
  s5DemoMode: "pass",
  backroomQty: 12,
}

const defaultS5Cell =
  cellsFor(SHELVES[2].id).find(function (c) {
    return c.status === "empty" || c.status === "wrong_product"
  }) || cellsFor(SHELVES[2].id)[0]

state.s5Task = {
  shelf: SHELVES[2].id,
  pos: defaultS5Cell.pos,
  sku: defaultS5Cell.sku,
  facing: "Số lượng " + defaultS5Cell.facing + " · cần châm",
}

// DOM refs
const appMain = document.getElementById("appMain")
const appBarTitle = document.getElementById("appBarTitle")
const appBarBack = document.getElementById("appBarBack")
const s3AppBarBadge = document.getElementById("s3AppBarBadge")
const s4SearchBtn = document.getElementById("s4SearchBtn")
const s1Fab = document.getElementById("s1Fab")
const sheetBackdrop = document.getElementById("sheetBackdrop")
const sheetBody = document.getElementById("sheetBody")
const loadingOverlay = document.getElementById("loadingOverlay")
const loadingText = document.getElementById("loadingText")
const toastEl = document.getElementById("toast")

let toastTimer = null

function showToast(msg) {
  toastEl.textContent = msg
  toastEl.classList.add("open")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(function () {
    toastEl.classList.remove("open")
  }, 2400)
}

function showLoading(text, durationMs, cb) {
  loadingText.textContent = text || "Đang phân tích…"
  loadingOverlay.classList.add("open")
  setTimeout(function () {
    loadingOverlay.classList.remove("open")
    if (typeof cb === "function") cb()
  }, durationMs)
}

let sheetLastFocused = null
function openSheet(html) {
  sheetBody.innerHTML = html
  sheetLastFocused = document.activeElement
  sheetBackdrop.classList.add("open")
  const first = sheetBody.querySelector("button, input, select, textarea")
  if (first) first.focus()
}

function closeSheet() {
  sheetBackdrop.classList.remove("open")
  if (sheetLastFocused && sheetLastFocused.focus) sheetLastFocused.focus()
  sheetLastFocused = null
}

sheetBackdrop.addEventListener("click", function (e) {
  if (e.target === sheetBackdrop) closeSheet()
})

const desktopGuard = document.getElementById("desktopGuard")
const desktopGuardContinue = document.getElementById("desktopGuardContinue")
if (desktopGuard && desktopGuardContinue) {
  desktopGuardContinue.addEventListener("click", function () {
    desktopGuard.classList.add("dismissed")
  })
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return "rgba(" + r + "," + g + "," + b + "," + alpha + ")"
}

// Inline SVG: Fake QR Code
function renderQrSvg() {
  const mount = document.getElementById("qrSvgMount")
  const blocks = [
    // Finder TL
    [10, 10, 42, 42],
    [16, 16, 30, 30, "#0E1118"],
    [22, 22, 18, 18],
    // Finder TR
    [108, 10, 42, 42],
    [114, 16, 30, 30, "#0E1118"],
    [120, 22, 18, 18],
    // Finder BL
    [10, 108, 42, 42],
    [16, 114, 30, 30, "#0E1118"],
    [22, 120, 18, 18],
    // Data modules
    [62, 14, 10, 10],
    [80, 14, 16, 10],
    [64, 32, 14, 12],
    [86, 34, 10, 14],
    [14, 64, 12, 12],
    [34, 62, 16, 10],
    [62, 62, 14, 14],
    [84, 64, 12, 10],
    [108, 64, 14, 14],
    [130, 62, 18, 12],
    [20, 84, 14, 12],
    [44, 82, 10, 16],
    [66, 86, 16, 10],
    [92, 84, 12, 14],
    [114, 86, 14, 12],
    [136, 88, 12, 10],
    [64, 112, 12, 14],
    [84, 110, 16, 12],
    [110, 110, 14, 14],
    [132, 112, 16, 12],
    [66, 134, 18, 12],
    [92, 134, 12, 14],
    [114, 134, 16, 12],
    [136, 136, 12, 12],
  ]
  const rects = blocks
    .map(function (b) {
      const fill = b[4] || "#EAEAEC"
      return (
        '<rect x="' +
        b[0] +
        '" y="' +
        b[1] +
        '" width="' +
        b[2] +
        '" height="' +
        b[3] +
        '" rx="2" fill="' +
        fill +
        '"/>'
      )
    })
    .join("")
  mount.innerHTML =
    '<svg viewBox="0 0 160 160" width="144" height="144" aria-label="Mã QR kệ hàng">' +
    rects +
    "</svg>"
}

// Inline SVG: 3x4 Shelf
function buildShelfSvg(options) {
  const cells = options.cells || cellsFor(state.s2Shelf.id)
  const interactive = Boolean(options.interactive)
  const showStatusOverlay = Boolean(options.showStatusOverlay)
  const highlightPos = options.highlightPos || null

  const w = 360
  const h = 270
  const padX = 16
  const padY = 14
  const gapX = 8
  const gapY = 10
  const cols = 4
  const rows = 3
  const cellW = (w - padX * 2 - gapX * (cols - 1)) / cols
  const cellH = (h - padY * 2 - gapY * (rows - 1)) / rows

  let svg =
    '<svg class="shelf-svg" viewBox="0 0 ' + w + " " + h + '" xmlns="http://www.w3.org/2000/svg">'
  svg += '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#151922"/>'

  // Shelf horizontal planks
  for (let r = 0; r < rows; r++) {
    const plankY = padY + r * (cellH + gapY) + cellH
    svg +=
      '<rect x="8" y="' + plankY + '" width="' + (w - 16) + '" height="5" rx="2" fill="#343A4B"/>'
  }

  cells.forEach(function (cell) {
    const x = padX + cell.col * (cellW + gapX)
    const y = padY + cell.row * (cellH + gapY)
    const meta = STATUS_META[cell.status] || STATUS_META.not_checked
    const isHighlight = highlightPos && highlightPos === cell.pos

    svg +=
      '<g class="' +
      (interactive ? "shelf-cell-btn" : "") +
      '"' +
      (interactive ? ' tabindex="0" role="button"' : "") +
      ' data-pos="' +
      cell.pos +
      '">'

    // Draw stylized bottles/cans inside cell unless empty
    if (cell.status !== "empty") {
      const bottleCount = cell.status === "low_stock" ? 1 : 3
      const bw = 14
      const bh = 38
      const startBx = x + 10
      for (let i = 0; i < bottleCount; i++) {
        const bx = startBx + i * 20
        const by = y + cellH - bh - 4
        const fillCol =
          cell.status === "wrong_product" && i === 1 ? "#1F9BCF" : cell.skuColor || "#3F80EA"
        svg +=
          '<rect x="' +
          (bx + 4) +
          '" y="' +
          (by - 5) +
          '" width="6" height="5" rx="1" fill="#A9ACB3"/>'
        svg +=
          '<rect x="' +
          bx +
          '" y="' +
          by +
          '" width="' +
          bw +
          '" height="' +
          bh +
          '" rx="3" fill="' +
          fillCol +
          '" opacity="0.85"/>'
        svg +=
          '<rect x="' +
          (bx + 2) +
          '" y="' +
          (by + 10) +
          '" width="' +
          (bw - 4) +
          '" height="10" rx="1" fill="#FFFFFF" opacity="0.25"/>'
      }
    }

    if (showStatusOverlay) {
      const fillOverlay = hexToRgba(meta.color, 0.15)
      const strokeW = isHighlight ? 3.5 : 2
      svg +=
        '<rect class="cell-overlay" x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        cellW +
        '" height="' +
        cellH +
        '" rx="4" fill="' +
        fillOverlay +
        '" stroke="' +
        meta.color +
        '" stroke-width="' +
        strokeW +
        '"/>'
      svg +=
        '<text x="' +
        (x + 6) +
        '" y="' +
        (y + 14) +
        '" fill="#FFFFFF" font-size="10" font-weight="500">' +
        cell.pos +
        "</text>"
    } else {
      svg +=
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        cellW +
        '" height="' +
        cellH +
        '" rx="4" fill="transparent" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>'
    }

    svg += "</g>"
  })

  svg += "</svg>"
  return svg
}

function buildThumbSvg(color, isEmpty) {
  return (
    '<svg viewBox="0 0 56 56" width="56" height="56" xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="56" height="56" fill="#151922"/>' +
    (isEmpty
      ? '<rect x="8" y="8" width="40" height="40" rx="4" fill="rgba(217,83,79,0.15)" stroke="' +
        color +
        '" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<text x="28" y="33" text-anchor="middle" fill="#D9534F" font-size="16" font-weight="500">!</text>'
      : '<rect x="12" y="16" width="12" height="28" rx="3" fill="' +
        color +
        '" opacity="0.9"/>' +
        '<rect x="30" y="16" width="12" height="28" rx="3" fill="' +
        color +
        '" opacity="0.5"/>' +
        '<rect x="4" y="4" width="48" height="48" rx="4" fill="none" stroke="' +
        color +
        '" stroke-width="2"/>') +
    "</svg>"
  )
}

function buildS5CameraSvg(posText) {
  const label = posText || "H2·C2"
  return (
    '<svg viewBox="0 0 360 270" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="360" height="270" fill="#0E1118"/>' +
    '<rect x="52" y="28" width="256" height="214" rx="8" fill="#161C28" stroke="#3F80EA" stroke-width="2" stroke-dasharray="8 6"/>' +
    '<rect x="78" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88"/>' +
    '<rect x="130" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88"/>' +
    '<rect x="182" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88"/>' +
    '<rect x="234" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88"/>' +
    '<rect x="64" y="206" width="232" height="8" rx="3" fill="#343A4B"/>' +
    '<text x="180" y="64" text-anchor="middle" fill="#A9ACB3" font-size="13" font-weight="500">Khung hướng dẫn 1 ô · ' +
    label +
    "</text>" +
    "</svg>"
  )
}

// AppBar & Tabs sync
function updateChrome() {
  appBarBack.classList.add("hidden")
  s3AppBarBadge.classList.add("hidden")
  s4SearchBtn.classList.add("hidden")
  s1Fab.classList.toggle("hidden", state.route !== "s1")

  if (state.route === "s1") {
    appBarTitle.textContent = "Ca kiểm tra"
  } else if (state.route === "s2") {
    appBarTitle.textContent = "Quét QR & Chụp"
  } else if (state.route === "s3") {
    appBarTitle.textContent = state.s2Shelf.id + " · " + STORE_INFO.planogram
    appBarBack.classList.remove("hidden")
    const cells = cellsFor(state.s2Shelf.id)
    const open = cells.filter(function (c) {
      return c.status === "empty" || c.status === "wrong_product"
    }).length
    const unread = cells.filter(function (c) {
      return c.status === "not_checked"
    }).length
    s3AppBarBadge.textContent = open > 0 ? "Đang châm" : unread > 0 ? "Còn ô chưa đọc" : "Đạt chuẩn"
    s3AppBarBadge.className =
      "badge " + (open > 0 || unread > 0 ? "badge-warning" : "badge-success")
  } else if (state.route === "s4") {
    if (state.s4SelectedAlert) {
      appBarTitle.textContent =
        "Cảnh báo · " + state.s4SelectedAlert.shelf + " " + state.s4SelectedAlert.pos
      appBarBack.classList.remove("hidden")
    } else {
      appBarTitle.textContent = "Cảnh báo"
      s4SearchBtn.classList.remove("hidden")
    }
  } else if (state.route === "s5") {
    if (state.s5Queue && state.s5Queue.length > 0) {
      appBarTitle.textContent = state.s5Task.shelf + " · " + state.s5Task.pos
      appBarBack.classList.remove("hidden")
    } else {
      appBarTitle.textContent = "Việc đang mở"
    }
  }

  document.querySelectorAll(".tab-item").forEach(function (tab) {
    const target = tab.dataset.route
    const isActive = state.route === target || (state.route === "s3" && target === "s2")
    tab.classList.toggle("active", isActive)
  })
}

function navigateTo(route) {
  const valid = ["s1", "s2", "s3", "s4", "s5"]
  const target = valid.indexOf(route) !== -1 ? route : "s1"
  if (location.hash !== "#" + target) {
    location.hash = "#" + target
  } else {
    applyRoute(target)
  }
}

function applyRoute(route) {
  closeSheet()
  if (typeof closeAfterCamera === "function") closeAfterCamera()
  const valid = ["s1", "s2", "s3", "s4", "s5"]
  state.route = valid.indexOf(route) !== -1 ? route : "s1"

  document.querySelectorAll(".screen").forEach(function (sec) {
    sec.classList.toggle("active", sec.id === "screen-" + state.route)
  })

  if (state.route === "s1") renderS1()
  if (state.route === "s2") renderS2()
  if (state.route === "s3") renderS3()
  if (state.route === "s4") renderS4()
  if (state.route === "s5") renderS5()

  updateChrome()
  appMain.scrollTop = 0
}

function handleHashChange() {
  const h = (location.hash || "#s1").replace("#", "").toLowerCase()
  applyRoute(h)
}
