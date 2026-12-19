import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/** Shared with links that look like buttons. */
export const buttonStyle = cva(
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold whitespace-nowrap transition-colors select-none disabled:pointer-events-none disabled:opacity-50 lg:h-9 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-brand text-brand-foreground hover:bg-brand/90",
        outline: "border-input bg-card hover:bg-muted",
        ghost:
          "border-transparent text-soft hover:bg-muted hover:text-foreground",
      },
      size: {
        default: "",
        small: "px-3 text-xs lg:h-8",
        icon: "w-11 px-0 lg:w-9",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
)

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonStyle>) {
  return (
    <button
      type={type}
      className={cn(buttonStyle({ variant, size }), className)}
      {...props}
    />
  )
}
