// Mock UI RetailEye — store-manager — màn hình phần 1.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- Render M1: Tổng quan ---
function renderM1() {
  var pendingCount = state.alerts.filter(function (a) {
    return a.reviewStatus === "pending_review"
  }).length
  var barsHtml = state.osa7Days
    .map(function (d, idx) {
      var h = Math.round((d.val / 100) * 150)
      var cls = d.val < 90 ? "below-target" : idx === state.osa7Days.length - 1 ? "today" : ""
      return (
        '<div class="bar-col">' +
        '<span class="bar-value">' +
        d.val +
        "%</span>" +
        '<div class="bar-rect ' +
        cls +
        '" style="height:' +
        h +
        'px"></div>' +
        '<span class="bar-label">' +
        d.day +
        "</span>" +
        "</div>"
      )
    })
    .join("")

  var shelvesRows = state.shelves
    .map(function (s) {
      return (
        "<tr>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(s.name) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(s.type) +
        "</td>" +
        "<td>" +
        escapeHtml(s.captured) +
        "</td>" +
        '<td class="num"><span class="' +
        (s.osa >= 90 ? "text-success" : "text-warning") +
        '">' +
        String(s.osa).replace(".", ",") +
        "%</span></td>" +
        '<td><span class="badge ' +
        (s.alerts > 1 ? "badge-danger" : "badge-warning") +
        '">' +
        s.alerts +
        " cảnh báo</span></td>" +
        "<td>" +
        '<button type="button" class="btn-outline btn-sm js-assign-btn" data-target="' +
        escapeHtml(s.name) +
        '">Giao việc</button>' +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<select class="form-control" id="m1DateSelect">' +
    '<option value="7d"' +
    (state.m1DateRange === "7d" ? " selected" : "") +
    ">7 ngày gần nhất (06/03 – 12/03)</option>" +
    '<option value="today"' +
    (state.m1DateRange === "today" ? " selected" : "") +
    ">Hôm nay (12/03)</option>" +
    '<option value="month"' +
    (state.m1DateRange === "month" ? " selected" : "") +
    ">Tháng 03/2026</option>" +
    "</select>" +
    '<button type="button" class="btn-outline" id="m1RefreshBtn" title="Làm mới dữ liệu">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>' +
    "Làm mới" +
    "</button>" +
    '<span class="meta-timestamp">Cập nhật lúc ' +
    escapeHtml(state.m1LastUpdated) +
    " · Circle K Q1</span>" +
    "</div>" +
    '<div class="toolbar-group">' +
    '<a href="#m2" class="btn-primary">Duyệt cảnh báo (' +
    pendingCount +
    ")</a>" +
    "</div>" +
    "</div>" +
    '<div class="kpi-grid">' +
    '<div class="kpi-card" data-nav="m3">' +
    '<span class="kpi-label">OSA hôm nay</span>' +
    '<span class="kpi-value">92,4%</span>' +
    '<span class="kpi-delta text-success">▲ +2,4% so với chỉ tiêu chuỗi (90%)</span>' +
    "</div>" +
    '<div class="kpi-card" data-nav="m4">' +
    '<span class="kpi-label">Độ phủ</span>' +
    '<span class="kpi-value">91,7%</span>' +
    '<span class="kpi-delta text-success">33/36 ô đã chụp</span>' +
    "</div>" +
    '<div class="kpi-card" data-nav="m2">' +
    '<span class="kpi-label">Cảnh báo chờ duyệt</span>' +
    '<span class="kpi-value">' +
    pendingCount +
    "</span>" +
    '<span class="kpi-delta text-warning">Cần duyệt trong ca hôm nay</span>' +
    "</div>" +
    '<div class="kpi-card" data-nav="m4">' +
    '<span class="kpi-label">Ca bỏ sót</span>' +
    '<span class="kpi-value">1</span>' +
    '<span class="kpi-delta text-danger">Ca đêm · Kệ 2 (khô)</span>' +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-body">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">' +
    "<div>" +
    '<strong style="color:#FFFFFF;font-weight:500;">So sánh chỉ tiêu chuỗi Circle K (3 cửa hàng)</strong>' +
    '<span style="margin-left:10px;color:var(--text-muted);">Q1: 92,4% · Q3: 89,6% · Thủ Đức: 90,8%</span>' +
    "</div>" +
    '<span class="badge badge-success">Đạt chỉ tiêu chuỗi (90%)</span>' +
    "</div>" +
    '<div class="progress-track">' +
    '<div class="progress-fill success" style="width:92.4%;"></div>' +
    "</div>" +
    "</div>" +
    "</div>" +
    '<div class="grid-2">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Xu hướng OSA 7 ngày gần nhất — Circle K Q1</h2>' +
    '<span class="badge badge-info">Chỉ tiêu 90%</span>' +
    "</div>" +
    '<div class="card-body">' +
    '<div class="bar-chart-wrap">' +
    '<div class="chart-target-line"><span class="chart-target-tag">Chỉ tiêu 90%</span></div>' +
    barsHtml +
    "</div>" +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Tình trạng 3 kệ hôm nay (12/03)</h2>' +
    '<a href="#m3" class="text-info" style="font-size:12px;">Phân tích chi tiết →</a>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Tên kệ</th>" +
    "<th>Loại</th>" +
    "<th>Ô đã chụp</th>" +
    "<th>OSA</th>" +
    "<th>Cảnh báo</th>" +
    "<th>Thao tác</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    shelvesRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    "</div>"
  )
}

// --- Render M2: Cảnh báo ---
function getFilteredAlerts() {
  var q = state.m2Search.trim().toLowerCase()
  return state.alerts.filter(function (a) {
    if (state.m2Filter === "Chờ duyệt" && a.reviewStatus !== "pending_review") return false
    if (["Trống", "Sắp hết", "Sai SKU"].indexOf(state.m2Filter) !== -1 && a.type !== state.m2Filter)
      return false
    if (q) {
      var hay = (a.shelf + " " + a.slot + " " + a.sku + " " + a.type).toLowerCase()
      if (hay.indexOf(q) === -1) return false
    }
    return true
  })
}

function renderM2() {
  var filtered = getFilteredAlerts()
  var selected =
    filtered.find(function (a) {
      return a.id === state.selectedAlertId
    }) ||
    filtered[0] ||
    null
  if (selected) state.selectedAlertId = selected.id

  var pills = ["Tất cả", "Trống", "Sắp hết", "Sai SKU", "Chờ duyệt"]
  var pillsHtml = pills
    .map(function (p) {
      var count = state.alerts.filter(function (a) {
        if (p === "Tất cả") return true
        if (p === "Chờ duyệt") return a.reviewStatus === "pending_review"
        return a.type === p
      }).length
      return (
        '<button type="button" class="filter-pill' +
        (state.m2Filter === p ? " active" : "") +
        '" data-pill="' +
        p +
        '">' +
        escapeHtml(p) +
        " <span>(" +
        count +
        ")</span>" +
        "</button>"
      )
    })
    .join("")

  var rowsHtml = filtered.length
    ? filtered
        .map(function (a) {
          var isSel = selected && a.id === selected.id
          var reviewBadge =
            a.reviewStatus === "pending_review"
              ? '<span class="badge badge-warning">Chờ duyệt</span>'
              : '<span class="badge badge-success">Đã xác nhận</span>'
          return (
            '<tr class="clickable' +
            (isSel ? " row-selected" : "") +
            '" tabindex="0" role="button" data-alert-id="' +
            a.id +
            '">' +
            '<td><strong style="color:#FFFFFF;font-weight:500;">' +
            escapeHtml(a.shelf) +
            '</strong><br><span class="text-muted" style="font-size:11px;">' +
            escapeHtml(a.slot) +
            " · " +
            escapeHtml(a.time) +
            "</span></td>" +
            "<td>" +
            escapeHtml(a.sku) +
            "</td>" +
            "<td>" +
            statusBadgeHtml(a.type) +
            "</td>" +
            '<td class="num">' +
            a.confidence +
            "%</td>" +
            "<td>" +
            reviewBadge +
            "</td>" +
            "</tr>"
          )
        })
        .join("")
    : '<tr><td colspan="5" class="empty-state">Không có cảnh báo nào phù hợp bộ lọc hiện tại.</td></tr>'

  var drawerHtml = ""
  if (selected) {
    var highlightClass =
      selected.type === "Trống"
        ? "slot-highlight-danger"
        : selected.type === "Sắp hết"
          ? "slot-highlight-warning"
          : "slot-highlight-info"
    var confClass =
      selected.confidence < 50 ? "danger" : selected.confidence < 75 ? "warning" : "success"

    var slotsMock = ""
    for (var i = 0; i < 12; i++) {
      var r = Math.floor(i / 4) + 1
      var c = (i % 4) + 1
      var code = "H" + r + "·C" + c
      if (i === selected.slotIdx) {
        slotsMock +=
          '<div class="photo-slot ' +
          highlightClass +
          '"><strong>' +
          code +
          "</strong><span>" +
          escapeHtml(selected.type) +
          "</span></div>"
      } else {
        slotsMock +=
          '<div class="photo-slot slot-ok"><span>' + code + "</span><span>Đạt</span></div>"
      }
    }

    var actionBtns =
      selected.reviewStatus === "pending_review"
        ? '<div class="drawer-actions">' +
          '<button type="button" class="btn-primary" id="m2ConfirmBtn">Xác nhận</button>' +
          '<button type="button" class="btn-outline btn-outline-danger" id="m2DismissBtn">Bỏ qua</button>' +
          '<button type="button" class="btn-outline js-assign-btn" data-target="' +
          escapeHtml(selected.shelf + " · " + selected.slot + " — " + selected.sku) +
          '">Giao việc</button>' +
          "</div>"
        : '<div class="drawer-actions">' +
          '<span class="badge badge-success">Cảnh báo đã xác nhận (chỉ đọc)</span>' +
          '<button type="button" class="btn-outline js-assign-btn" data-target="' +
          escapeHtml(selected.shelf + " · " + selected.slot + " — " + selected.sku) +
          '">Giao việc</button>' +
          "</div>"

    drawerHtml =
      '<aside class="drawer-panel" aria-label="Chi tiết cảnh báo">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
      '<strong style="color:#FFFFFF;font-size:15px;font-weight:500;">' +
      escapeHtml(selected.shelf) +
      " · " +
      escapeHtml(selected.slot) +
      "</strong>" +
      statusBadgeHtml(selected.type) +
      "</div>" +
      '<div class="shelf-photo-mock">' +
      '<div class="shelf-photo-header">' +
      "<span>Ảnh chụp lúc " +
      escapeHtml(selected.time) +
      " · 12/03</span>" +
      "<span>Planogram " +
      escapeHtml(state.m2Version) +
      "</span>" +
      "</div>" +
      '<div class="shelf-photo-grid">' +
      slotsMock +
      "</div>" +
      "</div>" +
      '<div class="kv-list">' +
      '<div class="kv-row"><span class="kv-key">SKU dự kiến</span><span class="kv-val">' +
      escapeHtml(selected.sku) +
      "</span></div>" +
      '<div class="kv-row"><span class="kv-key">Số lượng hiện tại / chuẩn</span><span class="kv-val">' +
      escapeHtml(selected.facing) +
      "</span></div>" +
      '<div class="kv-row"><span class="kv-key">Ghi chú AI</span><span class="kv-val" style="font-weight:400;max-width:240px;">' +
      escapeHtml(selected.note) +
      "</span></div>" +
      "</div>" +
      "<div>" +
      '<div style="display:flex;justify-content:space-between;margin-bottom:4px;">' +
      '<span class="text-muted" style="font-size:12px;">Độ tin cậy AI</span>' +
      '<span style="color:#FFFFFF;font-weight:500;">' +
      selected.confidence +
      "%</span>" +
      "</div>" +
      '<div class="progress-track"><div class="progress-fill ' +
      confClass +
      '" style="width:' +
      selected.confidence +
      '%;"></div></div>' +
      "</div>" +
      actionBtns +
      "</aside>"
  } else {
    drawerHtml =
      '<aside class="drawer-panel"><div class="empty-state">Chọn một cảnh báo trong danh sách để xem chi tiết.</div></aside>'
  }

  return (
    '<div class="screen-toolbar">' +
    '<div class="filter-pills">' +
    pillsHtml +
    "</div>" +
    '<div class="toolbar-group">' +
    '<input type="text" class="form-control" id="m2SearchInput" style="width:200px;" placeholder="Tìm kệ, ô, SKU..." value="' +
    escapeHtml(state.m2Search) +
    '" />' +
    '<select class="form-control" id="m2VersionSelect">' +
    '<option value="v3"' +
    (state.m2Version === "v3" ? " selected" : "") +
    ">Planogram v3 (12/03)</option>" +
    '<option value="v2"' +
    (state.m2Version === "v2" ? " selected" : "") +
    ">Planogram v2 (05/03)</option>" +
    "</select>" +
    "</div>" +
    "</div>" +
    '<div class="grid-main-aside">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Danh sách cảnh báo (' +
    filtered.length +
    ")</h2>" +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Vị trí</th>" +
    "<th>SKU</th>" +
    "<th>Loại lỗi</th>" +
    "<th>Tin cậy</th>" +
    "<th>Duyệt</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    rowsHtml +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    drawerHtml +
    "</div>"
  )
}

// --- Render M3: Phân tích kệ ---
function renderM3() {
  var slots = state.m3SlotsByShelf[state.m3Shelf] || []
  var selectedSlot =
    slots.find(function (s) {
      return s.code === state.m3SelectedSlot
    }) || slots[0]
  if (selectedSlot) state.m3SelectedSlot = selectedSlot.code

  var statusLabelMap = {
    ok: "Đầy đủ",
    low: "Sắp hết",
    empty: "Trống",
    wrong: "Sai SKU",
    unchecked: "Chưa kiểm tra",
  }

  var gridHtml = slots
    .map(function (s) {
      var isSel = selectedSlot && s.code === selectedSlot.code
      return (
        '<div class="slot-tile status-' +
        s.status +
        (isSel ? " selected" : "") +
        '" tabindex="0" role="button" data-slot="' +
        s.code +
        '">' +
        '<span class="slot-code">' +
        escapeHtml(s.code) +
        "</span>" +
        '<span class="slot-sku">' +
        escapeHtml(s.sku) +
        "</span>" +
        '<span class="slot-meta">Số lượng: ' +
        escapeHtml(s.facing) +
        " · Lỗi 7 ngày: " +
        s.errors7d +
        "</span>" +
        "</div>"
      )
    })
    .join("")

  var repeatRows = state.repeatErrors
    .map(function (r) {
      return (
        "<tr>" +
        "<td>" +
        escapeHtml(r.shelf) +
        "</td>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(r.slot) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(r.sku) +
        "</td>" +
        '<td><span class="badge badge-danger">' +
        r.count +
        " lần</span></td>" +
        "<td>" +
        escapeHtml(r.hours) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  var drawerHtml = selectedSlot
    ? '<aside class="drawer-panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
      '<strong style="color:#FFFFFF;font-size:15px;font-weight:500;">' +
      escapeHtml(state.m3Shelf) +
      " · " +
      escapeHtml(selectedSlot.code) +
      "</strong>" +
      statusBadgeHtml(statusLabelMap[selectedSlot.status]) +
      "</div>" +
      '<div class="kv-list">' +
      '<div class="kv-row"><span class="kv-key">SKU theo Planogram</span><span class="kv-val">' +
      escapeHtml(selectedSlot.sku) +
      "</span></div>" +
      '<div class="kv-row"><span class="kv-key">Số lượng hiện tại</span><span class="kv-val">' +
      escapeHtml(selectedSlot.facing) +
      "</span></div>" +
      '<div class="kv-row"><span class="kv-key">Số lần lỗi (7 ngày)</span><span class="kv-val">' +
      selectedSlot.errors7d +
      " lần</span></div>" +
      '<div class="kv-row"><span class="kv-key">Thời gian phản hồi TB</span><span class="kv-val">1g 45p</span></div>' +
      "</div>" +
      '<div class="drawer-actions">' +
      '<button type="button" class="btn-primary js-assign-btn" data-target="' +
      escapeHtml(state.m3Shelf + " · " + selectedSlot.code + " — " + selectedSlot.sku) +
      '">Giao việc</button>' +
      '<a href="#m2" class="btn-outline">Xem cảnh báo</a>' +
      "</div>" +
      "</aside>"
    : ""

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<select class="form-control" id="m3ShelfSelect">' +
    '<option value="Kệ 1 (mát)"' +
    (state.m3Shelf === "Kệ 1 (mát)" ? " selected" : "") +
    ">Kệ 1 (mát)</option>" +
    '<option value="Kệ 2 (khô)"' +
    (state.m3Shelf === "Kệ 2 (khô)" ? " selected" : "") +
    ">Kệ 2 (khô)</option>" +
    '<option value="Kệ 3 (mát)"' +
    (state.m3Shelf === "Kệ 3 (mát)" ? " selected" : "") +
    ">Kệ 3 (mát)</option>" +
    "</select>" +
    '<span class="badge badge-info">Thời gian phản hồi TB: 1g 45p</span>' +
    "</div>" +
    '<div class="legend-row">' +
    '<span class="legend-item"><span class="legend-dot" style="background:#4BBF73"></span>Đầy đủ</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:#CC8B37"></span>Sắp hết</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:#D9534F"></span>Trống</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:#1F9BCF"></span>Sai SKU</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:#7F838E"></span>Chưa kiểm tra</span>' +
    "</div>" +
    "</div>" +
    '<div class="grid-main-aside">' +
    '<div style="display:flex;flex-direction:column;gap:16px;">' +
    '<div class="card">' +
    '<div class="card-header"><h2 class="card-title">Lưới trạng thái ô 3×4 — ' +
    escapeHtml(state.m3Shelf) +
    "</h2></div>" +
    '<div class="card-body"><div class="slot-grid-3x4">' +
    gridHtml +
    "</div></div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header"><h2 class="card-title">Ô lỗi nhiều nhất (7 ngày qua)</h2></div>' +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead><tr><th>Kệ</th><th>Ô</th><th>SKU</th><th>Số lần lỗi</th><th>Khung giờ hay lỗi</th></tr></thead>" +
    "<tbody>" +
    repeatRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    "</div>" +
    drawerHtml +
    "</div>"
  )
}

// --- Render M4: Ca & tuân thủ ---
function renderM4() {
  var filtered = state.shifts.filter(function (s) {
    if (state.m4Employee !== "Tất cả" && s.employee !== state.m4Employee) return false
    if (state.m4Status !== "Tất cả" && s.status !== state.m4Status) return false
    return true
  })

  var rowsHtml = filtered
    .map(function (s) {
      var missedCell = s.missed
        ? '<span class="badge badge-danger">Ca bỏ sót</span>'
        : '<span class="text-muted">Đúng lịch</span>'
      var actionCell = s.missed
        ? '<button type="button" class="btn-outline btn-sm js-remind-btn" data-emp="' +
          escapeHtml(s.employee) +
          '">Nhắc</button> ' +
          '<button type="button" class="btn-outline btn-sm js-assign-btn" data-target="' +
          escapeHtml(s.shelf + " — " + s.shiftName) +
          '">Giao việc</button>'
        : '<span class="text-muted">—</span>'

      return (
        "<tr>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(s.employee) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(s.shiftName) +
        "</td>" +
        "<td>" +
        escapeHtml(s.time) +
        "</td>" +
        "<td>" +
        escapeHtml(s.shelf) +
        "</td>" +
        "<td>" +
        statusBadgeHtml(s.status) +
        "</td>" +
        "<td>" +
        escapeHtml(s.slots) +
        "</td>" +
        "<td>" +
        missedCell +
        "</td>" +
        "<td>" +
        actionCell +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<select class="form-control" id="m4EmpFilter">' +
    '<option value="Tất cả"' +
    (state.m4Employee === "Tất cả" ? " selected" : "") +
    ">Nhân viên: Tất cả</option>" +
    EMPLOYEES.map(function (e) {
      return (
        '<option value="' +
        e.name +
        '"' +
        (state.m4Employee === e.name ? " selected" : "") +
        ">" +
        e.name +
        " (" +
        e.shift +
        ")</option>"
      )
    }).join("") +
    "</select>" +
    '<select class="form-control" id="m4StatusFilter">' +
    '<option value="Tất cả"' +
    (state.m4Status === "Tất cả" ? " selected" : "") +
    ">Trạng thái: Tất cả</option>" +
    '<option value="Đã xong"' +
    (state.m4Status === "Đã xong" ? " selected" : "") +
    ">Đã xong</option>" +
    '<option value="Đang làm"' +
    (state.m4Status === "Đang làm" ? " selected" : "") +
    ">Đang làm</option>" +
    '<option value="Không chụp"' +
    (state.m4Status === "Không chụp" ? " selected" : "") +
    ">Không chụp</option>" +
    "</select>" +
    "</div>" +
    '<span class="meta-timestamp">Hôm nay 12/03 · Độ phủ 33/36 ô (91,7%)</span>' +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Nhật ký ca chụp ảnh kệ — Circle K Q1</h2>' +
    '<span class="badge badge-danger">1 ca bỏ sót</span>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Nhân viên</th>" +
    "<th>Ca</th>" +
    "<th>Giờ</th>" +
    "<th>Kệ</th>" +
    "<th>Trạng thái</th>" +
    "<th>Số ô</th>" +
    "<th>Tuân thủ</th>" +
    "<th>Thao tác</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    rowsHtml +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>"
  )
}
