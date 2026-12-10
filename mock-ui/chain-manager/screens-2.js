// Mock UI RetailEye — chain-manager — màn hình phần 2.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- C3: Chi tiết cửa hàng ---
function renderC3() {
  var store = getStoreById(state.c3StoreId)
  var shelf = store.shelves[0]
  for (var i = 0; i < store.shelves.length; i++) {
    if (store.shelves[i].name === state.c3ShelfName) {
      shelf = store.shelves[i]
      break
    }
  }
  state.c3ShelfName = shelf.name

  var selectedSlot = shelf.slots[0]
  for (var j = 0; j < shelf.slots.length; j++) {
    if (shelf.slots[j].code === state.c3SelectedSlot) {
      selectedSlot = shelf.slots[j]
      break
    }
  }
  state.c3SelectedSlot = selectedSlot.code

  var storeOptions = state.stores
    .map(function (s) {
      return (
        '<option value="' +
        escapeHtml(s.id) +
        '"' +
        (s.id === store.id ? " selected" : "") +
        ">" +
        escapeHtml(s.name) +
        "</option>"
      )
    })
    .join("")

  var shelfRows = shelf
    ? store.shelves
        .map(function (sh) {
          var active = sh.name === shelf.name
          return (
            '<tr class="clickable' +
            (active ? " row-selected" : "") +
            '" tabindex="0" role="button" data-c3-shelf="' +
            escapeHtml(sh.name) +
            '">' +
            '<td><strong style="color:#FFFFFF;font-weight:500;">' +
            escapeHtml(sh.name) +
            "</strong></td>" +
            "<td>" +
            escapeHtml(sh.type) +
            "</td>" +
            "<td>" +
            sh.osa.toFixed(1).replace(".", ",") +
            "%</td>" +
            "<td>" +
            sh.coverage.toFixed(1).replace(".", ",") +
            "%</td>" +
            "<td>" +
            sh.errorSlots +
            "</td>" +
            "<td>" +
            escapeHtml(sh.lastPhoto) +
            "</td>" +
            "</tr>"
          )
        })
        .join("")
    : ""

  var gridTiles = shelf.slots
    .map(function (sl) {
      var st = slotStatusLabel(sl.status)
      var selCls = sl.code === selectedSlot.code ? " selected" : ""
      return (
        '<div class="slot-tile status-' +
        sl.status +
        selCls +
        '" tabindex="0" role="button" data-c3-slot="' +
        escapeHtml(sl.code) +
        '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<span class="slot-code">' +
        escapeHtml(sl.code) +
        "</span>" +
        '<span class="badge ' +
        st.badge +
        '">' +
        st.text +
        "</span>" +
        "</div>" +
        '<span class="slot-sku">' +
        escapeHtml(sl.sku) +
        "</span>" +
        '<span class="slot-meta">Số lượng: ' +
        escapeHtml(sl.facing) +
        "</span>" +
        "</div>"
      )
    })
    .join("")

  var photoSlots = shelf.slots
    .map(function (sl) {
      var st = slotStatusLabel(sl.status)
      var isCur = sl.code === selectedSlot.code
      var cls = st.photo
      if (isCur && !cls) cls = "slot-highlight-info"
      return (
        '<div class="photo-slot ' +
        cls +
        '" style="' +
        (isCur ? "outline:2px solid #FFFFFF;" : "") +
        '">' +
        "<strong>" +
        escapeHtml(sl.code) +
        "</strong>" +
        "<span>" +
        escapeHtml(sl.sku.split(" ")[0]) +
        "</span>" +
        "</div>"
      )
    })
    .join("")

  var selStatus = slotStatusLabel(selectedSlot.status)

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<span class="meta-timestamp"><a href="#c1" class="text-info">Chuỗi Circle K</a> › ' +
    escapeHtml(store.name) +
    " › " +
    escapeHtml(shelf.name) +
    "</span>" +
    "</div>" +
    '<div class="toolbar-group">' +
    '<label for="c3StoreSelect" class="form-label" style="margin:0;">Cửa hàng:</label>' +
    '<select id="c3StoreSelect" class="form-control">' +
    storeOptions +
    "</select>" +
    "</div>" +
    "</div>" +
    '<div class="kpi-grid-3">' +
    '<div class="kpi-card">' +
    '<span class="kpi-label">OSA cửa hàng</span>' +
    '<span class="kpi-value">' +
    store.osa.toFixed(1).replace(".", ",") +
    "%</span>" +
    '<span class="kpi-delta ' +
    (store.osa >= state.targets.osa ? "text-success" : "text-danger") +
    '">' +
    (store.osa >= state.targets.osa ? "Đạt chỉ tiêu" : "Dưới chỉ tiêu") +
    "</span>" +
    "</div>" +
    '<div class="kpi-card">' +
    '<span class="kpi-label">Độ phủ cửa hàng</span>' +
    '<span class="kpi-value">' +
    store.coverage.toFixed(1).replace(".", ",") +
    "%</span>" +
    '<span class="kpi-delta ' +
    (store.coverage >= state.targets.coverage ? "text-success" : "text-warning") +
    '">' +
    (store.coverage >= state.targets.coverage ? "Đạt độ phủ" : "Thiếu độ phủ") +
    "</span>" +
    "</div>" +
    '<div class="kpi-card">' +
    '<span class="kpi-label">Điểm tin cậy</span>' +
    '<span class="kpi-value">' +
    store.trust +
    "/100</span>" +
    '<span class="kpi-delta ' +
    (store.trust >= 80 ? "text-success" : "text-warning") +
    '">Bác bỏ ' +
    store.dismissal +
    "% · Bỏ sót " +
    store.missed +
    " ca</span>" +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Danh sách kệ · ' +
    escapeHtml(store.name) +
    " (chọn 1 kệ để xem lưới 3x4)</h2>" +
    '<span class="badge badge-muted">Chế độ chỉ đọc (Chain Manager)</span>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Tên kệ</th>" +
    "<th>Nhóm hàng</th>" +
    "<th>OSA</th>" +
    "<th>Độ phủ</th>" +
    "<th>Ô lỗi</th>" +
    "<th>Ảnh gần nhất</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    shelfRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    '<div class="grid-main-aside">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Lưới ô 3x4 · ' +
    escapeHtml(shelf.name) +
    "</h2>" +
    '<span class="meta-timestamp">Bấm vào ô để xem ảnh &amp; SKU kỳ vọng</span>' +
    "</div>" +
    '<div class="card-body">' +
    '<div class="slot-grid-3x4">' +
    gridTiles +
    "</div>" +
    "</div>" +
    "</div>" +
    '<aside class="drawer-panel" aria-label="Chi tiết ô kệ">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;">' +
    '<strong style="color:#FFFFFF;font-size:15px;font-weight:500;">' +
    escapeHtml(shelf.name) +
    " · " +
    escapeHtml(selectedSlot.code) +
    "</strong>" +
    '<span class="badge ' +
    selStatus.badge +
    '">' +
    selStatus.text +
    "</span>" +
    "</div>" +
    '<div class="shelf-photo-mock">' +
    '<div class="shelf-photo-header">' +
    "<span>Ảnh chụp " +
    escapeHtml(selectedSlot.time) +
    " · 12/03</span>" +
    "<span>" +
    escapeHtml(store.name) +
    "</span>" +
    "</div>" +
    '<div class="shelf-photo-grid">' +
    photoSlots +
    "</div>" +
    "</div>" +
    '<div class="kv-list">' +
    '<div class="kv-row"><span class="kv-key">Cửa hàng</span><span class="kv-val">' +
    escapeHtml(store.name) +
    "</span></div>" +
    '<div class="kv-row"><span class="kv-key">Vị trí ô</span><span class="kv-val">' +
    escapeHtml(selectedSlot.code) +
    "</span></div>" +
    '<div class="kv-row"><span class="kv-key">SKU kỳ vọng</span><span class="kv-val">' +
    escapeHtml(selectedSlot.sku) +
    "</span></div>" +
    '<div class="kv-row"><span class="kv-key">Số lượng hiện tại / chuẩn</span><span class="kv-val">' +
    escapeHtml(selectedSlot.facing) +
    "</span></div>" +
    '<div class="kv-row"><span class="kv-key">Trạng thái</span><span class="kv-val">' +
    selStatus.text +
    "</span></div>" +
    "</div>" +
    "</aside>" +
    "</div>"
  )
}

