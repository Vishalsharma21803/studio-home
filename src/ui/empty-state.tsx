import type { ReactNode } from "react"

/** Says what is missing, why, and what to do next. */
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="grid justify-items-center gap-3 px-4 py-10 text-center">
      <span
        aria-hidden
        className="grid size-10 place-items-center rounded-full bg-muted text-soft [&_svg]:size-5"
      >
        {icon}
      </span>
      <div className="grid gap-1">
        <p className="text-base font-semibold">{title}</p>
        <p className="max-w-96 text-balance text-soft">{children}</p>
      </div>
      {action}
    </div>
  )
}
