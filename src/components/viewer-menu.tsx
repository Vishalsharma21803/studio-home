import { Select } from "@base-ui/react/select"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"
import { VIEWERS } from "@/lib/apps"
import { person } from "@/lib/data"
import { useStudio } from "@/lib/studio"

const items = VIEWERS.map((viewer) => ({
  value: viewer.id,
  label: person(viewer.id).name,
}))

/** Shows the same product for someone with five apps, or with two. */
export function ViewerMenu() {
  const { viewer, setViewer } = useStudio()
  return (
    <Select.Root
      items={items}
      value={viewer.id}
      onValueChange={(id) => id && setViewer(id)}
    >
      <Select.Trigger
        aria-label="Viewing as"
        className="flex h-11 items-center gap-2 rounded-lg border border-input bg-card pr-2 pl-3 text-sm whitespace-nowrap transition-colors hover:bg-muted lg:h-9"
      >
        <span className="text-soft max-lg:sr-only">Viewing as</span>
        <span className="font-semibold">
          {person(viewer.id).name.split(" ")[0]}
        </span>
        <ChevronsUpDownIcon className="size-4 text-soft" aria-hidden />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          sideOffset={4}
          align="end"
          alignItemWithTrigger={false}
          className="z-50"
        >
          <Select.Popup className="rounded-lg border bg-card p-1 shadow-lg outline-none data-open:animate-in data-open:fade-in-0">
            <Select.List>
              {VIEWERS.map(({ id, apps }) => (
                <Select.Item
                  key={id}
                  value={id}
                  className="flex cursor-pointer items-center gap-4 rounded-md px-3 py-2 outline-none select-none data-highlighted:bg-muted"
                >
                  <span className="flex-1">
                    <Select.ItemText className="block font-semibold">
                      {person(id).name}
                    </Select.ItemText>
                    <span className="block text-xs text-soft">
                      {person(id).role}, uses {apps.length} apps
                    </span>
                  </span>
                  <Select.ItemIndicator>
                    <CheckIcon className="size-4" aria-hidden />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
