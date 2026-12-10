// Mock UI RetailEye — staff — khởi động.
// Script cổ điển: các file dùng chung biến toàn cục của trang, nạp đúng thứ tự trong index.html.
"use strict"

document.getElementById("btnS5Backroom").addEventListener("click", openBackroomSheet)

// Initial route
if (!location.hash) {
  location.hash = "#s1"
}

handleHashChange()
