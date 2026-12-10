// Mock UI RetailEye — admin — gắn sự kiện.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

// --- Screen Event Binding ---
function bindScreenEvents(route) {
  if (route === "a1") {
    document.querySelectorAll("[data-a1-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.a1Tab = btn.getAttribute("data-a1-tab")
        render()
      })
    })

    var roleSel = document.getElementById("roleFilterSelect")
    if (roleSel) {
      roleSel.addEventListener("change", function () {
        state.roleFilter = roleSel.value
        render()
      })
    }

    var addStoreBtn = document.getElementById("openAddStoreBtn")
    if (addStoreBtn) addStoreBtn.addEventListener("click", openStoreModal)

    var addUserBtn = document.getElementById("openAddUserBtn")
    if (addUserBtn) addUserBtn.addEventListener("click", openUserModal)
  }

  if (route === "a2") {
    document.querySelectorAll("[data-print-qr]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openQrModal(btn.getAttribute("data-print-qr"))
      })
    })
    var addShelfBtn = document.getElementById("openAddShelfBtn")
    if (addShelfBtn) addShelfBtn.addEventListener("click", openShelfModal)
  }

  if (route === "a3") {
    var addSkuBtn = document.getElementById("openAddSkuBtn")
    if (addSkuBtn)
      addSkuBtn.addEventListener("click", function () {
        openSkuModal(null)
      })
    var importBtn = document.getElementById("importSkuBtn")
    var importInput = document.getElementById("skuImportInput")
    if (importBtn && importInput) {
      importBtn.addEventListener("click", function () {
        importInput.click()
      })
      importInput.addEventListener("change", function () {
        var file = importInput.files && importInput.files[0]
        if (file) importSkuCsv(file)
        importInput.value = ""
      })
    }
    document.querySelectorAll("[data-edit-sku]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openSkuModal(btn.getAttribute("data-edit-sku"))
      })
    })
    document.querySelectorAll("[data-del-sku]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var code = btn.getAttribute("data-del-sku")
        if (!window.confirm("Xoá SKU " + code + "? Hành động này không hoàn tác được.")) return
        state.skus = state.skus.filter(function (s) {
          return s.code !== code
        })
        render()
        showToast("Đã xoá SKU " + code)
      })
    })
  }

  if (route === "a4") {
    var thForm = document.getElementById("thresholdForm")
    if (thForm) {
      thForm.addEventListener("submit", function (e) {
        e.preventDefault()
        var errEl = document.getElementById("thError")
        var ranges = [
          { id: "thMinFacings", min: 1, max: 20, label: "Số lượng tối thiểu" },
          { id: "thConfidence", min: 50, max: 99, label: "Độ tin cậy tối thiểu" },
          { id: "thDismissal", min: 1, max: 50, label: "Tỷ lệ bỏ qua tối đa" },
          { id: "thCoverage", min: 50, max: 100, label: "Độ phủ mục tiêu" },
        ]
        var values = {}
        var failed = null
        ranges.forEach(function (r) {
          var el = document.getElementById(r.id)
          var v = parseInt(el.value, 10)
          el.classList.remove("is-invalid")
          if (isNaN(v) || v < r.min || v > r.max) {
            el.classList.add("is-invalid")
            if (!failed)
              failed = { el: el, msg: r.label + " phải từ " + r.min + " đến " + r.max + "." }
          }
          values[r.id] = v
        })
        if (failed) {
          errEl.textContent = failed.msg
          errEl.hidden = false
          failed.el.focus()
          return
        }
        errEl.hidden = true

        var minF = values.thMinFacings
        var conf = values.thConfidence
        var dism = values.thDismissal
        var cov = values.thCoverage

        state.thresholds = {
          minFacings: minF,
          minConfidence: conf,
          maxDismissal: dism,
          targetCoverage: cov,
        }

        state.auditLogs.unshift({
          time: "12/03 09:20",
          actor: "Admin",
          action:
            "cập nhật ngưỡng hệ thống (số lượng ≥ " +
            minF +
            ", tin cậy ≥ " +
            conf +
            "%, bỏ qua ≤ " +
            dism +
            "%, độ phủ ≥ " +
            cov +
            "%)",
        })

        render()
        showToast("Đã lưu ngưỡng hệ thống")
      })
    }
  }
}

