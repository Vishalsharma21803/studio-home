import type { ReactNode } from "react"
import { cn } from "cn"

const HEAD = {
  plain: "",
  us: "bg-us-tint text-us",
  client: "bg-client-tint text-client",
}

/** One topic. The coloured head is only for whose move it is. */
export function Card({
  title,
  note,
  aside,
  tone = "plain",
  flush = false,
  className,
  children,
}: {
  title?: ReactNode
  note?: ReactNode
  /** Sits at the end of the head: a count, a figure or a link. */
  aside?: ReactNode
  tone?: keyof typeof HEAD
  /** No padding, for rows that run edge to edge. */
  flush?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col overflow-clip rounded-xl border bg-card",
        className
      )}
    >
      {title && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 px-4 py-3",
            HEAD[tone]
          )}
        >
          <div className="min-w-0">
            <h2 className="text-base font-semibold">{title}</h2>
            {note && (
              <p className={cn("text-xs", tone === "plain" && "text-soft")}>
                {note}
              </p>
            )}
          </div>
          {aside}
        </div>
      )}
      <div
        className={cn(
          "min-w-0 flex-1",
          !flush && "p-4",
          !flush && title && "pt-0"
        )}
      >
        {children}
      </div>
    </section>
  )
}
