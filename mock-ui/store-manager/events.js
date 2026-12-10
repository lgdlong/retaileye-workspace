// Mock UI RetailEye — store-manager — gắn sự kiện.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- Bind Events per Screen ---
function bindScreenEvents(route) {
  // KPI card navigation
  document.querySelectorAll(".kpi-card[data-nav]").forEach(function (card) {
    card.addEventListener("click", function () {
      window.location.hash = "#" + card.getAttribute("data-nav")
    })
  })

  // Global assign buttons
  document.querySelectorAll(".js-assign-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation()
      openAssignModal(btn.getAttribute("data-target"))
    })
  })

  if (route === "m1") {
    var dateSel = document.getElementById("m1DateSelect")
    var refreshBtn = document.getElementById("m1RefreshBtn")
    if (dateSel) {
      dateSel.addEventListener("change", function () {
        state.m1DateRange = dateSel.value
        render()
        showToast("Đã cập nhật dữ liệu kỳ đã chọn")
      })
    }
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        var now = new Date()
        var hh = String(now.getHours()).padStart(2, "0")
        var mm = String(now.getMinutes()).padStart(2, "0")
        state.m1LastUpdated = hh + ":" + mm
        render()
        showToast("Đã làm mới số liệu Circle K Q1")
      })
    }
  }

  if (route === "m2") {
    document.querySelectorAll(".filter-pill[data-pill]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        state.m2Filter = pill.getAttribute("data-pill")
        render()
      })
    })

    var searchEl = document.getElementById("m2SearchInput")
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        state.m2Search = searchEl.value
        render()
        var newSearch = document.getElementById("m2SearchInput")
        if (newSearch) {
          newSearch.focus()
          newSearch.setSelectionRange(newSearch.value.length, newSearch.value.length)
        }
      })
    }

    var verEl = document.getElementById("m2VersionSelect")
    if (verEl) {
      verEl.addEventListener("change", function () {
        state.m2Version = verEl.value
        render()
      })
    }

    document.querySelectorAll("tr[data-alert-id]").forEach(function (row) {
      row.addEventListener("click", function () {
        state.selectedAlertId = row.getAttribute("data-alert-id")
        render()
      })
    })

    var confirmBtn = document.getElementById("m2ConfirmBtn")
    if (confirmBtn) {
      confirmBtn.addEventListener("click", function () {
        var al = state.alerts.find(function (a) {
          return a.id === state.selectedAlertId
        })
        if (al) {
          al.reviewStatus = "auto_confirmed"
          updateAlertBadges()
          render()
          showToast("Đã xác nhận cảnh báo")
        }
      })
    }

    var dismissBtn = document.getElementById("m2DismissBtn")
    if (dismissBtn) {
      dismissBtn.addEventListener("click", function () {
        openDismissModal(state.selectedAlertId)
      })
    }
  }

  if (route === "m3") {
    var shelfSel = document.getElementById("m3ShelfSelect")
    if (shelfSel) {
      shelfSel.addEventListener("change", function () {
        state.m3Shelf = shelfSel.value
        state.m3SelectedSlot = "H1·C1"
        render()
      })
    }
    document.querySelectorAll(".slot-tile[data-slot]").forEach(function (tile) {
      tile.addEventListener("click", function () {
        state.m3SelectedSlot = tile.getAttribute("data-slot")
        render()
      })
    })
  }

  if (route === "m4") {
    var empFilter = document.getElementById("m4EmpFilter")
    var stFilter = document.getElementById("m4StatusFilter")
    if (empFilter) {
      empFilter.addEventListener("change", function () {
        state.m4Employee = empFilter.value
        render()
      })
    }
    if (stFilter) {
      stFilter.addEventListener("change", function () {
        state.m4Status = stFilter.value
        render()
      })
    }
    document.querySelectorAll(".js-remind-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        showToast("Đã gửi nhắc nhở cho " + btn.getAttribute("data-emp"))
      })
    })
  }

  if (route === "m6") {
    var submitBtn = document.getElementById("m6SubmitBtn")
    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        state.restockRequests.forEach(function (r) {
          r.status = "Đã ghi nhận"
        })
        render()
        showToast("Đã gửi đề nghị nhập hàng (4 SKU)")
      })
    }
  }

  if (route === "m7") {
    var m7Shelf = document.getElementById("m7ShelfSelect")
    if (m7Shelf) {
      m7Shelf.addEventListener("change", function () {
        state.m7Shelf = m7Shelf.value
        render()
      })
    }

    document.querySelectorAll(".slot-tile[data-p-slot]").forEach(function (tile) {
      tile.addEventListener("click", function () {
        state.m7SelectedSlot = tile.getAttribute("data-p-slot")
        render()
      })
    })

    var skuSel = document.getElementById("m7SkuSelect")
    var minInp = document.getElementById("m7MinInput")
    var capInp = document.getElementById("m7CapInput")
    function updateSelectedPlanogramCell() {
      var cell = state.m7Grid.find(function (c) {
        return c.code === state.m7SelectedSlot
      })
      if (!cell) return
      if (skuSel) cell.sku = skuSel.value
      if (minInp) cell.min = Math.max(1, parseInt(minInp.value, 10) || 1)
      if (capInp) cell.cap = Math.max(cell.min, parseInt(capInp.value, 10) || cell.min)
      render()
    }
    if (skuSel) skuSel.addEventListener("change", updateSelectedPlanogramCell)
    if (minInp) minInp.addEventListener("change", updateSelectedPlanogramCell)
    if (capInp) capInp.addEventListener("change", updateSelectedPlanogramCell)

    var draftBtn = document.getElementById("m7DraftBtn")
    var pubBtn = document.getElementById("m7PublishBtn")
    if (draftBtn) {
      draftBtn.addEventListener("click", function () {
        showToast("Đã lưu nháp Planogram " + state.m7Shelf)
      })
    }
    if (pubBtn) {
      pubBtn.addEventListener("click", function () {
        showToast("Đã publish Planogram v4 thành công")
      })
    }
  }

  if (route === "m8") {
    var form = document.getElementById("m8CreateForm")
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault()
        var shelf = document.getElementById("m8Shelf").value
        var start = document.getElementById("m8Start").value.trim() || "10:00"
        var duration = parseInt(document.getElementById("m8Duration").value, 10) || 30
        var emp = document.getElementById("m8Employee").value
        state.schedules.unshift({
          id: "sc-" + Date.now(),
          name: "Ca kiểm tra mới (" + start + ")",
          freq: "Hằng ngày (12/03)",
          shelf: shelf,
          start: start,
          duration: duration,
          employee: emp,
          status: "Hoạt động",
        })
        render()
        showToast("Đã tạo ca kiểm tra mới")
      })
    }
  }
}
