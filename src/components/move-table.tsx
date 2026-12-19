import { CheckIcon } from "lucide-react"
import { Link } from "react-router"
import { app } from "@/lib/apps"
import { client, person } from "@/lib/data"
import { onUs, type OpenMove } from "@/lib/moves"
import { useStudio } from "@/lib/studio"
import { Button } from "@/ui/button"
import { Cell, Row, Table } from "@/ui/table"
import { DueTag } from "./move-tags"

const DUE = "hidden w-px @lg:table-cell"

/** Open moves, from any app, in the same row. */
export function MoveTable({
  label,
  moves,
  hideClient = false,
}: {
  label: string
  moves: OpenMove[]
  /** On a client's own page their name is already in the title. */
  hideClient?: boolean
}) {
  const { markDone } = useStudio()
  return (
    <div className="@container">
      <Table
        label={label}
        hideHead
        columns={[
          { label: "What" },
          { label: "Due", className: DUE },
          { label: "Mark", className: "w-px" },
        ]}
      >
        {moves.map((move) => {
          const { icon: Icon, name } = app(move.app)
          const from = client(move.clientId)
          const owner = person(move.owner).name.split(" ")[0]
          // The client's name is the link, so do not say it twice.
          const showClient =
            !hideClient && from && !move.what.includes(from.name)
          return (
            <Row
              key={move.id}
              title={
                <Link
                  to={
                    move.app === "clients"
                      ? `/clients/${move.clientId}`
                      : `/${move.app}?q=${move.id}`
                  }
                  className="rounded-sm hover:underline"
                >
                  {move.what}
                </Link>
              }
              detail={
                <>
                  <span className="inline-flex items-center gap-1 align-top font-semibold">
                    <Icon className="size-3.5" aria-hidden />
                    {name}
                  </span>
                  {" · "}
                  {move.about}
                  {showClient && (
                    <>
                      {" · "}
                      <Link
                        to={`/clients/${from.id}`}
                        className="rounded-sm underline decoration-input hover:text-foreground"
                      >
                        {from.name}
                      </Link>
                    </>
                  )}
                  {" · "}
                  {onUs(move) ? owner : `${owner} to chase`}
                  <span className="mt-1 block @lg:hidden">
                    <DueTag move={move} />
                  </span>
                </>
              }
            >
              <Cell className={DUE}>
                <DueTag move={move} />
              </Cell>
              <Cell className="w-px">
                <Button
                  variant="outline"
                  size="small"
                  aria-label={`${onUs(move) ? "Done" : "Got it"}: ${move.what}`}
                  onClick={(e) => {
                    // This row goes away, so hand the focus to its neighbour.
                    const row = e.currentTarget.closest("tr")
                    const near =
                      row?.nextElementSibling ?? row?.previousElementSibling
                    const next =
                      near?.querySelector("button") ??
                      document.getElementById("content")
                    next?.focus({ preventScroll: true })
                    markDone(move)
                  }}
                >
                  <CheckIcon aria-hidden />
                  {onUs(move) ? "Done" : "Got it"}
                </Button>
              </Cell>
            </Row>
          )
        })}
      </Table>
    </div>
  )
}
