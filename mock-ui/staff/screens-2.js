// Mock UI RetailEye — staff — màn hình phần 2.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

function renderS4() {
  const listView = document.getElementById("s4ListView")
  const detailView = document.getElementById("s4DetailView")
  const searchWrap = document.getElementById("s4SearchWrap")

  searchWrap.classList.toggle("hidden", !state.s4SearchOpen)

  const pendingCount = S4_ALERTS.filter(function (a) {
    return a.tab === "pending"
  }).length
  const pendingTabEl = document.getElementById("s4TabPending")
  if (pendingTabEl) pendingTabEl.textContent = "Cần xử lý (" + pendingCount + ")"

  if (state.s4SelectedAlert) {
    listView.classList.add("hidden")
    detailView.classList.remove("hidden")
    const a = state.s4SelectedAlert
    const meta = STATUS_META[a.status] || STATUS_META.empty

    document.getElementById("s4DetailShelfMount").innerHTML = buildShelfSvg({
      cells: cellsFor(a.shelf),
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
      '<div class="card muted-text" style="text-align:center;">Không có cảnh báo phù hợp</div>'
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
let afterStream = null

function openAfterCamera() {
  const overlay = document.getElementById("afterCamera")
  const titleEl = document.getElementById("afterCameraTitle")
  const videoEl = document.getElementById("afterVideo")
  const fallbackEl = document.getElementById("afterCameraFallback")
  const hintEl = document.getElementById("afterCameraHint")

  titleEl.textContent = "After-photo · " + state.s5Task.pos
  fallbackEl.innerHTML = buildS5CameraSvg(state.s5Task.pos)
  videoEl.classList.add("hidden")
  fallbackEl.classList.remove("hidden")
  hintEl.textContent = "Căn đúng ô rồi bấm chụp"
  overlay.classList.remove("hidden")

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then(function (stream) {
        if (overlay.classList.contains("hidden")) {
          stream.getTracks().forEach(function (t) {
            t.stop()
          })
          return
        }
        afterStream = stream
        videoEl.srcObject = stream
        videoEl.classList.remove("hidden")
        fallbackEl.classList.add("hidden")
      })
      .catch(function () {
        hintEl.textContent = "Không mở được camera — đang dùng khung mô phỏng"
      })
  } else {
    hintEl.textContent = "Không mở được camera — đang dùng khung mô phỏng"
  }
}

function closeAfterCamera() {
  if (afterStream) {
    afterStream.getTracks().forEach(function (t) {
      t.stop()
    })
    afterStream = null
  }
  const videoEl = document.getElementById("afterVideo")
  if (videoEl) {
    videoEl.srcObject = null
    videoEl.classList.add("hidden")
  }
  const overlay = document.getElementById("afterCamera")
  if (overlay) overlay.classList.add("hidden")
}

function renderS5() {
  const listView = document.getElementById("s5TaskListView")
  const activeView = document.getElementById("s5ActiveView")
  const active = Boolean(state.s5Queue && state.s5Queue.length)

  if (!active) {
    listView.classList.remove("hidden")
    activeView.classList.add("hidden")

    const pendingAlerts = S4_ALERTS.filter(function (a) {
      return a.tab === "pending"
    })
    const openTasks = pendingAlerts.map(function (a) {
      return {
        shelf: a.shelf,
        pos: a.pos,
        sku: a.sku,
        facing: a.facing,
        status: a.status,
        backTo: "s4",
      }
    })
    Object.keys(state.capturedShelves).forEach(function (shelfId) {
      cellsFor(shelfId).forEach(function (c) {
        if (c.status !== "empty" && c.status !== "wrong_product") return
        const hasPending = pendingAlerts.some(function (a) {
          return a.pos === c.pos && a.shelf === shelfId
        })
        if (!hasPending) {
          openTasks.push({
            shelf: shelfId,
            pos: c.pos,
            sku: c.sku,
            facing: c.facing,
            status: c.status,
            backTo: "s3",
          })
        }
      })
    })

    let html = '<h2 class="section-subtitle">Việc đang mở</h2>'
    if (openTasks.length === 0) {
      html += '<div class="card muted-text" style="text-align:center;">Không còn việc nào</div>'
    } else {
      html += openTasks
        .map(function (item, idx) {
          const meta = STATUS_META[item.status] || STATUS_META.empty
          return (
            '<article class="card card-clickable" data-s5-task-idx="' +
            idx +
            '">' +
            '<div class="card-row-between">' +
            '<div class="card-title">' +
            item.shelf +
            " · " +
            item.pos +
            "</div>" +
            '<span class="badge ' +
            meta.badgeClass +
            '">' +
            meta.label +
            "</span>" +
            "</div>" +
            '<div class="muted-text" style="margin-top:4px;">' +
            item.sku +
            "</div>" +
            "</article>"
          )
        })
        .join("")
    }
    listView.innerHTML = html

    listView.querySelectorAll("[data-s5-task-idx]").forEach(function (row) {
      row.addEventListener("click", function () {
        const item = openTasks[Number(row.dataset.s5TaskIdx)]
        if (item) {
          startRestockQueue(
            [
              {
                shelf: item.shelf,
                pos: item.pos,
                sku: item.sku,
                facing: "Số lượng " + item.facing + " · cần châm",
              },
            ],
            item.backTo,
          )
        }
      })
    })
    return
  }

  listView.classList.add("hidden")
  activeView.classList.remove("hidden")

  const task = state.s5Task
  document.getElementById("s5SkuName").textContent = task.sku
  document.getElementById("s5PosBadge").textContent = task.pos
  document.getElementById("s5FacingInfo").textContent = task.facing

  const progressEl = document.getElementById("s5QueueProgress")
  if (progressEl) {
    if (state.s5Queue && state.s5Queue.length > 1) {
      progressEl.textContent = "Ô " + (state.s5Index + 1) + "/" + state.s5Queue.length
      progressEl.classList.remove("hidden")
    } else {
      progressEl.textContent = ""
      progressEl.classList.add("hidden")
    }
  }

  document.getElementById("s5CameraMount").innerHTML = buildS5CameraSvg(task.pos)
}

function renderS5FinalPanel(mount) {
  const total = state.s5Queue ? state.s5Queue.length : 1
  const title = total > 1 ? "Đã xong cả " + total + " ô" : "Đã hoàn thành"
  mount.innerHTML =
    '<div class="result-panel result-panel-success">' +
    '<div class="result-title"><span style="color:#4BBF73;">✓</span> ' +
    title +
    "</div>" +
    '<div class="muted-text">Tất cả ô cần châm đã được xác nhận</div>' +
    '<button id="btnS5BackToShelf" class="btn btn-primary btn-sm" type="button">Về kệ</button>' +
    "</div>"
  document.getElementById("btnS5BackToShelf").addEventListener("click", function () {
    const target = state.s5BackTo || "s3"
    state.s5Queue = []
    state.s5Index = 0
    mount.innerHTML = ""
    navigateTo(target)
  })
}

function resolveS5CurrentTask() {
  if (!state.s5Task) return
  const pos = state.s5Task.pos
  const cell = cellsFor(state.s5Task.shelf).find(function (c) {
    return c.pos === pos
  })
  if (cell) {
    const full = cell.facing.indexOf("/") === -1 ? "4" : cell.facing.split("/")[1]
    cell.status = "stocked"
    cell.facing = full + "/" + full
    cell.conf = Math.max(cell.conf, 95)
  }

  const alert = S4_ALERTS.find(function (a) {
    return a.pos === pos && a.shelf === state.s5Task.shelf && a.tab === "pending"
  })
  if (alert) {
    const now = new Date()
    const hhmm =
      String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0")
    alert.tab = "done"
    alert.status = "stocked"
    alert.pendingApproval = false
    alert.time = hhmm
    alert.duration = "Đã châm xong lúc " + hhmm
    alert.history.unshift({ time: hhmm, label: "Đủ", badgeClass: "badge-success" })
  }
}

function renderS5Result(mode) {
  const mount = document.getElementById("s5ResultMount")
  if (mode === "pass") {
    resolveS5CurrentTask()
    if (state.s5Queue && state.s5Index + 1 < state.s5Queue.length) {
      mount.innerHTML =
        '<div class="result-panel result-panel-success">' +
        '<div class="result-title"><span style="color:#4BBF73;">✓</span> Đã hoàn thành</div>' +
        '<div class="muted-text">Task đã đóng</div>' +
        '<button id="btnS5NextCell" class="btn btn-primary btn-sm" type="button">Ô tiếp theo (' +
        (state.s5Index + 2) +
        "/" +
        state.s5Queue.length +
        ")</button>" +
        "</div>"
      document.getElementById("btnS5NextCell").addEventListener("click", function () {
        state.s5Index++
        state.s5Task = state.s5Queue[state.s5Index]
        mount.innerHTML = ""
        renderS5()
        updateChrome()
        appMain.scrollTop = 0
        showToast("Đã chuyển sang ô " + state.s5Task.pos + " · " + state.s5Task.sku)
      })
    } else {
      renderS5FinalPanel(mount)
    }
  } else if (mode === "unread") {
    mount.innerHTML =
      '<div class="result-panel result-panel-warning">' +
      '<div class="result-title"><span style="color:#CC8B37;">!</span> Không đọc được ảnh</div>' +
      '<div class="muted-text">Ảnh mờ hoặc thiếu sáng — chụp lại ô ' +
      state.s5Task.pos +
      " để AI phân tích</div>" +
      '<button id="btnS5Retry" class="btn btn-outline btn-sm" type="button">Chụp lại</button>' +
      "</div>"
    document.getElementById("btnS5Retry").addEventListener("click", function () {
      mount.innerHTML = ""
      openAfterCamera()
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
      openAfterCamera()
    })
  }
}

function startRestockQueue(queue, backTo) {
  state.s5Queue = queue || []
  state.s5Index = 0
  state.s5BackTo = backTo || (state.route === "s3" ? "s3" : "s4")
  if (state.s5Queue.length > 0) {
    state.s5Task = state.s5Queue[0]
  }
  document.getElementById("s5ResultMount").innerHTML = ""
  navigateTo("s5")
}

function openRestockFor(shelf, pos, sku, facing) {
  startRestockQueue(
    [{ shelf: shelf, pos: pos, sku: sku, facing: facing }],
    state.route === "s3" ? "s3" : "s4",
  )
}

function openBackroomSheet(sku) {
  state.backroomQty = 12
  const currentSku =
    (typeof sku === "string" && sku) ||
    (state.route === "s4" && state.s4SelectedAlert
      ? state.s4SelectedAlert.sku
      : state.s5Task
        ? state.s5Task.sku
        : "—")
  openSheet(
    '<div class="card-title">Báo hết kho sau</div>' +
      '<div class="muted-text">' +
      currentSku +
      ' · đề nghị <span id="backroomQtyText">12</span></div>' +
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
  const qtyTextEl = document.getElementById("backroomQtyText")
  function syncQty() {
    qtyEl.textContent = String(state.backroomQty)
    qtyTextEl.textContent = String(state.backroomQty)
  }
  document.getElementById("qtyMinus").addEventListener("click", function () {
    if (state.backroomQty > 1) {
      state.backroomQty--
      syncQty()
    }
  })
  document.getElementById("qtyPlus").addEventListener("click", function () {
    state.backroomQty++
    syncQty()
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
  state.s2Free = true
  state.s2Mode = "A"
  navigateTo("s2")
})

// S2 events
document.getElementById("s2ShelfSelect").addEventListener("change", function (e) {
  if (!e.target.value) return
  const found = SHELVES.find(function (s) {
    return s.id === e.target.value
  })
  if (found) state.s2Shelf = found
  state.s2Mode = "B"
  renderS2()
})

document.getElementById("btnSimScan").addEventListener("click", function () {
  state.s2Mode = "B"
  renderS2()
  showToast("Đã nhận diện mã QR: " + state.s2Shelf.id)
})

document.getElementById("btnManualCode").addEventListener("click", function () {
  openSheet(
    '<div class="card-title">Nhập mã kệ</div>' +
      '<div class="muted-text">Dùng khi mã QR bị mờ hoặc rách</div>' +
      '<input id="manualShelfInput" class="input-control" type="text" value="' +
      state.s2Shelf.id +
      '" placeholder="Ví dụ: Kệ 3" />' +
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
    const val = (inputEl.value || "").trim() || state.s2Shelf.id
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
    markShelfCaptured(state.s2Shelf.id)
    navigateTo("s3")
  })
})

// S3 events
document.getElementById("btnRestockAll").addEventListener("click", function () {
  const queue = cellsFor(state.s2Shelf.id)
    .filter(function (c) {
      return c.status === "empty" || c.status === "wrong_product"
    })
    .map(function (c) {
      return {
        shelf: state.s2Shelf.id,
        pos: c.pos,
        sku: c.sku,
        facing: "Số lượng " + c.facing + " · cần châm",
      }
    })
  if (queue.length === 0) {
    showToast("Không có ô nào cần châm")
    return
  }
  startRestockQueue(queue, "s3")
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
document.getElementById("btnAfterPhoto").addEventListener("click", openAfterCamera)

document.getElementById("afterShutter").addEventListener("click", function () {
  closeAfterCamera()
  showLoading("Đang phân tích…", 1200, function () {
    renderS5Result(state.s5DemoMode)
  })
})

document.getElementById("afterCameraCancel").addEventListener("click", closeAfterCamera)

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

document.getElementById("btnDemoUnread").addEventListener("click", function () {
  state.s5DemoMode = "unread"
  showLoading("Đang phân tích…", 1200, function () {
    renderS5Result("unread")
  })
})