// --- C4: Kiểm tra đột xuất ---
function renderC4() {
  var tabSendActive = state.c4Tab === "send"
  var bodyHtml = ""

  if (tabSendActive) {
    var storeCheckboxes = state.stores
      .map(function (st) {
        var checked = state.c4SelectedStores.indexOf(st.id) !== -1
        return (
          '<label class="checkbox-row">' +
          '<span class="checkbox-row-left">' +
          '<input type="checkbox" class="c4-store-checkbox" value="' +
          escapeHtml(st.id) +
          '"' +
          (checked ? " checked" : "") +
          " />" +
          "<span>" +
          escapeHtml(st.name) +
          "</span>" +
          "</span>" +
          '<span class="meta-timestamp">Độ phủ ' +
          st.coverage.toFixed(1).replace(".", ",") +
          "%</span>" +
          "</label>"
        )
      })
      .join("")

    var historyRows = state.spotAuditHistory
      .map(function (h) {
        return (
          "<tr>" +
          '<td><strong style="color:#FFFFFF;font-weight:500;">' +
          escapeHtml(h.store) +
          "</strong></td>" +
          "<td>" +
          escapeHtml(h.shelf) +
          "</td>" +
          "<td>" +
          escapeHtml(h.timeSlot) +
          "</td>" +
          "<td>" +
          escapeHtml(h.deadline) +
          "</td>" +
          '<td><span class="badge ' +
          h.badge +
          '">' +
          escapeHtml(h.status) +
          "</span></td>" +
          "</tr>"
        )
      })
      .join("")

    bodyHtml =
      '<div class="grid-2">' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<h2 class="card-title">Gửi yêu cầu kiểm tra đột xuất</h2>' +
      '<span class="meta-timestamp">Không báo trước · countdown tại cửa hàng</span>' +
      "</div>" +
      '<div class="card-body">' +
      '<form id="c4SendForm" style="display:flex;flex-direction:column;gap:14px;">' +
      '<div class="form-group">' +
      '<span class="form-label">Chọn cửa hàng</span>' +
      '<div class="checkbox-list">' +
      storeCheckboxes +
      "</div>" +
      "</div>" +
      '<div class="form-row-2">' +
      '<div class="form-group">' +
      '<label for="c4ShelfSelect" class="form-label">Chọn kệ</label>' +
      '<select id="c4ShelfSelect" class="form-control">' +
      '<option value="Kệ 1 (mát)"' +
      (state.c4Shelf === "Kệ 1 (mát)" ? " selected" : "") +
      ">Kệ 1 (mát)</option>" +
      '<option value="Kệ 2 (khô)"' +
      (state.c4Shelf === "Kệ 2 (khô)" ? " selected" : "") +
      ">Kệ 2 (khô)</option>" +
      '<option value="Kệ 3 (mát)"' +
      (state.c4Shelf === "Kệ 3 (mát)" ? " selected" : "") +
      ">Kệ 3 (mát)</option>" +
      '<option value="Tất cả kệ"' +
      (state.c4Shelf === "Tất cả kệ" ? " selected" : "") +
      ">Tất cả kệ</option>" +
      "</select>" +
      "</div>" +
      '<div class="form-group">' +
      '<label for="c4TimeSlotSelect" class="form-label">Khung giờ</label>' +
      '<select id="c4TimeSlotSelect" class="form-control">' +
      '<option value="09:30–11:30"' +
      (state.c4TimeSlot === "09:30–11:30" ? " selected" : "") +
      ">09:30–11:30</option>" +
      '<option value="11:30–13:00 (Cao điểm)"' +
      (state.c4TimeSlot === "11:30–13:00 (Cao điểm)" ? " selected" : "") +
      ">11:30–13:00 (Cao điểm)</option>" +
      '<option value="14:00–16:00"' +
      (state.c4TimeSlot === "14:00–16:00" ? " selected" : "") +
      ">14:00–16:00</option>" +
      '<option value="17:00–19:00 (Cao điểm)"' +
      (state.c4TimeSlot === "17:00–19:00 (Cao điểm)" ? " selected" : "") +
      ">17:00–19:00 (Cao điểm)</option>" +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="form-group">' +
      '<label for="c4DeadlineInput" class="form-label">Hạn hoàn thành</label>' +
      '<input type="datetime-local" id="c4DeadlineInput" class="form-control" value="' +
      escapeHtml(state.c4Deadline) +
      '" required />' +
      "</div>" +
      '<div class="form-group">' +
      '<label for="c4NoteInput" class="form-label">Ghi chú</label>' +
      '<textarea id="c4NoteInput" class="form-control form-textarea" rows="2" placeholder="Ví dụ: Kiểm tra châm hàng Sting 330ml đầu giờ chiều...">' +
      escapeHtml(state.c4Note) +
      "</textarea>" +
      "</div>" +
      '<div style="display:flex;justify-content:flex-end;">' +
      '<button type="submit" class="btn-primary">Gửi kiểm tra đột xuất</button>' +
      "</div>" +
      "</form>" +
      "</div>" +
      "</div>" +
      '<div class="card">' +
      '<div class="card-header">' +
      '<h2 class="card-title">Lịch sử kiểm tra đột xuất hôm nay (12/03)</h2>' +
      '<span class="badge badge-info">' +
      state.spotAuditHistory.length +
      " lượt</span>" +
      "</div>" +
      '<div class="card-body card-body-flush">' +
      '<table class="table">' +
      "<thead>" +
      "<tr>" +
      "<th>Cửa hàng</th>" +
      "<th>Kệ</th>" +
      "<th>Khung giờ</th>" +
      "<th>Hạn</th>" +
      "<th>Trạng thái</th>" +
      "</tr>" +
      "</thead>" +
      "<tbody>" +
      historyRows +
      "</tbody>" +
      "</table>" +
      "</div>" +
      "</div>" +
      "</div>"
  } else {
    var chipsHtml = state.randomConfig.peakWindows
      .map(function (win) {
        return (
          '<span class="chip">' +
          "<span>" +
          escapeHtml(win) +
          "</span>" +
          '<button type="button" class="chip-remove" data-remove-peak="' +
          escapeHtml(win) +
          '" aria-label="Xóa khung giờ">×</button>' +
          "</span>"
        )
      })
      .join("")

    bodyHtml =
      '<div class="card">' +
      '<div class="card-header">' +
      '<h2 class="card-title">Cấu hình chụp ngẫu nhiên toàn chuỗi</h2>' +
      '<span class="meta-timestamp">Áp dụng cho cả 3 cửa hàng Circle K</span>' +
      "</div>" +
      '<div class="card-body">' +
      '<form id="c4ConfigForm" style="display:flex;flex-direction:column;gap:16px;max-width:680px;">' +
      '<div class="form-row-2">' +
      '<div class="form-group">' +
      '<label for="cfgOpenHour" class="form-label">Giờ bắt đầu hoạt động</label>' +
      '<input type="text" id="cfgOpenHour" class="form-control" value="' +
      escapeHtml(state.randomConfig.openHour) +
      '" required />' +
      "</div>" +
      '<div class="form-group">' +
      '<label for="cfgCloseHour" class="form-label">Giờ kết thúc hoạt động</label>' +
      '<input type="text" id="cfgCloseHour" class="form-control" value="' +
      escapeHtml(state.randomConfig.closeHour) +
      '" required />' +
      "</div>" +
      "</div>" +
      '<div class="form-group">' +
      '<span class="form-label">Khung giờ cao điểm cần tránh</span>' +
      '<div class="chip-list">' +
      chipsHtml +
      '<button type="button" class="btn-outline btn-sm" id="addPeakBtn">+ Thêm</button>' +
      "</div>" +
      "</div>" +
      '<div class="form-row-2">' +
      '<div class="form-group">' +
      '<label for="cfgPhotosPerWeek" class="form-label">Số ảnh / tuần mỗi cửa hàng</label>' +
      '<input type="number" min="1" max="30" id="cfgPhotosPerWeek" class="form-control" value="' +
      state.randomConfig.photosPerWeek +
      '" required />' +
      "</div>" +
      '<div class="form-group">' +
      '<label for="cfgMinDuration" class="form-label">Thời lượng tối thiểu (phút)</label>' +
      '<input type="number" min="30" max="180" step="15" id="cfgMinDuration" class="form-control" value="' +
      state.randomConfig.minDuration +
      '" required />' +
      "</div>" +
      "</div>" +
      '<div style="display:flex;justify-content:flex-start;">' +
      '<button type="submit" class="btn-primary">Lưu cấu hình</button>' +
      "</div>" +
      "</form>" +
      "</div>" +
      "</div>"
  }

  return (
    '<div class="tab-bar">' +
    '<button type="button" class="tab-btn' +
    (tabSendActive ? " active" : "") +
    '" data-c4-tab="send">Gửi kiểm tra đột xuất</button>' +
    '<button type="button" class="tab-btn' +
    (!tabSendActive ? " active" : "") +
    '" data-c4-tab="config">Cấu hình chụp ngẫu nhiên</button>' +
    "</div>" +
    bodyHtml
  )
}

