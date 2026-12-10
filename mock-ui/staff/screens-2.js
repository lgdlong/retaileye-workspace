// Mock UI RetailEye — staff — màn hình phần 2.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

function renderS4() {
  const listView = document.getElementById("s4ListView")
  const detailView = document.getElementById("s4DetailView")
  const searchWrap = document.getElementById("s4SearchWrap")

  searchWrap.classList.toggle("hidden", !state.s4SearchOpen)

  if (state.s4SelectedAlert) {
    listView.classList.add("hidden")
    detailView.classList.remove("hidden")
    const a = state.s4SelectedAlert
    const meta = STATUS_META[a.status] || STATUS_META.empty

    document.getElementById("s4DetailShelfMount").innerHTML = buildShelfSvg({
      cells: S3_CELLS,
      interactive: false,
      showStatusOverlay: true,
      highlightPos: a.pos,
    })
    document.getElementById("s4DetailSku").textContent = a.sku + " · số lượng " + a.facing
    const badgeEl = document.getElementById("s4DetailBadge")
    badgeEl.className = "badge " + meta.badgeClass
    badgeEl.textContent = meta.label
    document.getElementById("s4DetailTime").textContent = a.duration

    document.getElementById("s4DetailHistory").innerHTML = a.history
      .map(function (h) {
        return (
          '<div class="timeline-item">' +
          '<span class="muted-text">' +
          h.time +
          "</span>" +
          '<span class="badge ' +
          h.badgeClass +
          '">' +
          h.label +
          "</span>" +
          "</div>"
        )
      })
      .join("")
    return
  }

  listView.classList.remove("hidden")
  detailView.classList.add("hidden")

  document.querySelectorAll("#screen-s4 .underline-tab").forEach(function (t) {
    t.classList.toggle("active", t.dataset.tab === state.s4Tab)
  })
  document.querySelectorAll("#s4FilterRow .filter-chip").forEach(function (c) {
    c.classList.toggle("active", c.dataset.filter === state.s4Filter)
  })

  const filtered = S4_ALERTS.filter(function (a) {
    if (a.tab !== state.s4Tab) return false
    if (state.s4Filter === "empty" && a.status !== "empty") return false
    if (state.s4Filter === "wrong_product" && a.status !== "wrong_product") return false
    if (state.s4Filter === "pending_approval" && !a.pendingApproval) return false
    if (state.s4SearchQuery) {
      const q = state.s4SearchQuery.toLowerCase()
      const hay = (a.shelf + " " + a.pos + " " + a.sku).toLowerCase()
      if (hay.indexOf(q) === -1) return false
    }
    return true
  })

  const listEl = document.getElementById("s4AlertList")
  if (filtered.length === 0) {
    listEl.innerHTML =
      '<div class="card" style="text-align:center;" class="muted-text">Không có cảnh báo phù hợp</div>'
    return
  }

  listEl.innerHTML = filtered
    .map(function (a) {
      const meta = STATUS_META[a.status] || STATUS_META.empty
      return (
        '<article class="card card-clickable alert-row" data-alert-id="' +
        a.id +
        '">' +
        '<div class="alert-thumb">' +
        buildThumbSvg(meta.color, a.status === "empty") +
        "</div>" +
        '<div class="alert-meta">' +
        '<div class="card-title">' +
        a.shelf +
        " · " +
        a.pos +
        " · " +
        a.sku +
        "</div>" +
        '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-top:4px;">' +
        '<span class="badge ' +
        meta.badgeClass +
        '">' +
        meta.label +
        "</span>" +
        '<span class="muted-text">' +
        a.time +
        "</span>" +
        (a.pendingApproval ? '<span class="badge badge-warning">Chờ duyệt</span>' : "") +
        "</div>" +
        "</div>" +
        "</article>"
      )
    })
    .join("")

  listEl.querySelectorAll("[data-alert-id]").forEach(function (row) {
    row.addEventListener("click", function () {
      const found = S4_ALERTS.find(function (x) {
        return x.id === row.dataset.alertId
      })
      if (found) {
        state.s4SelectedAlert = found
        updateChrome()
        renderS4()
        appMain.scrollTop = 0
      }
    })
  })
}

