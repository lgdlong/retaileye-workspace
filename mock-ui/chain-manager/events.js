// Mock UI RetailEye — chain-manager — gắn sự kiện.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

function bindScreenEvents() {
  // C1: bấm dòng cửa hàng -> C3
  var openStoreRows = document.querySelectorAll("tr[data-open-store]")
  for (var i = 0; i < openStoreRows.length; i++) {
    openStoreRows[i].addEventListener("click", function (e) {
      if (e.target && e.target.getAttribute("data-trust-store")) return
      state.c3StoreId = this.getAttribute("data-open-store")
      window.location.hash = "#c3"
    })
  }

  // C1: bấm nút Điểm tin cậy -> modal 3 thành phần
  var trustBtns = document.querySelectorAll("[data-trust-store]")
  for (var t = 0; t < trustBtns.length; t++) {
    trustBtns[t].addEventListener("click", function (e) {
      e.stopPropagation()
      var st = getStoreById(this.getAttribute("data-trust-store"))
      openModal(
        "Điểm tin cậy · " + st.name,
        '<div class="kv-list">' +
          '<div class="kv-row"><span class="kv-key">Điểm tổng hợp</span><span class="kv-val">' +
          st.trust +
          " / 100</span></div>" +
          '<div class="kv-row"><span class="kv-key">Chấm chéo khớp</span><span class="kv-val">' +
          (st.trust >= 80 ? "Khớp cao" : "Có sai lệch") +
          "</span></div>" +
          '<div class="kv-row"><span class="kv-key">Tỷ lệ bác bỏ cảnh báo</span><span class="kv-val">' +
          st.dismissal +
          "%</span></div>" +
          '<div class="kv-row"><span class="kv-key">Ca bỏ sót / tuần</span><span class="kv-val">' +
          st.missed +
          " ca</span></div>" +
          "</div>",
      )
    })
  }

  // C1: lưu chỉ tiêu
  var c1Form = document.getElementById("c1TargetForm")
  if (c1Form) {
    c1Form.addEventListener("submit", function (e) {
      e.preventDefault()
      var osaVal = parseFloat(document.getElementById("targetOsaInput").value)
      var covVal = parseFloat(document.getElementById("targetCovInput").value)
      var disVal = parseFloat(document.getElementById("targetDisInput").value)
      if (isNaN(osaVal) || isNaN(covVal) || isNaN(disVal)) {
        showToast("Vui lòng nhập giá trị chỉ tiêu hợp lệ.", true)
        return
      }
      state.targets.osa = osaVal
      state.targets.coverage = covVal
      state.targets.dismissal = disVal
      showToast(
        "Đã lưu chỉ tiêu chuỗi (OSA ≥ " +
          osaVal +
          "%, Độ phủ ≥ " +
          covVal +
          "%, Tỷ lệ bỏ qua ≤ " +
          disVal +
          "%)",
      )
      render()
    })
  }

  // C3: đổi cửa hàng
  var c3StoreSelect = document.getElementById("c3StoreSelect")
  if (c3StoreSelect) {
    c3StoreSelect.addEventListener("change", function () {
      state.c3StoreId = this.value
      render()
    })
  }

  // C3: chọn kệ
  var c3ShelfRows = document.querySelectorAll("tr[data-c3-shelf]")
  for (var s = 0; s < c3ShelfRows.length; s++) {
    c3ShelfRows[s].addEventListener("click", function () {
      state.c3ShelfName = this.getAttribute("data-c3-shelf")
      render()
    })
  }

  // C3: chọn ô 3x4
  var c3SlotTiles = document.querySelectorAll("[data-c3-slot]")
  for (var sl = 0; sl < c3SlotTiles.length; sl++) {
    c3SlotTiles[sl].addEventListener("click", function () {
      state.c3SelectedSlot = this.getAttribute("data-c3-slot")
      render()
    })
  }

  // C4: chuyển tab
  var c4Tabs = document.querySelectorAll("[data-c4-tab]")
  for (var tb = 0; tb < c4Tabs.length; tb++) {
    c4Tabs[tb].addEventListener("click", function () {
      state.c4Tab = this.getAttribute("data-c4-tab")
      render()
    })
  }

  // C4: checkbox cửa hàng
  var c4Checkboxes = document.querySelectorAll(".c4-store-checkbox")
  for (var cb = 0; cb < c4Checkboxes.length; cb++) {
    c4Checkboxes[cb].addEventListener("change", function () {
      var selected = []
      var all = document.querySelectorAll(".c4-store-checkbox")
      for (var k = 0; k < all.length; k++) {
        if (all[k].checked) selected.push(all[k].value)
      }
      state.c4SelectedStores = selected
    })
  }

  // C4: gửi kiểm tra đột xuất
  var c4SendForm = document.getElementById("c4SendForm")
  if (c4SendForm) {
    c4SendForm.addEventListener("submit", function (e) {
      e.preventDefault()
      if (state.c4SelectedStores.length === 0) {
        showToast("Vui lòng chọn ít nhất 1 cửa hàng.", true)
        return
      }
      state.c4Shelf = document.getElementById("c4ShelfSelect").value
      state.c4TimeSlot = document.getElementById("c4TimeSlotSelect").value
      var deadlineIso = document.getElementById("c4DeadlineInput").value || state.c4Deadline
      state.c4Deadline = deadlineIso
      var deadlineDisplay = formatDeadline(deadlineIso)
      state.c4Note = document.getElementById("c4NoteInput").value.trim()

      for (var idx = 0; idx < state.c4SelectedStores.length; idx++) {
        var storeObj = getStoreById(state.c4SelectedStores[idx])
        state.spotAuditHistory.unshift({
          id: "sa-" + Date.now() + "-" + idx,
          store: storeObj.name,
          shelf: state.c4Shelf,
          timeSlot: state.c4TimeSlot,
          deadline: deadlineDisplay,
          status: "Mới gửi",
          badge: "badge-info",
        })
      }
      showToast("Đã gửi kiểm tra đột xuất tới " + state.c4SelectedStores.length + " cửa hàng")
      render()
    })
  }

  // C4: xóa chip khung giờ cao điểm
  var removePeakBtns = document.querySelectorAll("[data-remove-peak]")
  for (var rp = 0; rp < removePeakBtns.length; rp++) {
    removePeakBtns[rp].addEventListener("click", function () {
      var val = this.getAttribute("data-remove-peak")
      state.randomConfig.peakWindows = state.randomConfig.peakWindows.filter(function (w) {
        return w !== val
      })
      render()
    })
  }

  // C4: thêm chip khung giờ cao điểm
  var addPeakBtn = document.getElementById("addPeakBtn")
  if (addPeakBtn) {
    addPeakBtn.addEventListener("click", function () {
      openModal(
        "Thêm khung giờ cao điểm cần tránh",
        '<form id="addPeakForm">' +
          '<div class="form-group">' +
          '<label for="newPeakInput" class="form-label">Khung giờ (VD: 20:00-21:00)</label>' +
          '<input type="text" id="newPeakInput" class="form-control" value="20:00-21:00" required />' +
          "</div>" +
          "</form>",
        '<button type="button" class="btn-outline" id="chainModalCancel">Hủy</button>' +
          '<button type="submit" form="addPeakForm" class="btn-primary">Thêm</button>',
      )
      var addPeakForm = document.getElementById("addPeakForm")
      addPeakForm.addEventListener("submit", function (ev) {
        ev.preventDefault()
        var v = document.getElementById("newPeakInput").value.trim()
        if (v && state.randomConfig.peakWindows.indexOf(v) === -1) {
          state.randomConfig.peakWindows.push(v)
        }
        closeModal()
        render()
      })
    })
  }

  // C4: lưu cấu hình
  var c4ConfigForm = document.getElementById("c4ConfigForm")
  if (c4ConfigForm) {
    c4ConfigForm.addEventListener("submit", function (e) {
      e.preventDefault()
      state.randomConfig.openHour = document.getElementById("cfgOpenHour").value.trim() || "06:00"
      state.randomConfig.closeHour = document.getElementById("cfgCloseHour").value.trim() || "22:00"
      state.randomConfig.photosPerWeek =
        parseInt(document.getElementById("cfgPhotosPerWeek").value, 10) || 6
      state.randomConfig.minDuration =
        parseInt(document.getElementById("cfgMinDuration").value, 10) || 60
      showToast("Đã lưu cấu hình chụp ngẫu nhiên cho toàn chuỗi")
    })
  }

  // C5: đánh dấu lệch
  var markBtns = document.querySelectorAll("[data-mark-mismatch]")
  for (var m = 0; m < markBtns.length; m++) {
    markBtns[m].addEventListener("click", function () {
      var id = this.getAttribute("data-mark-mismatch")
      for (var j = 0; j < state.crossCheckPhotos.length; j++) {
        var p = state.crossCheckPhotos[j]
        if (p.id === id && p.verdict !== "Lệch") {
          p.verdict = "Lệch"
          state.crossCheckSummary.mismatch += 1
          if (state.crossCheckSummary.match > 0) {
            state.crossCheckSummary.match -= 1
          }
          showToast("Đã đánh dấu lệch cho ảnh tại " + p.store + " (" + p.slot + ")")
          render()
          break
        }
      }
    })
  }
}
