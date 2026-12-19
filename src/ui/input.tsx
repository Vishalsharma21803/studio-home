import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"

/** Always has a label. Hide it only when an icon already says the same. */
export function Input({
  label,
  hideLabel = false,
  hint,
  error,
  icon,
  id,
  className,
  ...props
}: ComponentProps<"input"> & {
  id: string
  label: string
  hideLabel?: boolean
  hint?: string
  error?: string
  icon?: ReactNode
}) {
  const note = error ?? hint
  return (
    <div className={cn("grid gap-1", className)}>
      <label
        htmlFor={id}
        className={hideLabel ? "sr-only" : "text-sm font-semibold"}
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soft [&_svg]:size-4"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={cn(
            "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base transition-colors placeholder:text-soft hover:border-ring disabled:opacity-50 lg:h-9 lg:text-sm",
            icon && "pl-9",
            error && "border-late"
          )}
          {...props}
        />
      </div>
      {note && (
        <p
          id={`${id}-note`}
          className={cn("text-xs", error ? "text-late" : "text-soft")}
        >
          {note}
        </p>
      )}
    </div>
  )
}