// Render S5
function renderS5() {
  document.getElementById("s5SkuName").textContent = state.s5Task.sku
  document.getElementById("s5FacingInfo").textContent = state.s5Task.facing
  document.getElementById("s5CameraMount").innerHTML = buildS5CameraSvg()
}

function renderS5Result(mode) {
  const mount = document.getElementById("s5ResultMount")
  if (mode === "pass") {
    mount.innerHTML =
      '<div class="result-panel result-panel-success">' +
      '<div class="result-title"><span style="color:#4BBF73;">✓</span> Đã hoàn thành</div>' +
      '<div class="muted-text">Task đã đóng</div>' +
      '<button id="btnS5NextCell" class="btn btn-primary btn-sm" type="button">Ô tiếp theo</button>' +
      "</div>"
    document.getElementById("btnS5NextCell").addEventListener("click", function () {
      mount.innerHTML = ""
      openRestockFor("Kệ 3", "H3·C1", "Number 1", "Số lượng 3/6 · cần châm")
      showToast("Đã chuyển sang ô H3·C1 · Number 1")
    })
  } else {
    mount.innerHTML =
      '<div class="result-panel result-panel-warning">' +
      '<div class="result-title"><span style="color:#CC8B37;">!</span> Chưa đạt chuẩn</div>' +
      '<div class="muted-text">Còn 2 ô trống ở hàng 2</div>' +
      '<button id="btnS5Retry" class="btn btn-outline btn-sm" type="button">Chụp lại</button>' +
      "</div>"
    document.getElementById("btnS5Retry").addEventListener("click", function () {
      mount.innerHTML = ""
      showToast("Sẵn sàng chụp lại after-photo")
    })
  }
}

function openRestockFor(shelf, pos, sku, facing) {
  state.s5Task = { shelf: shelf, pos: pos, sku: sku, facing: facing }
  state.s5BackTo = state.route === "s3" ? "s3" : "s4"
  document.getElementById("s5ResultMount").innerHTML = ""
  navigateTo("s5")
}

function openBackroomSheet() {
  state.backroomQty = 12
  openSheet(
    '<div class="card-title">Báo hết kho sau</div>' +
      '<div class="muted-text">' +
      (state.s5Task ? state.s5Task.sku : "Revive") +
      " · đề nghị 12</div>" +
      '<div style="display:flex; align-items:center; justify-content:space-between;">' +
      "<span>Số lượng đề nghị</span>" +
      '<div class="stepper">' +
      '<button id="qtyMinus" class="stepper-btn" type="button">−</button>' +
      '<span id="qtyVal" class="stepper-val">12</span>' +
      '<button id="qtyPlus" class="stepper-btn" type="button">+</button>' +
      "</div>" +
      "</div>" +
      '<textarea id="backroomNote" class="textarea-control" placeholder="Ghi chú thêm (tùy chọn)..."></textarea>' +
      '<div class="action-bar-2">' +
      '<button id="btnSendBackroom" class="btn btn-primary" type="button">Gửi</button>' +
      '<button id="btnCancelBackroom" class="btn btn-outline" type="button">Hủy</button>' +
      "</div>",
  )

  const qtyEl = document.getElementById("qtyVal")
  document.getElementById("qtyMinus").addEventListener("click", function () {
    if (state.backroomQty > 1) {
      state.backroomQty--
      qtyEl.textContent = String(state.backroomQty)
    }
  })
  document.getElementById("qtyPlus").addEventListener("click", function () {
    state.backroomQty++
    qtyEl.textContent = String(state.backroomQty)
  })
  document.getElementById("btnCancelBackroom").addEventListener("click", closeSheet)
  document.getElementById("btnSendBackroom").addEventListener("click", function () {
    closeSheet()
    showToast("Đã ghi nhận, chờ quản lý")
  })
}

