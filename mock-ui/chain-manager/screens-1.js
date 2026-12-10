// Mock UI RetailEye — chain-manager — màn hình phần 1.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- C1: So sánh chuỗi ---
function renderC1() {
  var stores = getVisibleStores()
  var target = state.targets

  var storeRows = stores
    .map(function (st) {
      var osaPass = st.osa >= target.osa
      var covPass = st.coverage >= target.coverage
      var disPass = st.dismissal <= target.dismissal
      var missPass = st.missed <= target.missedPerWeek

      var osaChip = osaPass
        ? '<span class="badge badge-success">Đạt</span>'
        : '<span class="badge badge-danger">Dưới chỉ tiêu</span>'
      var covChip = covPass
        ? '<span class="badge badge-success">Đạt</span>'
        : '<span class="badge badge-warning">Dưới chỉ tiêu</span>'
      var disChip = disPass
        ? '<span class="badge badge-muted">Đạt</span>'
        : '<span class="badge badge-danger">Vượt ngưỡng</span>'

      return (
        '<tr class="clickable" tabindex="0" role="button" data-open-store="' +
        escapeHtml(st.id) +
        '">' +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(st.name) +
        "</strong></td>" +
        "<td>" +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<span style="color:#FFFFFF;font-weight:500;">' +
        st.osa.toFixed(1).replace(".", ",") +
        "%</span>" +
        osaChip +
        "</div>" +
        "</td>" +
        "<td>" +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        "<span>" +
        st.coverage.toFixed(1).replace(".", ",") +
        "%</span>" +
        covChip +
        "</div>" +
        "</td>" +
        "<td>" +
        st.missed +
        (missPass
          ? ' <span class="text-muted">(Đạt)</span>'
          : ' <span class="text-danger">(Vượt)</span>') +
        "</td>" +
        "<td>" +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        "<span>" +
        st.dismissal +
        "%</span>" +
        disChip +
        "</div>" +
        "</td>" +
        "<td>" +
        '<button type="button" class="badge ' +
        trustBadgeClass(st.trust) +
        '" data-trust-store="' +
        escapeHtml(st.id) +
        '" style="cursor:pointer;">' +
        st.trust +
        "/100" +
        "</button>" +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  if (!storeRows) {
    storeRows =
      '<tr><td colspan="6" class="empty-state">Không có cửa hàng phù hợp bộ lọc.</td></tr>'
  }

  var targetTopPx = Math.max(0, Math.min(100, target.osa))
  var barsHtml = state.osa4Weeks
    .map(function (w) {
      var h = Math.round((w.val / 100) * 145)
      var cls = w.current ? "today" : w.val < target.osa ? "below-target" : ""
      return (
        '<div class="bar-col">' +
        '<span class="bar-value">' +
        w.val.toFixed(1).replace(".", ",") +
        "%</span>" +
        '<div class="bar-rect ' +
        cls +
        '" style="height:' +
        h +
        'px;"></div>' +
        '<span class="bar-label">' +
        escapeHtml(w.label) +
        "</span>" +
        "</div>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<span class="badge badge-info">Hôm nay: 12/03</span>' +
    '<span class="meta-timestamp">Chỉ tiêu: OSA ≥ ' +
    target.osa +
    "% · Độ phủ ≥ " +
    target.coverage +
    "% · Ca bỏ sót ≤ " +
    target.missedPerWeek +
    "/tuần · Tỷ lệ bỏ qua ≤ " +
    target.dismissal +
    "%</span>" +
    "</div>" +
    '<span class="meta-timestamp">Dữ liệu chuỗi Circle K · 3 cửa hàng</span>' +
    "</div>" +
    '<div class="kpi-grid">' +
    '<div class="kpi-card">' +
    '<span class="kpi-label">OSA trung bình chuỗi</span>' +
    '<span class="kpi-value">90,9%</span>' +
    '<span class="kpi-delta text-success">Đạt chỉ tiêu (≥ ' +
    target.osa +
    "%)</span>" +
    "</div>" +
    '<div class="kpi-card">' +
    '<span class="kpi-label">Độ phủ trung bình</span>' +
    '<span class="kpi-value">85,0%</span>' +
    '<span class="kpi-delta text-info">Đo tách riêng khỏi OSA</span>' +
    "</div>" +
    '<div class="kpi-card">' +
    '<span class="kpi-label">Ca bỏ sót / tuần</span>' +
    '<span class="kpi-value">1</span>' +
    '<span class="kpi-delta text-muted">1 ca/cửa hàng/tuần (Tổng 3)</span>' +
    "</div>" +
    '<div class="kpi-card">' +
    '<span class="kpi-label">Tỷ lệ bác bỏ TB</span>' +
    '<span class="kpi-value">11,7%</span>' +
    '<span class="kpi-delta text-warning">Thủ Đức cao (22%)</span>' +
    "</div>" +
    "</div>" +
    '<div class="info-banner">' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;color:var(--info);" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10" />' +
    '<line x1="12" y1="16" x2="12" y2="12" />' +
    '<line x1="12" y1="8" x2="12.01" y2="8" />' +
    "</svg>" +
    "<span><strong>Lưu ý Độ phủ tách khỏi OSA:</strong> Cột <em>OSA</em> chỉ tính trên các ô đã chụp/đọc được, còn cột <em>Độ phủ</em> đo tỷ lệ ô được chụp trên tổng số ô. Ví dụ Circle K Thủ Đức đạt OSA 90,8% nhưng Độ phủ mới 78,6% — cần kiểm tra độ phủ chụp trước khi kết luận đủ hàng.</span>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">So sánh 3 cửa hàng (bấm vào dòng để xem chi tiết cửa hàng)</h2>' +
    '<span class="meta-timestamp">Bấm điểm Trust để xem 3 thành phần</span>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Cửa hàng</th>" +
    "<th>OSA</th>" +
    "<th>Độ phủ</th>" +
    "<th>Ca bỏ sót/tuần</th>" +
    "<th>Tỷ lệ bỏ qua</th>" +
    "<th>Điểm tin cậy</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    storeRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    '<div class="grid-2">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Xu hướng OSA chuỗi 4 tuần gần nhất</h2>' +
    '<span class="badge badge-warning">Chỉ tiêu ' +
    target.osa +
    "%</span>" +
    "</div>" +
    '<div class="card-body">' +
    '<div class="bar-chart-wrap">' +
    '<div class="chart-target-line" style="bottom:calc(28px + 145px * ' +
    (targetTopPx / 100).toFixed(2) +
    ');">' +
    '<span class="chart-target-tag">Chỉ tiêu ' +
    target.osa +
    "%</span>" +
    "</div>" +
    barsHtml +
    "</div>" +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Thiết lập chỉ tiêu chuỗi (CM-04)</h2>' +
    '<span class="meta-timestamp">Áp dụng cho toàn chuỗi</span>' +
    "</div>" +
    '<div class="card-body">' +
    '<form id="c1TargetForm">' +
    '<div class="target-form-grid">' +
    '<div class="form-group">' +
    '<label for="targetOsaInput" class="form-label">OSA tối thiểu (%)</label>' +
    '<input type="number" step="0.1" min="50" max="100" id="targetOsaInput" class="form-control" value="' +
    target.osa +
    '" required />' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="targetCovInput" class="form-label">Độ phủ tối thiểu (%)</label>' +
    '<input type="number" step="0.1" min="50" max="100" id="targetCovInput" class="form-control" value="' +
    target.coverage +
    '" required />' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="targetDisInput" class="form-label">Tỷ lệ bỏ qua tối đa (%)</label>' +
    '<input type="number" step="1" min="1" max="50" id="targetDisInput" class="form-control" value="' +
    target.dismissal +
    '" required />' +
    "</div>" +
    '<button type="submit" class="btn-primary">Lưu chỉ tiêu</button>' +
    "</div>" +
    "</form>" +
    '<p class="text-muted" style="margin:14px 0 0;font-size:12px;">Thay đổi chỉ tiêu sẽ cập nhật ngay trạng thái <strong>Đạt / Dưới chỉ tiêu</strong> trên bảng so sánh và đường ngưỡng ở biểu đồ OSA.</p>' +
    "</div>" +
    "</div>" +
    "</div>"
  )
}

// --- C2: Phân tích thiếu hàng ---
function renderC2() {
  var maxCount = 9
  var q = state.globalSearch.trim().toLowerCase()

  var skuList = state.topSkus.filter(function (item) {
    if (!q) return true
    return item.name.toLowerCase().indexOf(q) !== -1 || item.shelves.toLowerCase().indexOf(q) !== -1
  })

  var skuRows = skuList
    .map(function (item) {
      var pct = Math.round((item.count / maxCount) * 100)
      return (
        "<tr>" +
        '<td><span style="font-family:monospace;color:var(--text-muted);">' +
        escapeHtml(item.skuCode) +
        "</span></td>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(item.name) +
        "</strong></td>" +
        "<td>" +
        '<div class="inline-bar-wrap">' +
        '<span class="inline-bar-val">' +
        item.count +
        " lần</span>" +
        '<div class="inline-bar-track"><div class="inline-bar-fill" style="width:' +
        pct +
        '%;"></div></div>' +
        "</div>" +
        "</td>" +
        "<td>" +
        escapeHtml(item.storesAffected) +
        "</td>" +
        "<td>" +
        escapeHtml(item.shelves) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  if (!skuRows) {
    skuRows = '<tr><td colspan="5" class="empty-state">Không tìm thấy SKU phù hợp.</td></tr>'
  }

  var zoneRows = state.recurringZones
    .map(function (z) {
      return (
        "<tr>" +
        '<td><strong style="color:#FFFFFF;font-weight:500;">' +
        escapeHtml(z.zone) +
        "</strong></td>" +
        "<td>" +
        escapeHtml(z.sku) +
        "</td>" +
        '<td><span class="badge badge-danger">' +
        z.total +
        " lần</span></td>" +
        "<td>" +
        escapeHtml(z.breakdown) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  var heatCells = state.topZoneHeat
    .map(function (cell) {
      return (
        '<div class="heat-cell heat-' +
        cell.level +
        '">' +
        "<span>" +
        escapeHtml(cell.code) +
        "</span>" +
        "<strong>" +
        cell.count +
        " lần</strong>" +
        "</div>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '<div class="toolbar-group">' +
    '<span class="badge badge-info">7 ngày qua (06/03 – 12/03)</span>' +
    '<span class="meta-timestamp">Tổng hợp từ 3 cửa hàng Circle K</span>' +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Top SKU thiếu (7 ngày)</h2>' +
    '<span class="meta-timestamp">4 SKU trọng điểm · tỷ lệ theo số lần thiếu</span>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Mã SKU</th>" +
    "<th>Tên sản phẩm</th>" +
    "<th>Số lần thiếu</th>" +
    "<th>Phạm vi</th>" +
    "<th>Kệ hay thiếu</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    skuRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    '<div class="grid-main-aside">' +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Vùng kệ tái diễn</h2>' +
    '<span class="badge badge-warning">Cần xử lý nguồn hàng / planogram</span>' +
    "</div>" +
    '<div class="card-body card-body-flush">' +
    '<table class="table">' +
    "<thead>" +
    "<tr>" +
    "<th>Vùng kệ</th>" +
    "<th>SKU chính</th>" +
    "<th>Số lần</th>" +
    "<th>Phân bố theo cửa hàng</th>" +
    "</tr>" +
    "</thead>" +
    "<tbody>" +
    zoneRows +
    "</tbody>" +
    "</table>" +
    "</div>" +
    "</div>" +
    '<div class="card">' +
    '<div class="card-header">' +
    '<h2 class="card-title">Bản đồ nhiệt 3x4 · Kệ 3 (mát)</h2>' +
    '<span class="badge badge-danger">Đỉnh: H2·C2 (5 lần)</span>' +
    "</div>" +
    '<div class="card-body">' +
    '<div class="mini-heat-3x4">' +
    heatCells +
    "</div>" +
    '<div class="legend-row" style="margin-top:14px;">' +
    '<span class="legend-item"><span class="legend-dot" style="background:var(--bg-elevated);border:1px solid var(--border-subtle);"></span>0 lần</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:rgba(31,155,207,0.4);"></span>1 lần</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:rgba(204,139,55,0.5);"></span>2 lần</span>' +
    '<span class="legend-item"><span class="legend-dot" style="background:var(--danger);"></span>≥ 5 lần</span>' +
    "</div>" +
    "</div>" +
    "</div>" +
    "</div>"
  )
}
