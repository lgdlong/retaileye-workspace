// Mock UI RetailEye — store-manager — màn hình phần 2.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- Render M5: Giao việc (view nền khi truy cập #m5 trực tiếp) ---
function renderM5() {
  var rowsHtml = state.tasks
    .map(function (t) {
      return (
        "<tr>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(t.target) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(t.employee) +
        "</td>" +
        "<td>" +
        escapeHtml(t.deadline) +
        "</td>" +
        "<td>" +
        (t.priority === "Gấp"
          ? '<span class="badge badge-danger">Gấp</span>'
          : '<span class="badge badge-info">Bình thường</span>') +
        "</td>" +
        '<td><span class="badge badge-warning">' +
        escapeHtml(t.status) +
        "</span></td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '<span class="meta-timestamp">Điều phối nhân viên châm hàng &amp; kiểm tra lại kệ</span>' +
    '<button type="button" class="btn-primary js-assign-btn" data-target="Kệ 3 (mát) · H2·C2 — Sting 330ml">+ Giao việc mới</button>' +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header"><h2 class="card-title">Danh sách việc đang mở (' +
    state.tasks.length +
    ")</h2></div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead><tr><th>Đối tượng</th><th>Nhân viên</th><th>Hạn hoàn thành</th><th>Ưu tiên</th><th>Trạng thái</th></tr></thead>" +
    "<tbody>" +
    rowsHtml +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>"
  )
}

// --- Render M6: Nhu cầu nhập hàng ---
function renderM6() {
  var rowsHtml = state.restockRequests
    .map(function (r) {
      return (
        "<tr>" +
        '<td><span class="text-muted">' +
        escapeHtml(r.skuCode) +
        "</span></td>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(r.name) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(r.stock) +
        "</td>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(r.suggest) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(r.reason) +
        "</td>" +
        "<td>" +
        statusBadgeHtml(r.status) +
        "</td>" +
        '<td><a href="#m2" class="text-info">' +
        escapeHtml(r.source) +
        "</a></td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="info-banner">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>' +
    "<span>Phiếu này chỉ để ghi nhận nhu cầu nhập hàng khi hết kho sau. Việc đặt hàng chính thức thực hiện ngoài hệ thống.</span>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Danh sách đề nghị nhập hàng — Circle K Q1</h2>' +
    '<button type="button" class="btn-primary" id="m6SubmitBtn">Gửi đề nghị</button>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Mã SKU</th>" +
    "<th>Tên sản phẩm</th>" +
    "<th>Tồn kho</th>" +
    "<th>Đề nghị nhập</th>" +
    "<th>Lý do</th>" +
    "<th>Trạng thái</th>" +
    "<th>Nguồn</th>" +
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

// --- Render M7: Planogram ---
function renderM7() {
  var selectedCell =
    state.m7Grid.find(function (c) {
      return c.code === state.m7SelectedSlot
    }) || state.m7Grid[0]
  if (selectedCell) state.m7SelectedSlot = selectedCell.code

  var gridHtml = state.m7Grid
    .map(function (c) {
      var isSel = selectedCell && c.code === selectedCell.code
      return (
        '<div class="slot-tile' +
        (isSel ? " selected" : "") +
        '" data-p-slot="' +
        c.code +
        '">' +
        '<span class="slot-code">' +
        escapeHtml(c.code) +
        "</span>" +
        '<span class="slot-sku">' +
        escapeHtml(c.sku) +
        "</span>" +
        '<span class="slot-meta">Tối thiểu: ' +
        c.min +
        " · Sức chứa: " +
        c.cap +
        "</span>" +
        "</div>"
      )
    })
    .join("")

  var skuOptions = SKUS.map(function (sku) {
    return (
      '<option value="' +
      sku +
      '"' +
      (selectedCell.sku === sku ? " selected" : "") +
      ">" +
      sku +
      "</option>"
    )
  }).join("")

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<select class="form-control" id="m7ShelfSelect">' +
    '<option value="Kệ 1 (mát)"' +
    (state.m7Shelf === "Kệ 1 (mát)" ? " selected" : "") +
    ">Kệ 1 (mát)</option>" +
    '<option value="Kệ 2 (khô)"' +
    (state.m7Shelf === "Kệ 2 (khô)" ? " selected" : "") +
    ">Kệ 2 (khô)</option>" +
    '<option value="Kệ 3 (mát)"' +
    (state.m7Shelf === "Kệ 3 (mát)" ? " selected" : "") +
    ">Kệ 3 (mát)</option>" +
    "</select>" +
    '<span class="badge badge-warning">v' +
    (state.m7PublishedVersion + 1) +
    " · Bản nháp</span>" +
    "</div>" +
    '<div class="toolbar-group">' +
    '<button type="button" class="btn-outline" id="m7DraftBtn">Lưu nháp</button>' +
    '<button type="button" class="btn-primary" id="m7PublishBtn">Publish v4</button>' +
    "</div>" +
    "</div>" +
    '<div class="grid-main-aside">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Lưới soạn Planogram 3×4 — ' +
    escapeHtml(state.m7Shelf) +
    "</h2>" +
    '<span class="text-muted" style="font-size:12px;">Bấm vào ô để chỉnh sửa</span>' +
    "</div>" +
    '<div class="card-body">' +
    '<div class="slot-grid-3x4">' +
    gridHtml +
    "</div>" +
    "</div>" +
    "</div>" +
    '<aside class="drawer-panel">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;">' +
    '<strong style="color:#FFFFFF;font-size:15px;font-weight:500;">Cấu hình ô ' +
    escapeHtml(selectedCell.code) +
    "</strong>" +
    '<span class="badge badge-info">' +
    escapeHtml(state.m7Shelf) +
    "</span>" +
    "</div>" +
    '<div class="form-group">' +
    '<label for="m7SkuSelect" class="form-label">Sản phẩm (SKU)</label>' +
    '<select id="m7SkuSelect" class="form-control">' +
    skuOptions +
    "</select>" +
    "</div>" +
    '<div class="form-row-2">' +
    '<div class="form-group">' +
    '<label for="m7MinInput" class="form-label">Số lượng tối thiểu</label>' +
    '<input type="number" id="m7MinInput" class="form-control" min="1" max="12" value="' +
    selectedCell.min +
    '" />' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="m7CapInput" class="form-label">Sức chứa</label>' +
    '<input type="number" id="m7CapInput" class="form-control" min="1" max="20" value="' +
    selectedCell.cap +
    '" />' +
    "</div>" +
    "</div>" +
    '<p class="text-muted" style="margin:0;font-size:12px;">Ngưỡng số lượng tối thiểu — AI dùng để phân loại trạng thái Sắp hết khi chụp ảnh kệ.</p>' +
    "</aside>" +
    "</div>"
  )
}

// --- Render M8: Lịch kiểm tra ---
function renderM8() {
  var rowsHtml = state.schedules
    .map(function (sc) {
      return (
        "<tr>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(sc.name) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(sc.freq) +
        "</td>" +
        "<td>" +
        escapeHtml(sc.shelf) +
        "</td>" +
        "<td>" +
        escapeHtml(sc.start) +
        "</td>" +
        "<td>" +
        sc.duration +
        " phút</td>" +
        "<td>" +
        escapeHtml(sc.employee) +
        "</td>" +
        "<td>" +
        statusBadgeHtml(sc.status) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="card">' +
    '<div class="card-header"><h2 class="card-title">Thêm ca kiểm tra mới</h2></div>' +
    '<div class="card-body">' +
    '<form id="m8CreateForm" class="inline-form-grid">' +
    '<div class="form-group">' +
    '<label for="m8Shelf" class="form-label">Chọn kệ</label>' +
    '<select id="m8Shelf" class="form-control">' +
    '<option value="Kệ 1 (mát)">Kệ 1 (mát)</option>' +
    '<option value="Kệ 2 (khô)">Kệ 2 (khô)</option>' +
    '<option value="Kệ 3 (mát)">Kệ 3 (mát)</option>' +
    '<option value="Kệ 1, Kệ 2, Kệ 3">Kệ 1, Kệ 2, Kệ 3</option>' +
    "</select>" +
    "</div>" +
    '<div class="form-group">' +
    '<label for="m8Start" class="form-label">Giờ bắt đầu</label>' +
    '<input type="text" id="m8Start" class="form-control" value="10:00" placeholder="HH:mm" required />' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="m8Duration" class="form-label">Số phút</label>' +
    '<input type="number" id="m8Duration" class="form-control" value="30" min="15" max="180" required />' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="m8Employee" class="form-label">Nhân viên</label>' +
    '<select id="m8Employee" class="form-control">' +
    EMPLOYEES.map(function (e) {
      return '<option value="' + e.name + '">' + e.name + " (" + e.shift + ")</option>"
    }).join("") +
    "</select>" +
    "</div>" +
    '<button type="submit" class="btn-primary">Tạo ca</button>' +
    "</form>" +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Lịch kiểm tra 7 ngày — Circle K Q1</h2>' +
    '<span class="text-muted" style="font-size:12px;">Tổng ' +
    state.schedules.length +
    " ca định kỳ</span>" +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Tên ca</th>" +
    "<th>Tần suất</th>" +
    "<th>Kệ</th>" +
    "<th>Giờ bắt đầu</th>" +
    "<th>Thời lượng</th>" +
    "<th>Nhân viên</th>" +
    "<th>Trạng thái</th>" +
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