window.addEventListener("hashchange", handleHashChange)

appBarBack.addEventListener("click", function () {
  if (state.route === "s3") {
    navigateTo("s2")
  } else if (state.route === "s4" && state.s4SelectedAlert) {
    state.s4SelectedAlert = null
    updateChrome()
    renderS4()
    appMain.scrollTop = 0
  } else if (state.route === "s5") {
    navigateTo(state.s5BackTo || "s4")
  }
})

// Enter/Space kích hoạt ô kệ đang chọn (lưới SVG)
document.addEventListener("keydown", function (e) {
  if (e.key !== "Enter" && e.key !== " ") return
  if (e.target.closest && e.target.closest("button, input, select, textarea, a")) return
  const cell = e.target.closest && e.target.closest("[data-pos]")
  if (cell) {
    e.preventDefault()
    cell.dispatchEvent(new MouseEvent("click", { bubbles: true }))
  }
})

document.getElementById("bellBtn").addEventListener("click", function () {
  openSheet(
    '<div class="card-title">Thông báo · ' +
      STORE_INFO.store +
      "</div>" +
      '<div class="card">' +
      '<div class="card-title">Ca đột xuất mới: Kệ 4</div>' +
      '<div class="muted-text">Hạn hoàn thành còn 2g15p</div>' +
      "</div>" +
      '<div class="card">' +
      '<div class="card-title">Planogram Kệ 3 đã cập nhật v3 (12/03)</div>' +
      '<div class="muted-text">Áp dụng từ ca sáng hôm nay</div>' +
      "</div>" +
      '<button id="closeBellSheet" class="btn btn-outline btn-full" type="button">Đóng</button>',
  )
  document.getElementById("closeBellSheet").addEventListener("click", closeSheet)
})

document.getElementById("avatarBtn").addEventListener("click", function () {
  openSheet(
    '<div class="card-title">' +
      STORE_INFO.staff +
      "</div>" +
      '<div class="muted-text">Cửa hàng: ' +
      STORE_INFO.store +
      " · Nhân viên ca</div>" +
      '<div class="action-bar-2">' +
      '<button id="btnLogoutDemo" class="btn btn-outline" type="button">Đăng xuất</button>' +
      '<button id="btnCloseAvatar" class="btn btn-primary" type="button">Đóng</button>' +
      "</div>",
  )
  document.getElementById("btnLogoutDemo").addEventListener("click", function () {
    closeSheet()
    showToast("Phiên làm việc vẫn giữ để demo")
  })
  document.getElementById("btnCloseAvatar").addEventListener("click", closeSheet)
})

// S1 events
document.querySelectorAll("#screen-s1 .segment-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    state.s1Seg = btn.dataset.seg
    renderS1()
  })
})

s1Fab.addEventListener("click", function () {
  state.s2Mode = "A"
  navigateTo("s2")
})

// S2 events
document.getElementById("btnSimScan").addEventListener("click", function () {
  state.s2Mode = "B"
  renderS2()
  showToast("Đã nhận diện mã QR: " + state.s2Shelf.id)
})

document.getElementById("btnManualCode").addEventListener("click", function () {
  openSheet(
    '<div class="card-title">Nhập mã kệ</div>' +
      '<div class="muted-text">Dùng khi mã QR bị mờ hoặc rách</div>' +
      '<input id="manualShelfInput" class="input-control" type="text" value="Kệ 3" placeholder="Ví dụ: Kệ 3" />' +
      '<div class="chip-row">' +
      SHELVES.map(function (s) {
        return (
          '<button class="filter-chip" type="button" data-pick-code="' +
          s.id +
          '">' +
          s.label +
          "</button>"
        )
      }).join("") +
      "</div>" +
      '<div class="action-bar-2">' +
      '<button id="confirmManualCode" class="btn btn-primary" type="button">Xác nhận</button>' +
      '<button id="cancelManualCode" class="btn btn-outline" type="button">Hủy</button>' +
      "</div>",
  )

  const inputEl = document.getElementById("manualShelfInput")
  sheetBody.querySelectorAll("[data-pick-code]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      inputEl.value = chip.dataset.pickCode
    })
  })
  document.getElementById("cancelManualCode").addEventListener("click", closeSheet)
  document.getElementById("confirmManualCode").addEventListener("click", function () {
    const val = (inputEl.value || "").trim() || "Kệ 3"
    const found = SHELVES.find(function (s) {
      return s.id.toLowerCase() === val.toLowerCase()
    })
    state.s2Shelf = found || { id: val, label: val, floor: "Tầng 2", counter: "Kệ 2/3 trong ca" }
    closeSheet()
    state.s2Mode = "B"
    renderS2()
  })
})

