// Mock UI RetailEye — admin — màn hình phần 1.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- Render Screens ---
function renderA1() {
  var isStores = state.a1Tab === "stores"
  var actionBtn = isStores
    ? '<button type="button" class="btn-primary" id="openAddStoreBtn">+ Thêm cửa hàng</button>'
    : '<button type="button" class="btn-primary" id="openAddUserBtn">+ Thêm người dùng</button>'

  var toolbar =
    '<div class="screen-toolbar">' +
    '  <div class="tabs-bar" role="tablist">' +
    '    <button type="button" class="tab-btn' +
    (isStores ? " active" : "") +
    '" data-a1-tab="stores" role="tab" aria-selected="' +
    isStores +
    '">Cửa hàng (' +
    state.stores.length +
    ")</button>" +
    '    <button type="button" class="tab-btn' +
    (!isStores ? " active" : "") +
    '" data-a1-tab="users" role="tab" aria-selected="' +
    !isStores +
    '">Người dùng (' +
    state.users.length +
    ")</button>" +
    "  </div>" +
    '  <div class="toolbar-group">' +
    (!isStores
      ? '<select id="roleFilterSelect" class="form-control" aria-label="Lọc theo vai trò">' +
        '  <option value="Tất cả"' +
        (state.roleFilter === "Tất cả" ? " selected" : "") +
        ">Tất cả vai trò</option>" +
        '  <option value="Store Staff"' +
        (state.roleFilter === "Store Staff" ? " selected" : "") +
        ">Store Staff</option>" +
        '  <option value="Store Manager"' +
        (state.roleFilter === "Store Manager" ? " selected" : "") +
        ">Store Manager</option>" +
        '  <option value="Chain Manager"' +
        (state.roleFilter === "Chain Manager" ? " selected" : "") +
        ">Chain Manager</option>" +
        '  <option value="System Admin"' +
        (state.roleFilter === "System Admin" ? " selected" : "") +
        ">System Admin</option>" +
        "</select>"
      : "") +
    actionBtn +
    "  </div>" +
    "</div>"

  if (isStores) {
    var filteredStores = state.stores.filter(function (s) {
      return matchesSearch([s.code, s.name, s.address, s.status])
    })
    var storeRows = filteredStores
      .map(function (s) {
        return (
          "<tr>" +
          "  <td><strong>" +
          escapeHtml(s.code) +
          "</strong></td>" +
          "  <td>" +
          escapeHtml(s.name) +
          "</td>" +
          "  <td>" +
          escapeHtml(s.address) +
          "</td>" +
          "  <td>" +
          escapeHtml(s.shelvesCount) +
          "</td>" +
          "  <td>" +
          statusBadge(s.status) +
          "</td>" +
          "</tr>"
        )
      })
      .join("")

    return (
      toolbar +
      '<div class="card">' +
      '  <div class="card-header"><h2 class="card-title">Danh sách cửa hàng</h2><span class="meta-timestamp">' +
      filteredStores.length +
      " cửa hàng</span></div>" +
      '  <div class="card-body card-body-flush">' +
      '    <table class="table">' +
      "      <thead><tr><th>Mã</th><th>Tên</th><th>Địa chỉ</th><th>Số kệ</th><th>Trạng thái</th></tr></thead>" +
      "      <tbody>" +
      (storeRows || '<tr><td colspan="5" class="empty-state">Không có cửa hàng phù hợp</td></tr>') +
      "</tbody>" +
      "    </table>" +
      "  </div>" +
      "</div>"
    )
  }

  var filteredUsers = state.users.filter(function (u) {
    var roleMatch = state.roleFilter === "Tất cả" || u.role === state.roleFilter
    return roleMatch && matchesSearch([u.name, u.email, u.role, u.store])
  })

  var userRows = filteredUsers
    .map(function (u) {
      return (
        "<tr>" +
        "  <td><strong>" +
        escapeHtml(u.name) +
        "</strong></td>" +
        "  <td>" +
        escapeHtml(u.email) +
        "</td>" +
        "  <td>" +
        roleBadge(u.role) +
        "</td>" +
        "  <td>" +
        escapeHtml(u.store) +
        "</td>" +
        "  <td>" +
        statusBadge(u.status) +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    toolbar +
    '<div class="card">' +
    '  <div class="card-header"><h2 class="card-title">Danh sách người dùng</h2><span class="meta-timestamp">' +
    filteredUsers.length +
    " tài khoản</span></div>" +
    '  <div class="card-body card-body-flush">' +
    '    <table class="table">' +
    "      <thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Cửa hàng</th><th>Trạng thái</th></tr></thead>" +
    "      <tbody>" +
    (userRows || '<tr><td colspan="5" class="empty-state">Không có người dùng phù hợp</td></tr>') +
    "</tbody>" +
    "    </table>" +
    "  </div>" +
    "</div>"
  )
}

function renderA2() {
  var filteredShelves = state.shelves.filter(function (sh) {
    return matchesSearch([sh.code, sh.store, sh.type, sh.qrStatus])
  })

  var rows = filteredShelves
    .map(function (sh) {
      var qrCell =
        '<div class="inline-actions">' +
        (sh.qrStatus === "Chưa in" ? statusBadge("Chưa in") : statusBadge("Đã in")) +
        '  <button type="button" class="btn-outline btn-sm" data-print-qr="' +
        escapeHtml(sh.code) +
        '">In QR</button>' +
        "</div>"

      return (
        "<tr>" +
        "  <td><strong>" +
        escapeHtml(sh.code) +
        "</strong></td>" +
        "  <td>" +
        escapeHtml(sh.store) +
        "</td>" +
        "  <td>" +
        escapeHtml(sh.type) +
        "</td>" +
        "  <td>" +
        escapeHtml(sh.slots) +
        "</td>" +
        "  <td>" +
        qrCell +
        "</td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '  <span class="meta-timestamp">Đăng ký kệ trước khi dán mã QR lên kệ</span>' +
    '  <button type="button" class="btn-primary" id="openAddShelfBtn">+ Thêm kệ</button>' +
    "</div>" +
    '<div class="card">' +
    '  <div class="card-header"><h2 class="card-title">Danh sách kệ &amp; mã QR</h2><span class="meta-timestamp">' +
    filteredShelves.length +
    " kệ</span></div>" +
    '  <div class="card-body card-body-flush">' +
    '    <table class="table">' +
    "      <thead><tr><th>Mã kệ</th><th>Cửa hàng</th><th>Loại</th><th>Số ô</th><th>QR</th></tr></thead>" +
    "      <tbody>" +
    (rows || '<tr><td colspan="5" class="empty-state">Không có kệ phù hợp</td></tr>') +
    "</tbody>" +
    "    </table>" +
    "  </div>" +
    "</div>"
  )
}

function renderA3() {
  var filteredSkus = state.skus.filter(function (sku) {
    return matchesSearch([sku.code, sku.barcode, sku.name, sku.group, sku.volume])
  })

  var rows = filteredSkus
    .map(function (sku) {
      return (
        "<tr>" +
        '  <td><div class="sku-thumb" style="background-color:' +
        escapeHtml(sku.color) +
        '">' +
        escapeHtml(sku.abbr) +
        "</div></td>" +
        "  <td><strong>" +
        escapeHtml(sku.code) +
        "</strong></td>" +
        "  <td>" +
        escapeHtml(sku.barcode || "—") +
        "</td>" +
        "  <td>" +
        escapeHtml(sku.name) +
        "</td>" +
        "  <td>" +
        escapeHtml(sku.group) +
        "</td>" +
        "  <td>" +
        escapeHtml(sku.volume) +
        "</td>" +
        "  <td>" +
        (sku.hasPhoto
          ? '<span class="badge badge-success">Đã có ảnh</span>'
          : '<span class="badge badge-muted">Thiếu ảnh</span>') +
        "</td>" +
        '  <td><div class="inline-actions">' +
        '<button type="button" class="btn-outline btn-sm" data-edit-sku="' +
        escapeHtml(sku.code) +
        '">Sửa</button>' +
        '<button type="button" class="btn-outline btn-sm" data-del-sku="' +
        escapeHtml(sku.code) +
        '">Xoá</button>' +
        "</div></td>" +
        "</tr>"
      )
    })
    .join("")

  return (
    '<div class="screen-toolbar">' +
    '  <span class="meta-timestamp">Barcode EAN-13 để đối chiếu với POS · ảnh mẫu để AI nhận diện</span>' +
    '  <div class="toolbar-group">' +
    '    <input type="file" id="skuImportInput" accept=".csv,text/csv" hidden />' +
    '    <button type="button" class="btn-outline" id="importSkuBtn">Import CSV</button>' +
    '    <button type="button" class="btn-primary" id="openAddSkuBtn">+ Thêm SKU</button>' +
    "  </div>" +
    "</div>" +
    '<div class="card">' +
    '  <div class="card-header"><h2 class="card-title">Danh mục SKU</h2><span class="meta-timestamp">' +
    filteredSkus.length +
    " SKU</span></div>" +
    '  <div class="card-body card-body-flush">' +
    '    <table class="table">' +
    "      <thead><tr><th>Ảnh mẫu</th><th>Mã</th><th>Barcode (EAN-13)</th><th>Tên</th><th>Nhóm</th><th>Dung tích</th><th>Trạng thái ảnh</th><th>Thao tác</th></tr></thead>" +
    "      <tbody>" +
    (rows || '<tr><td colspan="8" class="empty-state">Không có SKU phù hợp</td></tr>') +
    "</tbody>" +
    "    </table>" +
    "  </div>" +
    "</div>"
  )
}
