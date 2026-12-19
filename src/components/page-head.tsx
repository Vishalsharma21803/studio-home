import type { ReactNode } from "react"

export const PageHead = ({
  title,
  children,
  aside,
}: {
  title: string
  children?: ReactNode
  aside?: ReactNode
}) => (
  <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
    <div className="min-w-0">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {children && <p className="text-soft">{children}</p>}
    </div>
    {aside}
  </div>
)
