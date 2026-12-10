// Mock UI RetailEye — admin — dữ liệu, state, helper, router.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

var SCREEN_TITLES = {
  a1: "Cửa hàng & người dùng",
  a2: "Kệ & QR",
  a3: "Danh mục SKU",
  a4: "Ngưỡng phân loại",
  a5: "Nhật ký thao tác",
}

var state = {
  route: "a1",
  a1Tab: "stores", // "stores" | "users"
  roleFilter: "Tất cả",
  searchQuery: "",
  activeQrShelfCode: null,
  editingSkuCode: null,

  stores: [
    {
      code: "CH-01",
      name: "Circle K Q1",
      address: "12 Lê Lợi, Q1",
      shelvesCount: 3,
      status: "Hoạt động",
    },
    {
      code: "CH-02",
      name: "Circle K Q3",
      address: "88 Nguyễn Thị Minh Khai, Q3",
      shelvesCount: 2,
      status: "Hoạt động",
    },
    {
      code: "CH-03",
      name: "Circle K Thủ Đức",
      address: "5 Võ Văn Ngân, Thủ Đức",
      shelvesCount: 2,
      status: "Tạm dừng",
    },
  ],

  users: [
    {
      name: "Nguyễn Văn A",
      email: "a.nguyen@circleK.vn",
      role: "Store Staff",
      store: "Q1",
      status: "Hoạt động",
    },
    {
      name: "Trần Thị B",
      email: "b.tran@circleK.vn",
      role: "Store Staff",
      store: "Q1",
      status: "Hoạt động",
    },
    {
      name: "Võ Thị F",
      email: "f.vo@circleK.vn",
      role: "Store Staff",
      store: "Q3",
      status: "Hoạt động",
    },
    {
      name: "Phạm Minh D",
      email: "d.pham@circleK.vn",
      role: "Store Manager",
      store: "Q1",
      status: "Hoạt động",
    },
    {
      name: "Hoàng Thu E",
      email: "e.hoang@circleK.vn",
      role: "Chain Manager",
      store: "Toàn chuỗi",
      status: "Hoạt động",
    },
  ],

  shelves: [
    { code: "KE-Q1-01", store: "Circle K Q1", type: "Mát", slots: 12, qrStatus: "Đã in" },
    { code: "KE-Q1-02", store: "Circle K Q1", type: "Khô", slots: 12, qrStatus: "Đã in" },
    { code: "KE-Q1-03", store: "Circle K Q1", type: "Mát", slots: 12, qrStatus: "Chưa in" },
  ],

  skus: [
    {
      code: "SP-001",
      barcode: "8938503000017",
      name: "Sting 330ml",
      group: "Nước tăng lực",
      volume: "330ml",
      hasPhoto: true,
      abbr: "ST",
      color: "#D9534F",
    },
    {
      code: "SP-002",
      barcode: "8938503000024",
      name: "Number 1 330ml",
      group: "Nước tăng lực",
      volume: "330ml",
      hasPhoto: true,
      abbr: "N1",
      color: "#CC8B37",
    },
    {
      code: "SP-003",
      barcode: "8938503000031",
      name: "Revive 500ml",
      group: "Nước thể thao",
      volume: "500ml",
      hasPhoto: true,
      abbr: "RV",
      color: "#1F9BCF",
    },
    {
      code: "SP-004",
      barcode: "8938503000048",
      name: "Aquafina 500ml",
      group: "Nước suối",
      volume: "500ml",
      hasPhoto: true,
      abbr: "AQ",
      color: "#3F80EA",
    },
  ],

  thresholds: {
    minFacings: 3,
    minConfidence: 70,
    maxDismissal: 15,
    targetCoverage: 85,
  },

  auditLogs: [
    { time: "12/03 09:15", actor: "Phạm Minh D", action: "đổi ngưỡng Confidence 65%→70%" },
    { time: "12/03 08:40", actor: "Nguyễn Văn A", action: "chụp Kệ 3 (32 ô)" },
    { time: "12/03 07:55", actor: "Hoàng Thu E", action: "gửi kiểm tra đột xuất tới Q3" },
    { time: "11/03 18:20", actor: "Phạm Minh D", action: "duyệt 12 cảnh báo" },
    { time: "11/03 16:05", actor: "Admin", action: "tạo kệ KE-Q1-03" },
    { time: "11/03 09:30", actor: "Trần Thị B", action: "bỏ qua 1 cảnh báo (AI nhận sai)" },
  ],
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function showToast(message, isError) {
  var container = document.getElementById("toastContainer")
  if (!container) return
  var toast = document.createElement("div")
  toast.className = "toast" + (isError ? " toast-error" : "")
  toast.textContent = message
  container.appendChild(toast)
  setTimeout(function () {
    if (toast.parentNode) toast.parentNode.removeChild(toast)
  }, 3000)
}

function matchesSearch(fields) {
  var q = state.searchQuery.trim().toLowerCase()
  if (!q) return true
  return fields.some(function (f) {
    return (
      String(f || "")
        .toLowerCase()
        .indexOf(q) !== -1
    )
  })
}

function statusBadge(status) {
  if (status === "Hoạt động" || status === "Đã in") {
    return '<span class="badge badge-success">' + escapeHtml(status) + "</span>"
  }
  if (status === "Chưa in") {
    return '<span class="badge badge-warning">' + escapeHtml(status) + "</span>"
  }
  return '<span class="badge badge-muted">' + escapeHtml(status) + "</span>"
}

function roleBadge(role) {
  if (role === "Chain Manager" || role === "System Admin") {
    return '<span class="badge badge-info">' + escapeHtml(role) + "</span>"
  }
  if (role === "Store Manager") {
    return '<span class="badge badge-warning">' + escapeHtml(role) + "</span>"
  }
  return '<span class="badge badge-muted">' + escapeHtml(role) + "</span>"
}

function buildQrSvg(code) {
  var size = 15
  var cell = 10
  var seed = 0
  for (var i = 0; i < code.length; i++) {
    seed = (seed * 31 + code.charCodeAt(i)) % 997
  }

  function isFinder(r, c) {
    var inTL = r < 5 && c < 5
    var inTR = r < 5 && c >= size - 5
    var inBL = r >= size - 5 && c < 5
    if (!inTL && !inTR && !inBL) return null
    var lr = r >= size - 5 ? r - (size - 5) : r
    var lc = c >= size - 5 ? c - (size - 5) : c
    if (lr === 0 || lr === 4 || lc === 0 || lc === 4) return true
    if (lr === 2 && lc === 2) return true
    return false
  }

  var rects = []
  for (var r = 0; r < size; r++) {
    for (var c = 0; c < size; c++) {
      var finder = isFinder(r, c)
      var filled =
        finder !== null ? finder : (r * 7 + c * 13 + seed) % 3 === 0 || (r + c + seed) % 5 === 0
      if (filled) {
        rects.push(
          '<rect x="' +
            c * cell +
            '" y="' +
            r * cell +
            '" width="' +
            cell +
            '" height="' +
            cell +
            '" fill="#202634" />',
        )
      }
    }
  }

  var dim = size * cell
  return (
    '<svg width="160" height="160" viewBox="0 0 ' +
    dim +
    " " +
    dim +
    '" xmlns="http://www.w3.org/2000/svg">' +
    rects.join("") +
    "</svg>"
  )
}

function getAbbr(name) {
  var parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return "SK"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

function extractVolume(name) {
  var match = String(name || "").match(/\b\d+\s?(ml|l|g|kg)\b/i)
  return match ? match[0].replace(/\s+/g, "") : "330ml"
}

var SKU_PALETTE = ["#3F80EA", "#4BBF73", "#1F9BCF", "#CC8B37", "#D9534F"]

function makeEan13(body12) {
  var sum = 0
  for (var i = 0; i < 12; i++) sum += Number(body12.charAt(i)) * (i % 2 === 0 ? 1 : 3)
  return body12 + String((10 - (sum % 10)) % 10)
}

function isValidGtin(code) {
  if (!/^\d+$/.test(code)) return false
  if ([8, 12, 13, 14].indexOf(code.length) === -1) return false
  var body = code.slice(0, -1)
  var sum = 0
  for (var i = body.length - 1, w = 3; i >= 0; i--, w = w === 3 ? 1 : 3) {
    sum += Number(body.charAt(i)) * w
  }
  return String((10 - (sum % 10)) % 10) === code.charAt(code.length - 1)
}

function nextBarcode() {
  var maxBody = 0
  state.skus.forEach(function (s) {
    var body = parseInt(String(s.barcode || "").slice(0, 12), 10)
    if (body > maxBody) maxBody = body
  })
  if (!maxBody || maxBody < 893850300001) maxBody = 893850300001
  return makeEan13(String(maxBody + 1))
}

function nextSkuCode() {
  var maxNum = 0
  state.skus.forEach(function (s) {
    var m = String(s.code || "").match(/^SP-(\d+)$/)
    var n = m ? parseInt(m[1], 10) : 0
    if (n > maxNum) maxNum = n
  })
  return "SP-" + String(maxNum + 1).padStart(3, "0")
}

// --- Modals ---
var lastFocused = null
function showOverlay(overlay) {
  if (!overlay) return
  lastFocused = document.activeElement
  overlay.hidden = false
  var f = overlay.querySelector('input:not([type="hidden"]), select, textarea, button')
  if (f) f.focus()
}
function hideOverlay(overlay) {
  if (!overlay) return
  overlay.hidden = true
  if (lastFocused && lastFocused.focus) lastFocused.focus()
  lastFocused = null
}

function openQrModal(code) {
  var shelf = state.shelves.find(function (s) {
    return s.code === code
  })
  if (!shelf) return
  state.activeQrShelfCode = shelf.code
  document.getElementById("qrModalCode").textContent = shelf.code
  document.getElementById("qrModalStore").textContent =
    shelf.store + " · Kệ " + shelf.type + " (" + shelf.slots + " ô)"
  document.getElementById("qrSvgWrap").innerHTML = buildQrSvg(shelf.code)
  showOverlay(document.getElementById("qrModalOverlay"))
}

function closeQrModal() {
  hideOverlay(document.getElementById("qrModalOverlay"))
  state.activeQrShelfCode = null
}

function openShelfModal() {
  var form = document.getElementById("shelfForm")
  if (form) form.reset()
  var storeInput = document.getElementById("shelfStoreInput")
  if (storeInput) {
    storeInput.innerHTML = state.stores
      .map(function (s) {
        return '<option value="' + escapeHtml(s.name) + '">' + escapeHtml(s.name) + "</option>"
      })
      .join("")
  }
  showOverlay(document.getElementById("shelfModalOverlay"))
}

function closeShelfModal() {
  hideOverlay(document.getElementById("shelfModalOverlay"))
}

function openSkuModal(code) {
  var form = document.getElementById("skuForm")
  if (form) form.reset()
  var errEl = document.getElementById("skuFormError")
  if (errEl) errEl.hidden = true
  var barcodeInput = document.getElementById("skuBarcodeInput")
  if (barcodeInput) barcodeInput.classList.remove("is-invalid")
  var scanBtn = document.getElementById("skuScanBtn")
  if (scanBtn) scanBtn.hidden = !!code
  state.editingSkuCode = code || null
  var titleEl = document.getElementById("skuModalTitle")
  if (titleEl) titleEl.textContent = code ? "Sửa SKU" : "Thêm SKU"
  if (code) {
    var sku = state.skus.find(function (s) {
      return s.code === code
    })
    if (sku) {
      document.getElementById("skuNameInput").value = sku.name
      document.getElementById("skuGroupInput").value = sku.group
      if (barcodeInput) barcodeInput.value = sku.barcode || ""
    }
  }
  showOverlay(document.getElementById("skuModalOverlay"))
}

function closeSkuModal() {
  state.editingSkuCode = null
  hideOverlay(document.getElementById("skuModalOverlay"))
}

var scanTimer = null

function stopScan() {
  if (scanTimer) {
    clearTimeout(scanTimer)
    scanTimer = null
  }
}

function closeScanModal() {
  var scanOverlay = document.getElementById("scanModalOverlay")
  var wasOpen = scanOverlay && !scanOverlay.hidden
  stopScan()
  hideOverlay(scanOverlay)
  if (wasOpen) {
    var skuOverlay = document.getElementById("skuModalOverlay")
    if (skuOverlay) skuOverlay.hidden = false
    var scanBtn = document.getElementById("skuScanBtn")
    if (scanBtn) scanBtn.focus()
  }
}

function openScanModal() {
  var overlay = document.getElementById("scanModalOverlay")
  if (!overlay) return
  var status = document.getElementById("scanStatus")
  if (status) status.textContent = "Đưa mã vạch vào khung hình…"
  var skuOverlay = document.getElementById("skuModalOverlay")
  if (skuOverlay) skuOverlay.hidden = true
  showOverlay(overlay)
  stopScan()
  scanTimer = setTimeout(function () {
    scanTimer = null
    var code = nextBarcode()
    var input = document.getElementById("skuBarcodeInput")
    if (input) {
      input.value = code
      input.classList.remove("is-invalid")
    }
    var errEl = document.getElementById("skuFormError")
    if (errEl) errEl.hidden = true
    closeScanModal()
    showToast("Đã quét mã vạch " + code)
    if (input) input.focus()
  }, 1200)
}

function importSkuCsv(file) {
  var reader = new FileReader()
  reader.onload = function () {
    var lines = String(reader.result)
      .split(/\r?\n/)
      .filter(function (l) {
        return l.trim()
      })
    if (lines.length && lines[0].toLowerCase().indexOf("barcode") !== -1) lines.shift()
    var added = 0
    var skipped = 0
    lines.forEach(function (line) {
      var cells = line.split(",").map(function (c) {
        return c.trim().replace(/^"|"$/g, "")
      })
      var code = cells[0] || ""
      var barcode = cells[1] || ""
      var name = cells[2] || ""
      var group = cells[3] || ""
      var volume = cells[4] || ""
      if (!name || !group || !isValidGtin(barcode)) {
        skipped++
        return
      }
      if (
        code &&
        state.skus.some(function (s) {
          return s.code === code
        })
      ) {
        skipped++
        return
      }
      if (
        state.skus.some(function (s) {
          return s.barcode === barcode
        })
      ) {
        skipped++
        return
      }
      state.skus.unshift({
        code: code || nextSkuCode(),
        barcode: barcode,
        name: name,
        group: group,
        volume: volume || extractVolume(name),
        hasPhoto: false,
        abbr: getAbbr(name),
        color: SKU_PALETTE[added % SKU_PALETTE.length],
      })
      added++
    })
    state.auditLogs.unshift({
      time: "12/03 09:30",
      actor: "Admin",
      action: "import " + added + " SKU từ CSV",
    })
    render()
    showToast("Đã import " + added + " SKU" + (skipped ? " · bỏ qua " + skipped + " dòng lỗi" : ""))
  }
  reader.readAsText(file)
}

function openStoreModal() {
  var form = document.getElementById("storeForm")
  if (form) form.reset()
  showOverlay(document.getElementById("storeModalOverlay"))
}

function closeStoreModal() {
  hideOverlay(document.getElementById("storeModalOverlay"))
}

function openUserModal() {
  var form = document.getElementById("userForm")
  if (form) form.reset()
  showOverlay(document.getElementById("userModalOverlay"))
}

function closeUserModal() {
  hideOverlay(document.getElementById("userModalOverlay"))
}

// --- Router & Render ---
function getRouteFromHash() {
  var h = (window.location.hash || "#a1").replace("#", "").toLowerCase()
  return SCREEN_TITLES[h] ? h : "a1"
}

function render() {
  document.querySelectorAll(".modal-overlay").forEach(function (m) {
    m.hidden = true
  })
  var route = getRouteFromHash()
  state.route = route

  var titleEl = document.getElementById("pageTitle")
  if (titleEl) titleEl.textContent = SCREEN_TITLES[route]

  document.querySelectorAll("#sidebarNav .nav-item").forEach(function (link) {
    if (link.getAttribute("data-route") === route) {
      link.classList.add("active")
    } else {
      link.classList.remove("active")
    }
  })

  var contentEl = document.getElementById("mainContent")
  if (!contentEl) return

  var html = ""
  switch (route) {
    case "a1":
      html = renderA1()
      break
    case "a2":
      html = renderA2()
      break
    case "a3":
      html = renderA3()
      break
    case "a4":
      html = renderA4()
      break
    case "a5":
      html = renderA5()
      break
    default:
      html = renderA1()
  }

  contentEl.innerHTML = html
  bindScreenEvents(route)
}
