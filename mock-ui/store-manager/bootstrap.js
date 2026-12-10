// Mock UI RetailEye — store-manager — khởi động.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

initGlobalEvents()
if (!window.location.hash) {
  window.location.hash = "#m1"
} else {
  render()
}
