import { AdminTableTd } from "./table"

interface EmptyRowProps {
  readonly colSpan: number
  readonly message: string
}

export function EmptyRow({ colSpan, message }: EmptyRowProps) {
  return (
    <tr>
      <AdminTableTd colSpan={colSpan} className="py-8 text-center text-[#94989B]">
        {message}
      </AdminTableTd>
    </tr>
  )
}
