// Mock UI RetailEye — admin — màn hình phần 2.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

function renderA4() {
  var t = state.thresholds

  return (
    '<div class="card">' +
    '  <div class="card-header"><h2 class="card-title">Ngưỡng phân loại &amp; cảnh báo hệ thống</h2><span class="meta-timestamp">Áp dụng cho cảnh báo mới</span></div>' +
    '  <div class="card-body">' +
    '    <form id="thresholdForm" novalidate>' +
    '      <div class="threshold-grid">' +
    '        <div class="form-group">' +
    '          <label for="thMinFacings" class="form-label">Số lượng tối thiểu</label>' +
    '          <input type="number" id="thMinFacings" class="form-control" min="1" max="20" value="' +
    escapeHtml(t.minFacings) +
    '" required />' +
    '          <span class="threshold-hint">Số lượng tối thiểu/ô (1–20)</span>' +
    "        </div>" +
    '        <div class="form-group">' +
    '          <label for="thConfidence" class="form-label">Độ tin cậy tối thiểu (%)</label>' +
    '          <input type="number" id="thConfidence" class="form-control" min="50" max="99" value="' +
    escapeHtml(t.minConfidence) +
    '" required />' +
    '          <span class="threshold-hint">Ngưỡng AI tự tin (50–99%)</span>' +
    "        </div>" +
    '        <div class="form-group">' +
    '          <label for="thDismissal" class="form-label">Tỷ lệ bỏ qua (%)</label>' +
    '          <input type="number" id="thDismissal" class="form-control" min="1" max="50" value="' +
    escapeHtml(t.maxDismissal) +
    '" required />' +
    '          <span class="threshold-hint">Ngưỡng cảnh báo tỷ lệ bỏ qua (1–50%)</span>' +
    "        </div>" +
    '        <div class="form-group">' +
    '          <label for="thCoverage" class="form-label">Độ phủ mục tiêu (%)</label>' +
    '          <input type="number" id="thCoverage" class="form-control" min="50" max="100" value="' +
    escapeHtml(t.targetCoverage) +
    '" required />' +
    '          <span class="threshold-hint">Độ phủ chụp ảnh toàn chuỗi (50–100%)</span>' +
    "        </div>" +
    "      </div>" +
    '      <p class="form-error" id="thError" role="alert" hidden></p>' +
    '      <div class="toolbar-group" style="margin-top: 16px; justify-content: flex-end;">' +
    '        <button type="submit" class="btn-primary" id="saveThresholdsBtn">Lưu ngưỡng</button>' +
    "      </div>" +
    "    </form>" +
    "  </div>" +
    "</div>"
  )
}

function renderA5() {
  var filteredLogs = state.auditLogs.filter(function (log) {
    return matchesSearch([log.time, log.actor, log.action])
  })

  var logRows = filteredLogs
    .map(function (log) {
      return (
        "<tr>" +
        "  <td>" +
        escapeHtml(log.time) +
        "</td>" +
        "  <td><strong>" +
        escapeHtml(log.actor) +
        "</strong></td>" +
        "  <td>" +
        escapeHtml(log.action) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="card">' +
    '  <div class="card-header"><h2 class="card-title">Nhật ký thao tác</h2><span class="meta-timestamp">' +
    filteredLogs.length +
    " bản ghi</span></div>" +
    '  <div class="card-body card-body-flush">' +
    '    <table class="table">' +
    "      <thead><tr><th>Thời gian</th><th>Người</th><th>Hành động</th></tr></thead>" +
    "      <tbody>" +
    (logRows || '<tr><td colspan="3" class="empty-state">Không có nhật ký phù hợp</td></tr>') +
    "</tbody>" +
    "    </table>" +
    "  </div>" +
    "</div>"
  )
}