// --- Global Events ---
function initGlobalEvents() {
  window.addEventListener("hashchange", render)

  var searchInput = document.getElementById("globalSearch")
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      state.searchQuery = searchInput.value
      if (state.route === "a4" && searchInput.value.trim()) window.location.hash = "#a5"
      render()
    })
  }

  var bellBtn = document.getElementById("notifBellBtn")
  if (bellBtn) {
    bellBtn.addEventListener("click", function () {
      window.location.hash = "#a4"
    })
  }

  // QR Modal events
  var qrOverlay = document.getElementById("qrModalOverlay")
  document.getElementById("qrModalClose").addEventListener("click", closeQrModal)
  document.getElementById("qrCloseBtn").addEventListener("click", closeQrModal)
  qrOverlay.addEventListener("click", function (e) {
    if (e.target === qrOverlay) closeQrModal()
  })
  document.getElementById("qrPrintBtn").addEventListener("click", function () {
    var code = state.activeQrShelfCode
    if (code) {
      var shelf = state.shelves.find(function (s) {
        return s.code === code
      })
      if (shelf) shelf.qrStatus = "Đã in"
    }
    closeQrModal()
    render()
    showToast("Đã gửi lệnh in mã QR " + (code || ""))
  })

  // SKU Modal events
  var skuOverlay = document.getElementById("skuModalOverlay")
  document.getElementById("skuModalClose").addEventListener("click", closeSkuModal)
  document.getElementById("skuCancelBtn").addEventListener("click", closeSkuModal)
  skuOverlay.addEventListener("click", function (e) {
    if (e.target === skuOverlay) closeSkuModal()
  })

  // Scan (barcode) modal events
  var scanOverlay = document.getElementById("scanModalOverlay")
  if (scanOverlay) {
    document.getElementById("scanModalClose").addEventListener("click", closeScanModal)
    document.getElementById("scanCancelBtn").addEventListener("click", closeScanModal)
    scanOverlay.addEventListener("click", function (e) {
      if (e.target === scanOverlay) closeScanModal()
    })
  }
  var skuScanBtn = document.getElementById("skuScanBtn")
  if (skuScanBtn) skuScanBtn.addEventListener("click", openScanModal)
  document.getElementById("skuForm").addEventListener("submit", function (e) {
    e.preventDefault()
    var errEl = document.getElementById("skuFormError")
    var name = document.getElementById("skuNameInput").value.trim()
    var group = document.getElementById("skuGroupInput").value.trim()
    var barcodeInput = document.getElementById("skuBarcodeInput")
    var barcode = barcodeInput.value.trim()

    function fail(msg, el) {
      errEl.textContent = msg
      errEl.hidden = false
      if (el) el.focus()
    }

    if (!state.editingSkuCode) {
      if (!barcode) {
        barcodeInput.classList.add("is-invalid")
        fail("Cần quét mã vạch trước khi lưu.", document.getElementById("skuScanBtn"))
        return
      }
      if (!isValidGtin(barcode)) {
        barcodeInput.classList.add("is-invalid")
        fail("Mã vạch không hợp lệ (GTIN-8/12/13/14, sai checksum).", barcodeInput)
        return
      }
      var dup = state.skus.find(function (s) {
        return s.barcode === barcode
      })
      if (dup) {
        barcodeInput.classList.add("is-invalid")
        fail("Mã vạch đã tồn tại ở " + dup.code + " (" + dup.name + ").", barcodeInput)
        return
      }
    }
    if (!name) {
      fail("Chưa nhập tên SKU.", document.getElementById("skuNameInput"))
      return
    }
    if (!group) {
      fail("Chưa nhập nhóm hàng.", document.getElementById("skuGroupInput"))
      return
    }
    errEl.hidden = true
    barcodeInput.classList.remove("is-invalid")

    if (state.editingSkuCode) {
      var editing = state.skus.find(function (s) {
        return s.code === state.editingSkuCode
      })
      if (editing) {
        editing.name = name
        editing.group = group
        editing.volume = extractVolume(name)
        editing.abbr = getAbbr(name)
      }
      var editedCode = state.editingSkuCode
      closeSkuModal()
      render()
      showToast("Đã cập nhật SKU " + editedCode)
      return
    }

    var nextNum = state.skus.reduce(function (m, s) {
      var mm = String(s.code || "").match(/^SP-(\d+)$/)
      var n = mm ? parseInt(mm[1], 10) : 0
      return n > m ? n : m
    }, 0)
    var code
    do {
      nextNum++
      code = "SP-" + String(nextNum).padStart(3, "0")
    } while (
      state.skus.some(function (s) {
        return s.code === code
      })
    )

    state.skus.unshift({
      code: code,
      barcode: barcode,
      name: name,
      group: group,
      volume: extractVolume(name),
      hasPhoto: false,
      abbr: getAbbr(name),
      color: SKU_PALETTE[nextNum % SKU_PALETTE.length],
    })

    closeSkuModal()
    render()
    showToast("Đã thêm SKU " + name)
  })

  // Shelf Modal events
  var shelfOverlay = document.getElementById("shelfModalOverlay")
  document.getElementById("shelfModalClose").addEventListener("click", closeShelfModal)
  document.getElementById("shelfCancelBtn").addEventListener("click", closeShelfModal)
  shelfOverlay.addEventListener("click", function (e) {
    if (e.target === shelfOverlay) closeShelfModal()
  })
  document.getElementById("shelfForm").addEventListener("submit", function (e) {
    e.preventDefault()
    var code = document.getElementById("shelfCodeInput").value.trim().toUpperCase()
    var store = document.getElementById("shelfStoreInput").value
    var type = document.getElementById("shelfTypeInput").value
    var slots = parseInt(document.getElementById("shelfSlotsInput").value, 10) || 12
    if (!code || !store) return
    if (
      state.shelves.some(function (s) {
        return s.code === code
      })
    ) {
      showToast("Mã kệ " + code + " đã tồn tại", true)
      return
    }
    state.shelves.push({ code: code, store: store, type: type, slots: slots, qrStatus: "Chưa in" })
    state.auditLogs.unshift({ time: "12/03 09:25", actor: "Admin", action: "tạo kệ " + code })
    closeShelfModal()
    render()
    showToast("Đã tạo kệ " + code)
  })

  // Store Modal events
  var storeOverlay = document.getElementById("storeModalOverlay")
  document.getElementById("storeModalClose").addEventListener("click", closeStoreModal)
  document.getElementById("storeCancelBtn").addEventListener("click", closeStoreModal)
  storeOverlay.addEventListener("click", function (e) {
    if (e.target === storeOverlay) closeStoreModal()
  })
  document.getElementById("storeForm").addEventListener("submit", function (e) {
    e.preventDefault()
    var code = document.getElementById("storeCodeInput").value.trim()
    var name = document.getElementById("storeNameInput").value.trim()
    var address = document.getElementById("storeAddressInput").value.trim()
    if (!code || !name || !address) return

    state.stores.unshift({
      code: code,
      name: name,
      address: address,
      shelvesCount: 0,
      status: "Hoạt động",
    })
    closeStoreModal()
    render()
    showToast("Đã thêm cửa hàng " + name)
  })

  // User Modal events
  var userOverlay = document.getElementById("userModalOverlay")
  document.getElementById("userModalClose").addEventListener("click", closeUserModal)
  document.getElementById("userCancelBtn").addEventListener("click", closeUserModal)
  userOverlay.addEventListener("click", function (e) {
    if (e.target === userOverlay) closeUserModal()
  })
  document.getElementById("userForm").addEventListener("submit", function (e) {
    e.preventDefault()
    var name = document.getElementById("userNameInput").value.trim()
    var email = document.getElementById("userEmailInput").value.trim()
    var role = document.getElementById("userRoleInput").value
    var store = document.getElementById("userStoreInput").value
    if (!name || !email) return

    state.users.unshift({
      name: name,
      email: email,
      role: role,
      store: role === "Chain Manager" || role === "System Admin" ? "Toàn chuỗi" : store,
      status: "Hoạt động",
    })
    closeUserModal()
    render()
    showToast("Đã thêm người dùng " + name)
  })

  // Escape key closes any open modal; Tab giữ focus trong dialog
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var scanOpen = document.getElementById("scanModalOverlay")
      if (scanOpen && !scanOpen.hidden) {
        closeScanModal()
        return
      }
      closeQrModal()
      closeSkuModal()
      closeStoreModal()
      closeUserModal()
      closeShelfModal()
    }
  })
  document.querySelectorAll(".modal-overlay").forEach(function (o) {
    o.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return
      var items = o.querySelectorAll(
        'a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, [tabindex="0"]',
      )
      if (!items.length) return
      var first = items[0],
        last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    })
  })
}