document.getElementById("btnTorch").addEventListener("click", function () {
  state.s2Torch = !state.s2Torch
  renderS2()
})

document.getElementById("btnBackToQr").addEventListener("click", function () {
  state.s2Mode = "A"
  renderS2()
})

document.getElementById("btnPickOtherShelf").addEventListener("click", function () {
  openSheet(
    '<div class="card-title">Chọn kệ khác</div>' +
      SHELVES.map(function (s) {
        return (
          '<button class="btn btn-outline btn-full" type="button" data-choose-shelf="' +
          s.id +
          '">' +
          s.label +
          "</button>"
        )
      }).join("") +
      '<button id="closeShelfPicker" class="btn btn-primary btn-full" type="button">Đóng</button>',
  )
  sheetBody.querySelectorAll("[data-choose-shelf]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const found = SHELVES.find(function (s) {
        return s.id === btn.dataset.chooseShelf
      })
      if (found) state.s2Shelf = found
      closeSheet()
      renderS2()
    })
  })
  document.getElementById("closeShelfPicker").addEventListener("click", closeSheet)
})

document.getElementById("btnShutter").addEventListener("click", function () {
  showLoading("Đang gửi ảnh & phân tích…", 700, function () {
    navigateTo("s3")
  })
})

// S3 events
document.getElementById("btnRestockAll").addEventListener("click", function () {
  openRestockFor("Kệ 3", "H2·C2", "Sting 330ml", "Số lượng 0/4 · cần châm")
})

// S4 events
s4SearchBtn.addEventListener("click", function () {
  state.s4SearchOpen = !state.s4SearchOpen
  renderS4()
  if (state.s4SearchOpen) {
    document.getElementById("s4SearchInput").focus()
  }
})

document.getElementById("s4SearchInput").addEventListener("input", function (e) {
  state.s4SearchQuery = e.target.value
  renderS4()
})

document.querySelectorAll("#screen-s4 .underline-tab").forEach(function (tab) {
  tab.addEventListener("click", function () {
    state.s4Tab = tab.dataset.tab
    renderS4()
  })
})

document.querySelectorAll("#s4FilterRow .filter-chip").forEach(function (chip) {
  chip.addEventListener("click", function () {
    state.s4Filter = chip.dataset.filter
    renderS4()
  })
})

document.getElementById("btnS4RestockNow").addEventListener("click", function () {
  const a = state.s4SelectedAlert || S4_ALERTS[0]
  openRestockFor(a.shelf, a.pos, a.sku, "Số lượng " + a.facing + " · cần châm")
})

document.getElementById("btnS4Backroom").addEventListener("click", openBackroomSheet)

// S5 events
document.getElementById("btnAfterPhoto").addEventListener("click", function () {
  showLoading("Đang phân tích…", 1200, function () {
    renderS5Result(state.s5DemoMode)
  })
})

document.getElementById("btnDemoPass").addEventListener("click", function () {
  state.s5DemoMode = "pass"
  showLoading("Đang phân tích…", 1200, function () {
    renderS5Result("pass")
  })
})

document.getElementById("btnDemoFail").addEventListener("click", function () {
  state.s5DemoMode = "fail"
  showLoading("Đang phân tích…", 1200, function () {
    renderS5Result("fail")
  })
})
