import QRCode from "qrcode"

const SHELF_CODE_PATTERN = /^[A-Z0-9-]+$/

export function isValidShelfCode(code: string): boolean {
  return SHELF_CODE_PATTERN.test(code)
}

export async function shelfQrSvg(code: string): Promise<string> {
  if (!isValidShelfCode(code)) {
    throw new Error(`Mã kệ không hợp lệ: ${code}`)
  }
  return QRCode.toString(code, {
    type: "svg",
    margin: 0,
    width: 160,
    color: { dark: "#202634", light: "#FFFFFF" },
  })
}
