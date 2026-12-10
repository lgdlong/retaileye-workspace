// Mock UI RetailEye — admin — khởi động.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

initGlobalEvents()
if (!window.location.hash) {
  window.location.hash = "#a1"
} else {
  render()
}