// --- C5: Kiểm soát chất lượng ---
function renderC5() {
  var threshold = state.targets.dismissal
  var dismissRows = state.stores
    .map(function (st) {
      var over = st.dismissal > threshold
      return (
        '<tr class="' +
        (over ? "row-warning" : "") +
        '">' +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(st.name) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(st.dismissCount) +
        "</td>" +
        "<td>" +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<span style="font-weight:500;color:' +
        (over ? "var(--warning)" : "#FFFFFF") +
        ';">' +
        st.dismissal +
        "%</span>" +
        (over
          ? '<span class="badge badge-danger">Vượt ngưỡng ' + threshold + "%</span>"
          : '<span class="badge badge-success">Đạt</span>') +
        "</div>" +
        "</td>" +
        "<td>" +
        escapeHtml(st.dismissReason) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  var crossRows = state.crossCheckPhotos
    .map(function (p) {
      var isMismatch = p.verdict === "Lệch"
      var miniCells = p.thumbPattern
        .map(function (c) {
          return '<div class="mini-photo-cell ' + c + '"></div>'
        })
        .join("")

      return (
        "<tr>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(p.store) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(p.slot) +
        ' <span class="text-muted">(' +
        escapeHtml(p.sku) +
        ")</span></td>" +
        '<td><div class="mini-photo-thumb" title="Ảnh kệ thu nhỏ">' +
        miniCells +
        "</div></td>" +
        "<td>" +
        '<span class="badge ' +
        (isMismatch ? "badge-danger" : "badge-success") +
        '">' +
        escapeHtml(p.verdict) +
        "</span>" +
        "</td>" +
        "<td>" +
        (isMismatch
          ? '<span class="meta-timestamp">Đã đánh dấu lệch</span>'
          : '<button type="button" class="btn-outline btn-outline-danger btn-sm" data-mark-mismatch="' +
            escapeHtml(p.id) +
            '">Đánh dấu lệch</button>') +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  var trustCards = state.stores
    .map(function (st) {
      return (
        '<div style="display:flex;flex-direction:column;gap:6px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(st.name) +
        "</strong>" +
        '<span class="badge ' +
        trustBadgeClass(st.trust) +
        '">' +
        st.trust +
        "/100</span>" +
        "</div>" +
        '<div class="progress-track"><div class="progress-fill ' +
        trustProgressClass(st.trust) +
        '" style="width:' +
        st.trust +
        '%;"></div></div>' +
        '<span class="meta-timestamp">Tỷ lệ bỏ qua ' +
        st.dismissal +
        "% · Ca bỏ sót " +
        st.missed +
        "/tuần</span>" +
        "</div>"
      )
    })
    .join("")

  var sum = state.crossCheckSummary

  return (
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Tỷ lệ bác bỏ cảnh báo theo cửa hàng (ngưỡng ' +
    threshold +
    "%)</h2>" +
    '<span class="badge badge-warning">Circle K Thủ Đức vượt ngưỡng</span>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Cửa hàng</th>" +
    "<th>Bác bỏ / Tổng</th>" +
    "<th>Tỷ lệ</th>" +
    "<th>Lý do phổ biến</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    dismissRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    '<div class="grid-main-aside">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Chấm chéo chất lượng ảnh tuần này</h2>' +
    '<div class="toolbar-group">' +
    '<span class="badge badge-info">' +
    sum.total +
    " ảnh</span>" +
    '<span class="badge badge-success" id="c5MatchCount">' +
    sum.match +
    " ảnh khớp</span>" +
    '<span class="badge badge-danger" id="c5MismatchCount">' +
    sum.mismatch +
    " ảnh lệch</span>" +
    "</div>" +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Cửa hàng</th>" +
    "<th>Ô</th>" +
    "<th>Ảnh kệ</th>" +
    "<th>Verdict</th>" +
    "<th>Thao tác</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    crossRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Điểm tin cậy 3 cửa hàng</h2>' +
    '<span class="meta-timestamp">Thang 0–100</span>' +
    "</div>" +
    '<div class="card-body" style="display:flex;flex-direction:column;gap:16px;">' +
    trustCards +
    "</div>" +
    "</div>" +
    "</div>"
  )
}
