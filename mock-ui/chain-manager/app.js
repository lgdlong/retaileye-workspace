// Mock UI RetailEye — chain-manager — dữ liệu, state, helper, router.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

var SCREEN_TITLES = {
  c1: "So sánh chuỗi",
  c2: "Phân tích thiếu hàng",
  c3: "Chi tiết cửa hàng",
  c4: "Kiểm tra đột xuất",
  c5: "Kiểm soát chất lượng",
}

function makeSlots(keName, storeId) {
  if (keName === "Kệ 1 (mát)") {
    var q3Issue = storeId === "ck-q3"
    return [
      { code: "H1·C1", sku: "Sting 330ml", status: "ok", facing: "5/5", time: "09:10" },
      { code: "H1·C2", sku: "Sting 330ml", status: "ok", facing: "4/5", time: "09:10" },
      {
        code: "H1·C3",
        sku: "Number 1",
        status: q3Issue ? "empty" : "low",
        facing: q3Issue ? "0/4" : "1/4",
        time: "09:10",
      },
      { code: "H1·C4", sku: "Number 1", status: "ok", facing: "4/4", time: "09:10" },
      { code: "H2·C1", sku: "Revive", status: "ok", facing: "4/4", time: "09:10" },
      { code: "H2·C2", sku: "Revive", status: "ok", facing: "3/4", time: "09:10" },
      { code: "H2·C3", sku: "Aquafina 500ml", status: "ok", facing: "6/6", time: "09:10" },
      { code: "H2·C4", sku: "Aquafina 500ml", status: "ok", facing: "5/6", time: "09:10" },
      {
        code: "H3·C1",
        sku: "Revive",
        status: storeId === "ck-q1" ? "wrong" : "ok",
        facing: "3/4",
        time: "09:10",
      },
      { code: "H3·C2", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "09:10" },
      { code: "H3·C3", sku: "Number 1", status: "ok", facing: "4/4", time: "09:10" },
      {
        code: "H3·C4",
        sku: "Aquafina 500ml",
        status: storeId === "ck-td" ? "unchecked" : "ok",
        facing: storeId === "ck-td" ? "--/6" : "6/6",
        time: "09:10",
      },
    ]
  }
  if (keName === "Kệ 2 (khô)") {
    return [
      { code: "H1·C1", sku: "Number 1", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H1·C2", sku: "Number 1", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H1·C3", sku: "Number 1", status: "low", facing: "1/4", time: "08:55" },
      { code: "H1·C4", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H2·C1", sku: "Revive", status: "ok", facing: "4/4", time: "08:55" },
      {
        code: "H2·C2",
        sku: "Revive",
        status: storeId === "ck-td" ? "empty" : "low",
        facing: storeId === "ck-td" ? "0/4" : "2/4",
        time: "08:55",
      },
      { code: "H2·C3", sku: "Aquafina 500ml", status: "ok", facing: "5/6", time: "08:55" },
      {
        code: "H2·C4",
        sku: "Aquafina 500ml",
        status: storeId === "ck-q1" ? "empty" : "ok",
        facing: storeId === "ck-q1" ? "0/6" : "5/6",
        time: "08:55",
      },
      { code: "H3·C1", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H3·C2", sku: "Number 1", status: "ok", facing: "4/4", time: "08:55" },
      {
        code: "H3·C3",
        sku: "Aquafina 500ml",
        status: "unchecked",
        facing: storeId === "ck-q1" ? "6/6" : "--/6",
        time: "08:55",
      },
      { code: "H3·C4", sku: "Revive", status: "ok", facing: "4/4", time: "08:55" },
    ]
  }
  // Kệ 3 (mát)
  return [
    { code: "H1·C1", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H1·C2", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H1·C3", sku: "Number 1", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H1·C4", sku: "Revive", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H2·C1", sku: "Sting 330ml", status: "low", facing: "1/4", time: "09:12" },
    { code: "H2·C2", sku: "Sting 330ml", status: "empty", facing: "0/4", time: "09:12" },
    { code: "H2·C3", sku: "Revive", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H2·C4", sku: "Aquafina 500ml", status: "ok", facing: "6/6", time: "09:12" },
    { code: "H3·C1", sku: "Aquafina 500ml", status: "ok", facing: "5/6", time: "09:12" },
    { code: "H3·C2", sku: "Number 1", status: "ok", facing: "4/4", time: "09:12" },
    {
      code: "H3·C3",
      sku: "Revive",
      status: storeId === "ck-td" ? "wrong" : "ok",
      facing: "3/4",
      time: "09:12",
    },
    {
      code: "H3·C4",
      sku: "Aquafina 500ml",
      status: storeId === "ck-q1" ? "ok" : "unchecked",
      facing: storeId === "ck-q1" ? "6/6" : "--/6",
      time: "09:12",
    },
  ]
}

var state = {
  route: "c1",
  chainScope: "all",
  globalSearch: "",

  // Chỉ tiêu chuỗi mặc định
  targets: {
    osa: 90,
    coverage: 85,
    dismissal: 15,
    missedPerWeek: 1,
  },

  // Dữ liệu 3 cửa hàng cố định theo đặc tả
  stores: [
    {
      id: "ck-q1",
      name: "Circle K Q1",
      osa: 92.4,
      coverage: 92.1,
      missed: 1,
      dismissal: 4,
      dismissCount: "4 / 100",
      dismissReason: "Hàng đã có sẵn (3)",
      trust: 92,
      shelves: [
        {
          name: "Kệ 1 (mát)",
          type: "Đồ uống lạnh",
          osa: 94.2,
          coverage: 94.0,
          errorSlots: 1,
          lastPhoto: "12/03 09:10",
          slots: makeSlots("Kệ 1 (mát)", "ck-q1"),
        },
        {
          name: "Kệ 2 (khô)",
          type: "Nước giải khát",
          osa: 88.0,
          coverage: 90.0,
          errorSlots: 2,
          lastPhoto: "12/03 08:55",
          slots: makeSlots("Kệ 2 (khô)", "ck-q1"),
        },
        {
          name: "Kệ 3 (mát)",
          type: "Nước tăng lực",
          osa: 95.0,
          coverage: 92.3,
          errorSlots: 2,
          lastPhoto: "12/03 09:12",
          slots: makeSlots("Kệ 3 (mát)", "ck-q1"),
        },
      ],
    },
    {
      id: "ck-q3",
      name: "Circle K Q3",
      osa: 89.6,
      coverage: 84.3,
      missed: 1,
      dismissal: 9,
      dismissCount: "9 / 100",
      dismissReason: "AI nhận sai (5)",
      trust: 84,
      shelves: [
        {
          name: "Kệ 1 (mát)",
          type: "Đồ uống lạnh",
          osa: 87.5,
          coverage: 85.0,
          errorSlots: 2,
          lastPhoto: "12/03 09:05",
          slots: makeSlots("Kệ 1 (mát)", "ck-q3"),
        },
        {
          name: "Kệ 2 (khô)",
          type: "Nước giải khát",
          osa: 91.2,
          coverage: 82.0,
          errorSlots: 2,
          lastPhoto: "12/03 08:45",
          slots: makeSlots("Kệ 2 (khô)", "ck-q3"),
        },
        {
          name: "Kệ 3 (mát)",
          type: "Nước tăng lực",
          osa: 90.1,
          coverage: 86.0,
          errorSlots: 2,
          lastPhoto: "12/03 09:12",
          slots: makeSlots("Kệ 3 (mát)", "ck-q3"),
        },
      ],
    },
    {
      id: "ck-td",
      name: "Circle K Thủ Đức",
      osa: 90.8,
      coverage: 78.6,
      missed: 1,
      dismissal: 22,
      dismissCount: "22 / 100",
      dismissReason: "AI nhận sai (14)",
      trust: 61,
      shelves: [
        {
          name: "Kệ 1 (mát)",
          type: "Đồ uống lạnh",
          osa: 92.0,
          coverage: 79.0,
          errorSlots: 1,
          lastPhoto: "12/03 08:50",
          slots: makeSlots("Kệ 1 (mát)", "ck-td"),
        },
        {
          name: "Kệ 2 (khô)",
          type: "Nước giải khát",
          osa: 89.4,
          coverage: 76.5,
          errorSlots: 3,
          lastPhoto: "12/03 08:30",
          slots: makeSlots("Kệ 2 (khô)", "ck-td"),
        },
        {
          name: "Kệ 3 (mát)",
          type: "Nước tăng lực",
          osa: 91.0,
          coverage: 80.3,
          errorSlots: 3,
          lastPhoto: "12/03 09:12",
          slots: makeSlots("Kệ 3 (mát)", "ck-td"),
        },
      ],
    },
  ],

  // OSA 4 tuần cho biểu đồ C1
  osa4Weeks: [
    { label: "Tuần 1 (19/02)", val: 88.2 },
    { label: "Tuần 2 (26/02)", val: 89.4 },
    { label: "Tuần 3 (05/03)", val: 90.1 },
    { label: "Tuần 4 (12/03)", val: 90.9, current: true },
  ],

  // Dữ liệu C2: Top SKU thiếu 7 ngày & Vùng kệ tái diễn
  topSkus: [
    {
      skuCode: "89385290170",
      name: "Sting 330ml",
      count: 9,
      storesAffected: "3/3 cửa hàng",
      shelves: "Kệ 3 (mát), Kệ 1 (mát)",
    },
    {
      skuCode: "89385438173",
      name: "Number 1",
      count: 6,
      storesAffected: "2/3 cửa hàng",
      shelves: "Kệ 1 (mát), Kệ 2 (khô)",
    },
    {
      skuCode: "89352971029",
      name: "Revive",
      count: 4,
      storesAffected: "2/3 cửa hàng",
      shelves: "Kệ 3 (mát), Kệ 2 (khô)",
    },
    {
      skuCode: "89345880121",
      name: "Aquafina 500ml",
      count: 3,
      storesAffected: "1/3 cửa hàng",
      shelves: "Kệ 2 (khô)",
    },
  ],
  recurringZones: [
    {
      zone: "Kệ 3 (mát) · H2·C2",
      sku: "Sting 330ml",
      total: 5,
      breakdown: "Circle K Q1 (3), Circle K Thủ Đức (2)",
    },
    {
      zone: "Kệ 1 (mát) · H1·C3",
      sku: "Number 1",
      total: 3,
      breakdown: "Circle K Q3 (2), Circle K Q1 (1)",
    },
  ],
  topZoneHeat: [
    { code: "H1·C1", count: 1, level: 1 },
    { code: "H1·C2", count: 0, level: 0 },
    { code: "H1·C3", count: 0, level: 0 },
    { code: "H1·C4", count: 0, level: 0 },
    { code: "H2·C1", count: 2, level: 2 },
    { code: "H2·C2", count: 5, level: 3 },
    { code: "H2·C3", count: 1, level: 1 },
    { code: "H2·C4", count: 0, level: 0 },
    { code: "H3·C1", count: 0, level: 0 },
    { code: "H3·C2", count: 0, level: 0 },
    { code: "H3·C3", count: 1, level: 1 },
    { code: "H3·C4", count: 0, level: 0 },
  ],

  // Trạng thái C3
  c3StoreId: "ck-q1",
  c3ShelfName: "Kệ 3 (mát)",
  c3SelectedSlot: "H2·C2",

  // Trạng thái C4
  c4Tab: "send", // "send" | "config"
  c4SelectedStores: ["ck-q1", "ck-td"],
  c4Shelf: "Kệ 3 (mát)",
  c4TimeSlot: "14:00–16:00",
  c4Deadline: "2026-03-12T16:00",
  c4Note: "",
  spotAuditHistory: [
    {
      id: "sa-1",
      store: "Circle K Thủ Đức",
      shelf: "Kệ 3 (mát)",
      timeSlot: "09:00–11:00",
      deadline: "12/03 11:00",
      status: "Đã chụp",
      badge: "badge-success",
    },
    {
      id: "sa-2",
      store: "Circle K Q3",
      shelf: "Kệ 1 (mát)",
      timeSlot: "13:30–15:30",
      deadline: "12/03 15:30",
      status: "Đang chờ",
      badge: "badge-info",
    },
  ],
  randomConfig: {
    openHour: "06:00",
    closeHour: "22:00",
    peakWindows: ["11:30-13:00", "17:00-19:00"],
    photosPerWeek: 6,
    minDuration: 60,
  },

  // Trạng thái C5
  crossCheckSummary: {
    total: 12,
    mismatch: 3,
    match: 9,
  },
  crossCheckPhotos: [
    {
      id: "cc-1",
      store: "Circle K Thủ Đức",
      slot: "Kệ 3 (mát) · H2·C2",
      sku: "Sting 330ml",
      aiState: "Đủ",
      verdict: "Khớp",
      thumbPattern: ["ok", "ok", "ok", "ok", "warn", "ok"],
    },
    {
      id: "cc-2",
      store: "Circle K Thủ Đức",
      slot: "Kệ 2 (khô) · H2·C2",
      sku: "Revive",
      aiState: "Trống",
      verdict: "Lệch",
      thumbPattern: ["ok", "err", "ok", "ok", "err", "ok"],
    },
    {
      id: "cc-3",
      store: "Circle K Q3",
      slot: "Kệ 1 (mát) · H1·C3",
      sku: "Number 1",
      aiState: "Sắp hết",
      verdict: "Khớp",
      thumbPattern: ["ok", "ok", "warn", "ok", "ok", "ok"],
    },
    {
      id: "cc-4",
      store: "Circle K Q1",
      slot: "Kệ 3 (mát) · H2·C2",
      sku: "Sting 330ml",
      aiState: "Trống",
      verdict: "Khớp",
      thumbPattern: ["ok", "ok", "ok", "ok", "err", "ok"],
    },
    {
      id: "cc-5",
      store: "Circle K Thủ Đức",
      slot: "Kệ 1 (mát) · H3·C4",
      sku: "Aquafina 500ml",
      aiState: "Đủ",
      verdict: "Lệch",
      thumbPattern: ["ok", "ok", "ok", "warn", "ok", "err"],
    },
  ],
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
  }, 3200)
}

function getVisibleStores() {
  var list = state.stores
  if (state.chainScope !== "all") {
    list = list.filter(function (s) {
      return s.id === state.chainScope
    })
  }
  var q = state.globalSearch.trim().toLowerCase()
  if (q) {
    list = list.filter(function (s) {
      return s.name.toLowerCase().indexOf(q) !== -1
    })
  }
  return list
}

function getStoreById(id) {
  for (var i = 0; i < state.stores.length; i++) {
    if (state.stores[i].id === id) return state.stores[i]
  }
  return state.stores[0]
}

function trustBadgeClass(score) {
  if (score >= 80) return "badge-success"
  if (score >= 60) return "badge-warning"
  return "badge-danger"
}

function trustProgressClass(score) {
  if (score >= 80) return "success"
  if (score >= 60) return "warning"
  return "danger"
}

function slotStatusLabel(status) {
  if (status === "ok") return { text: "Đủ hàng", badge: "badge-success", photo: "slot-ok" }
  if (status === "low")
    return { text: "Sắp hết", badge: "badge-warning", photo: "slot-highlight-warning" }
  if (status === "empty")
    return { text: "Trống", badge: "badge-danger", photo: "slot-highlight-danger" }
  if (status === "wrong")
    return { text: "Sai SKU", badge: "badge-info", photo: "slot-highlight-info" }
  return { text: "Chưa kiểm", badge: "badge-muted", photo: "" }
}

var lastFocused = null
function pad2(n) {
  return ("0" + n).slice(-2)
}

// Hiển thị dd/MM HH:mm cho bảng lịch sử; state giữ nguyên ISO cho input datetime-local
function formatDeadline(value) {
  var d = new Date(value)
  if (isNaN(d.getTime())) return value
  return (
    pad2(d.getDate()) +
    "/" +
    pad2(d.getMonth() + 1) +
    " " +
    pad2(d.getHours()) +
    ":" +
    pad2(d.getMinutes())
  )
}

function openModal(title, bodyHtml, footerHtml) {
  var overlay = document.getElementById("chainModalOverlay")
  document.getElementById("chainModalTitle").textContent = title
  document.getElementById("chainModalBody").innerHTML = bodyHtml
  if (footerHtml) {
    document.getElementById("chainModalFooter").innerHTML = footerHtml
  } else {
    document.getElementById("chainModalFooter").innerHTML =
      '<button type="button" class="btn-outline" id="chainModalCancel">Đóng</button>'
  }
  lastFocused = document.activeElement
  overlay.hidden = false
  var f = overlay.querySelector("button, input, select, textarea")
  if (f) f.focus()
}

function closeModal() {
  document.getElementById("chainModalOverlay").hidden = true
  if (lastFocused && lastFocused.focus) lastFocused.focus()
  lastFocused = null
}

// --- Router & Event Wiring ---
function render() {
  document.querySelectorAll(".modal-overlay").forEach(function (m) {
    m.hidden = true
  })
  var content = document.getElementById("mainContent")
  var titleEl = document.getElementById("pageTitle")
  if (!content || !titleEl) return

  titleEl.textContent = SCREEN_TITLES[state.route] || "So sánh chuỗi"

  var navItems = document.querySelectorAll(".nav-item[data-route]")
  for (var i = 0; i < navItems.length; i++) {
    var item = navItems[i]
    if (item.getAttribute("data-route") === state.route) {
      item.classList.add("active")
    } else {
      item.classList.remove("active")
    }
  }

  if (state.route === "c1") content.innerHTML = renderC1()
  else if (state.route === "c2") content.innerHTML = renderC2()
  else if (state.route === "c3") content.innerHTML = renderC3()
  else if (state.route === "c4") content.innerHTML = renderC4()
  else if (state.route === "c5") content.innerHTML = renderC5()

  bindScreenEvents()
}

function syncRouteFromHash() {
  var hash = (window.location.hash || "#c1").replace("#", "").toLowerCase()
  if (!SCREEN_TITLES[hash]) {
    hash = "c1"
    window.location.hash = "#c1"
  }
  state.route = hash
  render()
}

function init() {
  if (!window.location.hash) {
    window.location.hash = "#c1"
  }
  window.addEventListener("hashchange", syncRouteFromHash)

  var chainScope = document.getElementById("chainScopeSelect")
  if (chainScope) {
    chainScope.addEventListener("change", function () {
      state.chainScope = this.value
      if (this.value !== "all") {
        state.c3StoreId = this.value
      }
      render()
    })
  }

  var globalSearch = document.getElementById("globalSearch")
  if (globalSearch) {
    globalSearch.addEventListener("input", function () {
      state.globalSearch = this.value
      render()
    })
  }

  var notifBellBtn = document.getElementById("notifBellBtn")
  if (notifBellBtn) {
    notifBellBtn.addEventListener("click", function () {
      showToast(
        "Circle K Thủ Đức có tỷ lệ bác bỏ 22% (vượt ngưỡng 15%) và 2 đợt kiểm tra đột xuất đang theo dõi.",
      )
    })
  }

  var modalOverlay = document.getElementById("chainModalOverlay")
  var modalClose = document.getElementById("chainModalClose")
  if (modalClose) modalClose.addEventListener("click", closeModal)
  if (modalOverlay) {
    modalOverlay.addEventListener("click", function (e) {
      if (e.target === modalOverlay || (e.target && e.target.id === "chainModalCancel")) {
        closeModal()
      }
    })
    modalOverlay.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return
      var items = modalOverlay.querySelectorAll(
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
  }

  // Escape đóng dialog; Enter/Space kích hoạt dòng và ô đang chọn
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal()
      return
    }
    if (e.key !== "Enter" && e.key !== " ") return
    if (e.target.closest && e.target.closest("input, select, textarea, button, a")) return
    var target =
      e.target.closest && e.target.closest("[data-open-store], [data-c3-shelf], [data-c3-slot]")
    if (target) {
      e.preventDefault()
      target.click()
    }
  })

  syncRouteFromHash()
}
