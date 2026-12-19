import type { ReactNode } from "react"
import { Tabs as Primitive } from "@base-ui/react/tabs"

export type TabOption = { value: string; label: string; count?: number }

/** Switches what one area shows. It wraps rather than hiding a tab. */
export function Tabs({
  label,
  value,
  onChange,
  options,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: TabOption[]
  children: ReactNode
}) {
  return (
    <Primitive.Root
      value={value}
      onValueChange={(next: string) => onChange(next)}
      className="grid min-w-0 gap-4"
    >
      <Primitive.List
        aria-label={label}
        className="flex flex-wrap gap-x-1 border-b"
      >
        {options.map((option) => (
          <Primitive.Tab
            key={option.value}
            value={option.value}
            className="-mb-px flex h-11 items-center gap-1.5 border-b-2 border-transparent px-3 font-semibold whitespace-nowrap text-soft outline-offset-[-2px] transition-colors hover:text-foreground data-active:border-brand data-active:text-foreground lg:h-10"
          >
            {option.label}
            {option.count !== undefined && (
              <span className="text-xs tabular-nums">{option.count}</span>
            )}
          </Primitive.Tab>
        ))}
      </Primitive.List>
      <Primitive.Panel
        value={value}
        tabIndex={-1}
        className="min-w-0 outline-none"
      >
        {children}
      </Primitive.Panel>
    </Primitive.Root>
  )
}
