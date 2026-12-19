import type { ReactNode } from "react"
import { cn } from "cn"

const TONE = {
  us: "bg-us-tint text-us",
  client: "bg-client-tint text-client",
  late: "bg-late-tint text-late",
  good: "bg-good-tint text-good",
  neutral: "bg-muted text-foreground",
}
export type Tone = keyof typeof TONE

/** The words carry the meaning. The colour only repeats it. */
export function Tag({
  tone = "neutral",
  icon,
  className,
  children,
}: {
  tone?: Tone
  icon?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap tabular-nums [&_svg]:size-3.5",
        TONE[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  )
}
