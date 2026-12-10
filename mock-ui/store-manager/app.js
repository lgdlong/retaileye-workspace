// Mock UI RetailEye — store-manager — dữ liệu, state, helper, router.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

var SKUS = ["Sting 330ml", "Number 1", "Revive", "Aquafina 500ml"]
var EMPLOYEES = [
  { name: "Nguyễn Văn A", shift: "Ca sáng" },
  { name: "Trần Thị B", shift: "Ca chiều" },
  { name: "Lê Văn C", shift: "Ca đêm" },
]

var SCREEN_TITLES = {
  m1: "Tổng quan",
  m2: "Cảnh báo",
  m3: "Phân tích kệ",
  m4: "Ca & tuân thủ",
  m5: "Giao việc",
  m6: "Nhu cầu nhập hàng",
  m7: "Planogram",
  m8: "Lịch kiểm tra",
}

var state = {
  route: "m1",
  m1DateRange: "7d",
  m1LastUpdated: "09:15",

  // Dữ liệu kệ M1
  shelves: [
    {
      id: "ke1",
      name: "Kệ 1 (mát)",
      type: "Đồ uống lạnh",
      captured: "12/12 ô",
      osa: 94.2,
      alerts: 1,
    },
    {
      id: "ke2",
      name: "Kệ 2 (khô)",
      type: "Nước giải khát",
      captured: "10/12 ô",
      osa: 88.0,
      alerts: 2,
    },
    {
      id: "ke3",
      name: "Kệ 3 (mát)",
      type: "Nước tăng lực",
      captured: "11/12 ô",
      osa: 95.0,
      alerts: 1,
    },
  ],
  osa7Days: [
    { day: "06/03", val: 88 },
    { day: "07/03", val: 90 },
    { day: "08/03", val: 87 },
    { day: "09/03", val: 91 },
    { day: "10/03", val: 93 },
    { day: "11/03", val: 92 },
    { day: "12/03", val: 92.4 },
  ],

  // Dữ liệu M2: 5 cảnh báo (4 chờ duyệt + 1 đã tự động xác nhận)
  m2Filter: "Tất cả",
  m2Search: "",
  m2Version: "v3",
  selectedAlertId: "al-1",
  alerts: [
    {
      id: "al-1",
      shelf: "Kệ 3 (mát)",
      slot: "H2·C2",
      slotIdx: 5,
      sku: "Sting 330ml",
      type: "Trống",
      reviewStatus: "pending_review",
      confidence: 72,
      facing: "0/4",
      time: "09:12",
      note: "Ô trống hoàn toàn, cần châm thêm từ kho sau.",
    },
    {
      id: "al-2",
      shelf: "Kệ 2 (khô)",
      slot: "H1·C3",
      slotIdx: 2,
      sku: "Number 1",
      type: "Sắp hết",
      reviewStatus: "pending_review",
      confidence: 64,
      facing: "1/4",
      time: "08:55",
      note: "Còn 1 chai mặt trước, dưới ngưỡng tối thiểu 3.",
    },
    {
      id: "al-3",
      shelf: "Kệ 1 (mát)",
      slot: "H3·C1",
      slotIdx: 8,
      sku: "Revive",
      type: "Sai SKU",
      reviewStatus: "pending_review",
      confidence: 61,
      facing: "3/4",
      time: "08:40",
      note: "Phát hiện Aquafina 500ml đặt nhầm vào vị trí Revive.",
    },
    {
      id: "al-4",
      shelf: "Kệ 2 (khô)",
      slot: "H2·C4",
      slotIdx: 7,
      sku: "Aquafina 500ml",
      type: "Trống",
      reviewStatus: "pending_review",
      confidence: 78,
      facing: "0/6",
      time: "08:15",
      note: "Hết hàng ở cả 2 hàng trước sau.",
    },
    {
      id: "al-5",
      shelf: "Kệ 1 (mát)",
      slot: "H1·C2",
      slotIdx: 1,
      sku: "Sting 330ml",
      type: "Sắp hết",
      reviewStatus: "auto_confirmed",
      confidence: 94,
      facing: "1/5",
      time: "07:30",
      note: "AI tự động xác nhận (độ tin cậy > 90%).",
    },
  ],

  // Dữ liệu M3: Phân tích kệ 3x4
  m3Shelf: "Kệ 3 (mát)",
  m3SelectedSlot: "H2·C2",
  m3SlotsByShelf: {
    "Kệ 1 (mát)": buildShelfGrid([
      { code: "H1·C1", sku: "Sting 330ml", status: "ok", facing: "5/5", errors7d: 0 },
      { code: "H1·C2", sku: "Sting 330ml", status: "low", facing: "1/5", errors7d: 3 },
      { code: "H1·C3", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H1·C4", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 1 },
      { code: "H2·C1", sku: "Revive", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H2·C2", sku: "Revive", status: "ok", facing: "3/4", errors7d: 1 },
      { code: "H2·C3", sku: "Aquafina 500ml", status: "ok", facing: "6/6", errors7d: 0 },
      { code: "H2·C4", sku: "Aquafina 500ml", status: "ok", facing: "5/6", errors7d: 0 },
      { code: "H3·C1", sku: "Revive", status: "wrong", facing: "3/4", errors7d: 2 },
      { code: "H3·C2", sku: "Sting 330ml", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H3·C3", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H3·C4", sku: "Aquafina 500ml", status: "unchecked", facing: "--/6", errors7d: 0 },
    ]),
    "Kệ 2 (khô)": buildShelfGrid([
      { code: "H1·C1", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 1 },
      { code: "H1·C2", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H1·C3", sku: "Number 1", status: "low", facing: "1/4", errors7d: 5 },
      { code: "H1·C4", sku: "Sting 330ml", status: "ok", facing: "4/4", errors7d: 1 },
      { code: "H2·C1", sku: "Revive", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H2·C2", sku: "Revive", status: "low", facing: "2/4", errors7d: 3 },
      { code: "H2·C3", sku: "Aquafina 500ml", status: "ok", facing: "5/6", errors7d: 1 },
      { code: "H2·C4", sku: "Aquafina 500ml", status: "empty", facing: "0/6", errors7d: 6 },
      { code: "H3·C1", sku: "Sting 330ml", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H3·C2", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H3·C3", sku: "Aquafina 500ml", status: "ok", facing: "6/6", errors7d: 0 },
      { code: "H3·C4", sku: "Revive", status: "ok", facing: "4/4", errors7d: 0 },
    ]),
    "Kệ 3 (mát)": buildShelfGrid([
      { code: "H1·C1", sku: "Sting 330ml", status: "ok", facing: "4/4", errors7d: 1 },
      { code: "H1·C2", sku: "Sting 330ml", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H1·C3", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H1·C4", sku: "Revive", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H2·C1", sku: "Sting 330ml", status: "low", facing: "1/4", errors7d: 4 },
      { code: "H2·C2", sku: "Sting 330ml", status: "empty", facing: "0/4", errors7d: 9 },
      { code: "H2·C3", sku: "Revive", status: "ok", facing: "4/4", errors7d: 1 },
      { code: "H2·C4", sku: "Aquafina 500ml", status: "ok", facing: "6/6", errors7d: 0 },
      { code: "H3·C1", sku: "Aquafina 500ml", status: "ok", facing: "5/6", errors7d: 1 },
      { code: "H3·C2", sku: "Number 1", status: "ok", facing: "4/4", errors7d: 0 },
      { code: "H3·C3", sku: "Revive", status: "wrong", facing: "3/4", errors7d: 2 },
      { code: "H3·C4", sku: "Aquafina 500ml", status: "ok", facing: "6/6", errors7d: 0 },
    ]),
  },
  repeatErrors: [
    {
      shelf: "Kệ 3 (mát)",
      slot: "H2·C2",
      sku: "Sting 330ml",
      count: 9,
      hours: "08:00–10:00, 14:00–16:00",
    },
    {
      shelf: "Kệ 2 (khô)",
      slot: "H2·C4",
      sku: "Aquafina 500ml",
      count: 6,
      hours: "12:00–14:00, 18:00–20:00",
    },
    { shelf: "Kệ 2 (khô)", slot: "H1·C3", sku: "Number 1", count: 5, hours: "10:00–12:00" },
    { shelf: "Kệ 3 (mát)", slot: "H2·C1", sku: "Sting 330ml", count: 4, hours: "08:00–10:00" },
  ],

  // Dữ liệu M4: Ca & tuân thủ
  m4Employee: "Tất cả",
  m4Status: "Tất cả",
  shifts: [
    {
      id: "ca-1",
      employee: "Nguyễn Văn A",
      shiftName: "Ca sáng",
      time: "06:00–08:00",
      shelf: "Kệ 1, Kệ 2, Kệ 3",
      status: "Đã xong",
      slots: "36/36 ô",
      missed: false,
    },
    {
      id: "ca-2",
      employee: "Nguyễn Văn A",
      shiftName: "Ca sáng (giữa ca)",
      time: "10:00–10:30",
      shelf: "Kệ 1 (mát)",
      status: "Đã xong",
      slots: "12/12 ô",
      missed: false,
    },
    {
      id: "ca-3",
      employee: "Trần Thị B",
      shiftName: "Ca chiều",
      time: "14:00–16:00",
      shelf: "Kệ 1, Kệ 3",
      status: "Đang làm",
      slots: "20/24 ô",
      missed: false,
    },
    {
      id: "ca-4",
      employee: "Trần Thị B",
      shiftName: "Ca chiều (bổ sung)",
      time: "16:30–17:00",
      shelf: "Kệ 2 (khô)",
      status: "Đã xong",
      slots: "12/12 ô",
      missed: false,
    },
    {
      id: "ca-5",
      employee: "Lê Văn C",
      shiftName: "Ca đêm",
      time: "22:00–23:00",
      shelf: "Kệ 2 (khô)",
      status: "Không chụp",
      slots: "0/12 ô",
      missed: true,
    },
    {
      id: "ca-6",
      employee: "Lê Văn C",
      shiftName: "Ca đêm (cuối ca)",
      time: "04:00–05:00",
      shelf: "Kệ 1, Kệ 3",
      status: "Đã xong",
      slots: "24/24 ô",
      missed: false,
    },
  ],

  // Dữ liệu M5: Danh sách việc đã giao
  tasks: [
    {
      id: "t-1",
      target: "Kệ 3 (mát) · H2·C2 — Sting 330ml",
      employee: "Nguyễn Văn A",
      deadline: "12/03 11:30",
      priority: "Gấp",
      status: "Đang mở",
    },
    {
      id: "t-2",
      target: "Kệ 2 (khô) · H1·C3 — Number 1",
      employee: "Trần Thị B",
      deadline: "12/03 15:00",
      priority: "Bình thường",
      status: "Đang mở",
    },
  ],

  // Dữ liệu M6: Nhu cầu nhập hàng
  restockRequests: [
    {
      skuCode: "SKU-ST330",
      name: "Sting 330ml",
      stock: "2 thùng",
      suggest: "10 thùng",
      reason: "Hết tại Kệ 3 · H2·C2, kho sau còn ít",
      status: "Chờ gửi",
      source: "Kệ 3 · H2·C2",
    },
    {
      skuCode: "SKU-NB1",
      name: "Number 1",
      stock: "3 thùng",
      suggest: "8 thùng",
      reason: "Sắp hết tại Kệ 2 · H1·C3",
      status: "Chờ gửi",
      source: "Kệ 2 · H1·C3",
    },
    {
      skuCode: "SKU-RV500",
      name: "Revive",
      stock: "4 thùng",
      suggest: "6 thùng",
      reason: "Bù tồn định mức cuối tuần",
      status: "Đã ghi nhận",
      source: "Kệ 1 · H3·C1",
    },
    {
      skuCode: "SKU-AQ500",
      name: "Aquafina 500ml",
      stock: "1 thùng",
      suggest: "12 thùng",
      reason: "Trống Kệ 2 · H2·C4, sức tiêu thụ cao",
      status: "Chờ gửi",
      source: "Kệ 2 · H2·C4",
    },
  ],

  // Dữ liệu M7: Planogram 3x4
  m7Shelf: "Kệ 3 (mát)",
  m7SelectedSlot: "H1·C1",
  m7PublishedVersion: 3,
  m7Grid: [
    { code: "H1·C1", sku: "Sting 330ml", min: 3, cap: 6 },
    { code: "H1·C2", sku: "Sting 330ml", min: 3, cap: 6 },
    { code: "H1·C3", sku: "Number 1", min: 2, cap: 4 },
    { code: "H1·C4", sku: "Revive", min: 2, cap: 4 },
    { code: "H2·C1", sku: "Sting 330ml", min: 3, cap: 5 },
    { code: "H2·C2", sku: "Sting 330ml", min: 4, cap: 6 },
    { code: "H2·C3", sku: "Revive", min: 2, cap: 4 },
    { code: "H2·C4", sku: "Aquafina 500ml", min: 4, cap: 8 },
    { code: "H3·C1", sku: "Aquafina 500ml", min: 4, cap: 8 },
    { code: "H3·C2", sku: "Number 1", min: 2, cap: 4 },
    { code: "H3·C3", sku: "Revive", min: 2, cap: 4 },
    { code: "H3·C4", sku: "Aquafina 500ml", min: 4, cap: 8 },
  ],

  // Dữ liệu M8: Lịch kiểm tra 7 ngày
  schedules: [
    {
      id: "sc-1",
      name: "Kiểm tra đầu ca sáng",
      freq: "Hằng ngày (12/03)",
      shelf: "Kệ 1 (mát), Kệ 2 (khô)",
      start: "06:30",
      duration: 30,
      employee: "Nguyễn Văn A",
      status: "Hoạt động",
    },
    {
      id: "sc-2",
      name: "Kiểm tra cao điểm trưa",
      freq: "Hằng ngày (12/03)",
      shelf: "Kệ 3 (mát)",
      start: "11:30",
      duration: 25,
      employee: "Nguyễn Văn A",
      status: "Hoạt động",
    },
    {
      id: "sc-3",
      name: "Kiểm tra đầu ca chiều",
      freq: "Hằng ngày (12/03)",
      shelf: "Kệ 1, Kệ 2, Kệ 3",
      start: "14:15",
      duration: 40,
      employee: "Trần Thị B",
      status: "Hoạt động",
    },
    {
      id: "sc-4",
      name: "Kiểm tra bổ sung tối",
      freq: "T2–CN",
      shelf: "Kệ 2 (khô)",
      start: "19:00",
      duration: 30,
      employee: "Trần Thị B",
      status: "Hoạt động",
    },
    {
      id: "sc-5",
      name: "Kiểm tra ca đêm",
      freq: "Hằng ngày (12/03)",
      shelf: "Kệ 1, Kệ 3",
      start: "22:30",
      duration: 30,
      employee: "Lê Văn C",
      status: "Hoạt động",
    },
  ],
}

var pendingDismissAlertId = null

function buildShelfGrid(items) {
  return items
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function showToast(message, isError) {
  var container = document.getElementById("toastContainer")
  if (!container) return
  var toast = document.createElement("div")
  toast.className = "toast" + (isError ? " toast-error" : "")
  toast.textContent = message
  container.appendChild(toast)
  setTimeout(function () {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast)
    }
  }, 2500)
}

function updateAlertBadges() {
  var pendingCount = state.alerts.filter(function (a) {
    return a.reviewStatus === "pending_review"
  }).length
  var sideBadge = document.getElementById("sidebarAlertBadge")
  var bellBadge = document.getElementById("topbarBellBadge")
  if (sideBadge) {
    sideBadge.textContent = String(pendingCount)
    sideBadge.style.display = pendingCount > 0 ? "inline-flex" : "none"
  }
  if (bellBadge) {
    bellBadge.textContent = String(pendingCount)
    bellBadge.style.display = pendingCount > 0 ? "flex" : "none"
  }
}

// --- Dialog: focus vào dialog, trả focus khi đóng ---
var lastFocused = null
function showModal(overlay) {
  if (!overlay) return
  lastFocused = document.activeElement
  overlay.hidden = false
  var f = overlay.querySelector('input:not([type="hidden"]), select, textarea, button')
  if (f) f.focus()
}
function hideModal(overlay) {
  if (!overlay) return
  overlay.hidden = true
  if (lastFocused && lastFocused.focus) lastFocused.focus()
  lastFocused = null
}

// --- Dialog M5: Giao việc ---
function openAssignModal(targetText) {
  var overlay = document.getElementById("assignModalOverlay")
  var targetEl = document.getElementById("assignTargetText")
  var noteEl = document.getElementById("assignNote")
  if (targetEl) targetEl.textContent = targetText || "Kệ 1 (mát)"
  if (noteEl) noteEl.value = ""
  showModal(overlay)
}

function closeAssignModal() {
  var overlay = document.getElementById("assignModalOverlay")
  hideModal(overlay)
}

// --- Dialog Bỏ qua cảnh báo (M2) ---
function openDismissModal(alertId) {
  var alertObj = state.alerts.find(function (a) {
    return a.id === alertId
  })
  if (!alertObj) return
  pendingDismissAlertId = alertId
  var desc = document.getElementById("dismissTargetDesc")
  var note = document.getElementById("dismissNote")
  if (desc) {
    desc.textContent =
      "Cảnh báo: " +
      alertObj.shelf +
      " · " +
      alertObj.slot +
      " (" +
      alertObj.sku +
      "). Chọn lý do bỏ qua:"
  }
  if (note) note.value = ""
  var firstRadio = document.querySelector('input[name="dismissReason"][value="AI nhận sai"]')
  if (firstRadio) firstRadio.checked = true
  var overlay = document.getElementById("dismissModalOverlay")
  showModal(overlay)
}

function closeDismissModal() {
  pendingDismissAlertId = null
  var overlay = document.getElementById("dismissModalOverlay")
  hideModal(overlay)
}

function statusBadgeHtml(type) {
  if (type === "Trống" || type === "Không chụp") {
    return '<span class="badge badge-danger">' + escapeHtml(type) + "</span>"
  }
  if (type === "Sắp hết" || type === "Đang làm" || type === "Chờ gửi") {
    return '<span class="badge badge-warning">' + escapeHtml(type) + "</span>"
  }
  if (type === "Sai SKU" || type === "Đã ghi nhận") {
    return '<span class="badge badge-info">' + escapeHtml(type) + "</span>"
  }
  if (type === "Đã xong" || type === "Hoạt động" || type === "Đầy đủ") {
    return '<span class="badge badge-success">' + escapeHtml(type) + "</span>"
  }
  return '<span class="badge badge-muted">' + escapeHtml(type) + "</span>"
}

// --- Main Render & Hash Router ---
function getRouteFromHash() {
  var h = (window.location.hash || "#m1").replace("#", "").toLowerCase()
  return SCREEN_TITLES[h] ? h : "m1"
}

function render() {
  document.querySelectorAll(".modal-overlay").forEach(function (m) {
    m.hidden = true
  })
  var route = getRouteFromHash()
  state.route = route

  // Update topbar title
  var titleEl = document.getElementById("pageTitle")
  if (titleEl) titleEl.textContent = SCREEN_TITLES[route]

  // Update sidebar active state
  document.querySelectorAll("#sidebarNav .nav-item").forEach(function (link) {
    if (link.getAttribute("data-route") === route) {
      link.classList.add("active")
    } else {
      link.classList.remove("active")
    }
  })

  // Render screen content
  var contentEl = document.getElementById("mainContent")
  if (!contentEl) return

  var html = ""
  switch (route) {
    case "m1":
      html = renderM1()
      break
    case "m2":
      html = renderM2()
      break
    case "m3":
      html = renderM3()
      break
    case "m4":
      html = renderM4()
      break
    case "m5":
      html = renderM5()
      break
    case "m6":
      html = renderM6()
      break
    case "m7":
      html = renderM7()
      break
    case "m8":
      html = renderM8()
      break
    default:
      html = renderM1()
  }

  contentEl.innerHTML = html
  bindScreenEvents(route)
  updateAlertBadges()
}

// --- Global Modal & Chrome Wiring ---
function initGlobalEvents() {
  window.addEventListener("hashchange", function () {
    render()
  })

  // Topbar bell navigates to M2
  var bellBtn = document.getElementById("notifBellBtn")
  if (bellBtn) {
    bellBtn.addEventListener("click", function () {
      window.location.hash = "#m2"
    })
  }

  // Topbar global search — lọc ngay khi đang ở màn Cảnh báo; Enter để mở màn đó
  var globalSearch = document.getElementById("globalSearch")
  if (globalSearch) {
    globalSearch.addEventListener("input", function () {
      if (getRouteFromHash() !== "m2") return
      state.m2Search = globalSearch.value
      render()
    })
    globalSearch.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return
      state.m2Search = globalSearch.value
      window.location.hash = "#m2"
    })
  }

  // M5 Assign Modal
  var assignClose = document.getElementById("assignModalClose")
  var assignCancel = document.getElementById("assignCancelBtn")
  var assignOverlay = document.getElementById("assignModalOverlay")
  var assignForm = document.getElementById("assignForm")

  if (assignClose) assignClose.addEventListener("click", closeAssignModal)
  if (assignCancel) assignCancel.addEventListener("click", closeAssignModal)
  if (assignOverlay) {
    assignOverlay.addEventListener("click", function (e) {
      if (e.target === assignOverlay) closeAssignModal()
    })
  }
  if (assignForm) {
    assignForm.addEventListener("submit", function (e) {
      e.preventDefault()
      var emp = document.getElementById("assignEmployee").value
      var deadline = document.getElementById("assignDeadline").value.trim() || "12/03 14:00"
      var priority = document.getElementById("assignPriority").value
      var target = document.getElementById("assignTargetText").textContent
      state.tasks.unshift({
        id: "t-" + Date.now(),
        target: target,
        employee: emp,
        deadline: deadline,
        priority: priority,
        status: "Đang mở",
      })
      closeAssignModal()
      if (state.route === "m5") render()
      showToast("Đã giao việc cho " + emp)
    })
  }

  // M2 Dismiss Modal
  var dismissClose = document.getElementById("dismissModalClose")
  var dismissCancel = document.getElementById("dismissCancelBtn")
  var dismissOverlay = document.getElementById("dismissModalOverlay")
  var dismissForm = document.getElementById("dismissForm")

  if (dismissClose) dismissClose.addEventListener("click", closeDismissModal)
  if (dismissCancel) dismissCancel.addEventListener("click", closeDismissModal)
  if (dismissOverlay) {
    dismissOverlay.addEventListener("click", function (e) {
      if (e.target === dismissOverlay) closeDismissModal()
    })
  }
  if (dismissForm) {
    dismissForm.addEventListener("submit", function (e) {
      e.preventDefault()
      var checked = document.querySelector('input[name="dismissReason"]:checked')
      var reason = checked ? checked.value : "AI nhận sai"
      var note = (document.getElementById("dismissNote").value || "").trim()
      if (reason === "Khác" && !note) {
        showToast("Vui lòng nhập ghi chú khi chọn Khác", true)
        return
      }
      state.alerts = state.alerts.filter(function (a) {
        return a.id !== pendingDismissAlertId
      })
      closeDismissModal()
      render()
      showToast("Đã bỏ qua cảnh báo")
    })
  }

  // Escape closes modals; Enter/Space activates clickable rows and tiles
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAssignModal()
      closeDismissModal()
      return
    }
    if (e.key !== "Enter" && e.key !== " ") return
    if (e.target.closest && e.target.closest("input, select, textarea, button, a")) return
    var target = e.target.closest && e.target.closest("[data-alert-id], [data-slot]")
    if (target) {
      e.preventDefault()
      target.click()
    }
  })
  // Giữ focus trong dialog
  document.querySelectorAll(".modal-overlay").forEach(function (o) {
    o.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return
      var items = o.querySelectorAll(
        'a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, [tabindex="0"]',
      )
      if (!items.length) return
      var first = items[0],
        last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    })
  })
}
