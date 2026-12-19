import type { ReactNode } from "react"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react"
import { cn } from "cn"

const LOOK = {
  info: { icon: InfoIcon, className: "bg-muted text-foreground" },
  warning: { icon: CircleAlertIcon, className: "bg-late-tint text-late" },
  success: { icon: CircleCheckIcon, className: "bg-good-tint text-good" },
  brand: { icon: InfoIcon, className: "bg-brand text-brand-foreground" },
}

/** One message that should not be missed, with at most one thing to do. */
export function Alert({
  tone = "info",
  icon,
  title,
  children,
  action,
  className,
  ...props
}: {
  tone?: keyof typeof LOOK
  icon?: ReactNode
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
  role?: "status" | "alert"
}) {
  const { icon: Icon, className: look } = LOOK[tone]
  return (
    <div
      {...props}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl px-4 py-3",
        look,
        className
      )}
    >
      <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
        <span aria-hidden className="mt-0.5 shrink-0 [&_svg]:size-5">
          {icon ?? <Icon />}
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold">{title}</p>
          {children && <p>{children}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}
