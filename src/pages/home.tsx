import { CircleCheckIcon, PhoneIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"
import { MoveTable } from "@/components/move-table"
import { PageHead } from "@/components/page-head"
import { app } from "@/lib/apps"
import { now, person, today } from "@/lib/data"
import { formatLongDate, minutesUntil, plural } from "@/lib/format"
import {
  callStartingSoon,
  isLate,
  isNextCall,
  needsToday,
  onUs,
  type OpenMove,
} from "@/lib/moves"
import { useStudio } from "@/lib/studio"
import { Alert } from "@/ui/alert"
import { Button, buttonStyle } from "@/ui/button"
import { Card } from "@/ui/card"
import { EmptyState } from "@/ui/empty-state"
import { Tabs } from "@/ui/tabs"

export function Home() {
  const { viewer, moves, isOpen } = useStudio()
  const [params, setParams] = useSearchParams()
  const tab = params.get("show")
  const scope =
    viewer.seesAll && params.get("who") === "studio" ? "studio" : "mine"
  const set = (key: string, value?: string) =>
    setParams((old) => {
      const next = new URLSearchParams(old)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    })
  const call = callStartingSoon()
  const showCall = call && isOpen(`${call.id}-call`)

  const todays = needsToday(moves, viewer, scope).filter(
    (move) => !isNextCall(move)
  )
  const picked = viewer.apps.find((id) => id === tab)
  const shown = picked ? todays.filter((move) => move.app === picked) : todays
  const us = shown.filter(onUs)
  const them = shown.filter((move) => !onUs(move))
  const late = todays.filter(isLate).length

  return (
    <>
      <PageHead
        title="What needs you today"
        aside={
          viewer.seesAll && (
            <div role="group" aria-label="Whose work" className="flex gap-1">
              <Button
                variant={scope === "mine" ? "outline" : "ghost"}
                aria-pressed={scope === "mine"}
                onClick={() => set("who")}
              >
                Mine
              </Button>
              <Button
                variant={scope === "studio" ? "outline" : "ghost"}
                aria-pressed={scope === "studio"}
                onClick={() => set("who", "studio")}
              >
                Whole studio
              </Button>
            </div>
          )
        }
      >
        {formatLongDate(today)}.{" "}
        {scope === "studio"
          ? "The whole studio"
          : `Your work, ${person(viewer.id).name.split(" ")[0]}`}
        : {plural(todays.length, "thing")}, {late} of them late.
      </PageHead>

      {showCall && (
        <Alert
          tone="brand"
          icon={<PhoneIcon />}
          title={`${call.name} call in ${minutesUntil(call.call!.at, now)} minutes`}
          action={
            <Link
              to={`/clients/${call.id}`}
              className={buttonStyle({
                variant: "outline",
                className: "border-transparent text-foreground",
              })}
            >
              Get ready for the call
            </Link>
          }
        >
          {call.call!.topic}, with {call.call!.with.join(" and ")}
        </Alert>
      )}

      <Tabs
        label="Show work from"
        value={picked ?? "all"}
        onChange={(next) => set("show", next === "all" ? undefined : next)}
        options={[
          { value: "all", label: "All", count: todays.length },
          ...viewer.apps.map((id) => ({
            value: id,
            label: app(id).name,
            count: todays.filter((move) => move.app === id).length,
          })),
        ]}
      >
        {shown.length === 0 ? (
          <Card>
            <EmptyState
              icon={<CircleCheckIcon />}
              title={
                picked
                  ? `Nothing in ${app(picked).name} needs you today`
                  : "Nothing needs you today"
              }
            >
              Everything due by today is done. New work shows up here on the day
              it is due.
            </EmptyState>
          </Card>
        ) : (
          <div className="grid items-start gap-4 lg:gap-5 @3xl:grid-cols-2">
            <Card
              tone="us"
              title="Waiting on us"
              note={scope === "mine" ? "Yours to do today" : "Ours to do today"}
              aside={<Count>{us.length}</Count>}
              flush
            >
              <MovesOrNone moves={us} label="Waiting on us">
                Nothing here is waiting on us.
              </MovesOrNone>
            </Card>
            <Card
              tone="client"
              title="Waiting on others"
              note={
                scope === "mine"
                  ? "Due by today, so yours to chase"
                  : "Due by today, so chase them"
              }
              aside={<Count>{them.length}</Count>}
              flush
            >
              <MovesOrNone moves={them} label="Waiting on others">
                Nobody owes us anything here.
              </MovesOrNone>
            </Card>
          </div>
        )}
      </Tabs>
    </>
  )
}

export const Count = ({ children }: { children: number }) => (
  <span className="text-3xl font-semibold tabular-nums">{children}</span>
)

export const MovesOrNone = ({
  moves,
  label,
  hideClient,
  children,
}: {
  moves: OpenMove[]
  label: string
  hideClient?: boolean
  children: string
}) =>
  moves.length > 0 ? (
    <MoveTable label={label} moves={moves} hideClient={hideClient} />
  ) : (
    <p className="p-4 text-soft">{children}</p>
  )
