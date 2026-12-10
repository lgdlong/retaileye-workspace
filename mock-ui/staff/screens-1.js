// Mock UI RetailEye — staff — màn hình phần 1.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

function renderS1() {
  const list = document.getElementById("s1CardList")
  const items = S1_DATA[state.s1Seg] || S1_DATA.today

  document.querySelectorAll("#screen-s1 .segment-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.seg === state.s1Seg)
  })

  list.innerHTML = items
    .map(function (item) {
      const titleHtml = item.urgent
        ? "<span>" +
          item.titlePrefix +
          '<span class="countdown-text">' +
          item.countdown +
          "</span></span>"
        : "<span>" + item.title + "</span>"

      return (
        '<article class="card card-clickable ' +
        (item.urgent ? "card-urgent" : "") +
        '" data-shift-id="' +
        item.id +
        '">' +
        '<div class="card-row-between">' +
        '<div class="card-title">' +
        titleHtml +
        "</div>" +
        '<span class="badge ' +
        item.pillClass +
        '">' +
        item.pillText +
        "</span>" +
        "</div>" +
        '<div class="card-row-between" style="margin-top: 6px;">' +
        '<span class="muted-text">' +
        item.shelves +
        "</span>" +
        '<span class="muted-text">' +
        item.progress +
        "</span>" +
        "</div>" +
        "</article>"
      )
    })
    .join("")

  list.querySelectorAll("[data-shift-id]").forEach(function (card) {
    card.addEventListener("click", function () {
      const id = card.dataset.shiftId
      const found = items.find(function (x) {
        return x.id === id
      })
      if (found && found.action === "s2") {
        state.s2Mode = "A"
        navigateTo("s2")
      } else {
        showToast("Ca này đã hoàn thành chụp kiểm tra")
      }
    })
  })
}

// Render S2
function renderS2() {
  const stateA = document.getElementById("s2StateA")
  const stateB = document.getElementById("s2StateB")
  const titleEl = document.getElementById("s2ShelfTitle")
  const counterEl = document.getElementById("s2ShelfCounter")
  const torchBtn = document.getElementById("btnTorch")

  if (state.s2Mode === "A") {
    stateA.classList.remove("hidden")
    stateB.classList.add("hidden")
    renderQrSvg()
  } else {
    stateA.classList.add("hidden")
    stateB.classList.remove("hidden")
    titleEl.textContent = state.s2Shelf.id + " · " + state.s2Shelf.floor
    counterEl.textContent = state.s2Shelf.counter
    torchBtn.classList.toggle("active", state.s2Torch)
    torchBtn.textContent = state.s2Torch ? "🔦 Đèn: Bật" : "🔦 Đèn pin"
    document.getElementById("s2ShelfSvgMount").innerHTML = buildShelfSvg({
      cells: S3_CELLS,
      interactive: false,
      showStatusOverlay: false,
    })
  }
}

// Render S3
function renderS3() {
  document.getElementById("s3ShelfMount").innerHTML = buildShelfSvg({
    cells: S3_CELLS,
    interactive: true,
    showStatusOverlay: true,
  })

  const counts = { stocked: 0, low_stock: 0, empty: 0, wrong_product: 0, not_checked: 0 }
  S3_CELLS.forEach(function (c) {
    counts[c.status]++
  })

  const legendOrder = ["stocked", "low_stock", "empty", "wrong_product", "not_checked"]
  document.getElementById("s3Legend").innerHTML = legendOrder
    .map(function (key) {
      const m = STATUS_META[key]
      return (
        '<span class="legend-chip">' +
        '<span class="legend-dot" style="background:' +
        m.color +
        '"></span>' +
        m.label +
        " " +
        counts[key] +
        "</span>"
      )
    })
    .join("")

  const issueItems = S3_CELLS.filter(function (c) {
    return c.status === "empty" || c.status === "wrong_product"
  }).map(function (c) {
    return {
      pos: c.pos,
      sku: c.sku,
      facing: c.facing,
      badgeClass: c.status === "empty" ? "badge-danger" : "badge-info",
      label: c.status === "empty" ? "Trống" : "Sai SKU",
    }
  })

  const issueTitle = document.querySelector("#screen-s3 .section-subtitle")
  if (issueTitle) issueTitle.textContent = issueItems.length + " ô cần xử lý"

  const issueList = document.getElementById("s3IssueList")
  issueList.innerHTML = issueItems
    .map(function (item) {
      return (
        '<div class="card card-row-between">' +
        "<div>" +
        '<div class="card-title">' +
        item.pos +
        " · " +
        item.sku +
        "</div>" +
        '<span class="badge ' +
        item.badgeClass +
        '" style="margin-top:4px;">' +
        item.label +
        "</span>" +
        "</div>" +
        '<button class="btn btn-primary btn-sm" type="button" data-restock-pos="' +
        item.pos +
        '" data-restock-sku="' +
        item.sku +
        '" data-restock-facing="' +
        item.facing +
        '">Châm</button>' +
        "</div>"
      )
    })
    .join("")

  issueList.querySelectorAll("[data-restock-pos]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openRestockFor(
        "Kệ 3",
        btn.dataset.restockPos,
        btn.dataset.restockSku,
        "Số lượng " + btn.dataset.restockFacing + " · cần châm",
      )
    })
  })

  document.querySelectorAll("#s3ShelfMount .shelf-cell-btn").forEach(function (cellEl) {
    cellEl.addEventListener("click", function () {
      const pos = cellEl.dataset.pos
      const cell = S3_CELLS.find(function (c) {
        return c.pos === pos
      })
      if (cell) openCellDetailSheet(cell)
    })
  })
}

function openCellDetailSheet(cell) {
  const meta = STATUS_META[cell.status] || STATUS_META.not_checked
  openSheet(
    '<div class="card-row-between">' +
      '<div class="card-title">Ô ' +
      cell.pos +
      " · " +
      cell.sku +
      "</div>" +
      '<span class="badge ' +
      meta.badgeClass +
      '">' +
      meta.label +
      "</span>" +
      "</div>" +
      '<div class="muted-text">Số lượng: ' +
      cell.facing +
      " · Planogram " +
      STORE_INFO.planogram +
      "</div>" +
      "<div>" +
      '<div class="card-row-between" style="margin-bottom:4px;">' +
      '<span class="muted-text">Độ tin cậy ' +
      cell.conf +
      "%</span>" +
      "</div>" +
      '<div class="progress-track"><div class="progress-fill" style="width:' +
      cell.conf +
      '%"></div></div>' +
      "</div>" +
      '<div class="action-bar-2" style="margin-top:4px;">' +
      '<button id="sheetRestockCell" class="btn btn-primary" type="button">Châm ô này</button>' +
      '<button id="sheetCloseCell" class="btn btn-outline" type="button">Đóng</button>' +
      "</div>",
  )

  document.getElementById("sheetRestockCell").addEventListener("click", function () {
    closeSheet()
    openRestockFor("Kệ 3", cell.pos, cell.sku, "Số lượng " + cell.facing + " · cần châm")
  })
  document.getElementById("sheetCloseCell").addEventListener("click", closeSheet)
}
