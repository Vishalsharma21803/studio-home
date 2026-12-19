import type { ReactNode } from "react"
import { cn } from "cn"

export type Column = {
  label: string
  className?: string
  /** For columns that need no visible heading, such as one with buttons. */
  hidden?: boolean
}

/** Give the same `className` to a column and its cells to size or hide them. */
export function Table({
  label,
  columns,
  hideHead = false,
  children,
}: {
  label: string
  columns: Column[]
  hideHead?: boolean
  children: ReactNode
}) {
  return (
    <table className="w-full text-left">
      <caption className="sr-only">{label}</caption>
      <thead className={hideHead ? "sr-only" : undefined}>
        <tr>
          {columns.map((column) => (
            <th
              key={column.label}
              scope="col"
              className={cn(
                "h-9 border-y bg-muted/50 px-2 text-xs font-semibold whitespace-nowrap text-soft first:pl-4 last:pr-4",
                column.className
              )}
            >
              <span className={column.hidden ? "sr-only" : undefined}>
                {column.label}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}

/** A thing, then its details. `title` names the row. */
export function Row({
  title,
  detail,
  children,
}: {
  title: ReactNode
  detail?: ReactNode
  children?: ReactNode
}) {
  return (
    <tr className="border-t transition-colors first:border-t-0 hover:bg-muted/40">
      <th
        scope="row"
        className="px-2 py-2.5 pl-4 text-left align-middle font-normal last:pr-4"
      >
        <span className="block font-semibold">{title}</span>
        {detail && <span className="block text-xs text-soft">{detail}</span>}
      </th>
      {children}
    </tr>
  )
}

export const Cell = ({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) => (
  <td className={cn("px-2 py-2.5 align-middle last:pr-4", className)}>
    {children}
  </td>
)
