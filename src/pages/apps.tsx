import {
  ClientLink,
  NextMove,
  RecordsPage,
  type RecordRow,
} from "@/components/records-page"
import { WhoTag } from "@/components/move-tags"
import {
  candidates,
  client,
  clients,
  deals,
  invoices,
  person,
  projects,
  today,
  type Move,
} from "@/lib/data"
import { formatDate, formatMoney, formatWhen, plural } from "@/lib/format"
import { invoiceStatus } from "@/lib/money"
import { inTheirApps, lastClientMessage, withClient } from "@/lib/moves"
import { useStudio } from "@/lib/studio"
import { Tag } from "@/ui/tag"
import { InvoiceTag } from "./client"

// Columns drop out as the table gets narrower; what they held moves under the name.
const WIDE = "hidden @4xl:table-cell"
const MID = "hidden @2xl:table-cell"
const NARROW = "@2xl:hidden"
const MOVE = { label: "Next move", className: "w-[45%] @2xl:w-[32%]" }

const clientName = (id: string | null) => client(id)?.name ?? ""
const sum = (amounts: number[]) => amounts.reduce((a, b) => a + b, 0)

function useWaitsOn() {
  const { isOpen } = useStudio()
  return (record: { id: string; move: Move | null }): RecordRow["waitsOn"] =>
    record.move && isOpen(record.id) ? [record.move.who] : []
}

export function Projects() {
  const waitsOn = useWaitsOn()
  const active = projects.filter((p) => p.stage !== "Delivered")
  const blocked = active.filter((p) => p.stage === "Blocked").length
  return (
    <RecordsPage
      id="projects"
      them="client"
      summary={`${active.length} active, ${blocked} blocked.`}
      placeholder="Project, client or ID"
      columns={[
        { label: "Project" },
        { label: "Client", className: MID },
        { label: "Stage", className: MID },
        { label: "Lead", className: WIDE },
        { label: "Delivery", className: WIDE },
        MOVE,
      ]}
      rows={projects.map((p) => ({
        id: p.id,
        title: p.name,
        detail: (
          <>
            {p.id}
            <span className={NARROW}>
              {" · "}
              <ClientLink id={p.clientId} /> · {p.stage}
            </span>
          </>
        ),
        search: `${p.id} ${p.name} ${clientName(p.clientId)} ${person(p.lead).name} ${p.stage}`,
        waitsOn: waitsOn(p),
        cells: [
          <ClientLink id={p.clientId} />,
          <Tag tone={p.stage === "Delivered" ? "good" : "neutral"}>
            {p.stage}
          </Tag>,
          person(p.lead).name,
          formatDate(p.delivery),
          <NextMove id={p.id} move={p.move} />,
        ],
      }))}
    />
  )
}

export function Clients() {
  const { viewer, moves } = useStudio()
  const visible = inTheirApps(moves, viewer)
  const calls = clients.filter((c) => c.call?.at.startsWith(today)).length
  return (
    <RecordsPage
      id="clients"
      them="client"
      summary={`${clients.length} clients, ${plural(calls, "call")} today.`}
      placeholder="Client or contact"
      columns={[
        { label: "Client" },
        { label: "Last thing they said", className: `${MID} w-[42%]` },
        { label: "Next call", className: WIDE },
        { label: "Open now", className: "w-[45%] @2xl:w-[24%]" },
      ]}
      rows={clients.map((c) => {
        const open = withClient(visible, c.id)
        const us = open.filter((move) => move.who === "us").length
        const them = open.filter((move) => move.who !== "us").length
        const last = lastClientMessage(c)
        return {
          id: c.id,
          title: <ClientLink id={c.id} />,
          detail: (
            <>
              {c.industry} · {c.contacts[0].name}
              {c.call && (
                <span className="@4xl:hidden">
                  {" · Call "}
                  {formatWhen(c.call.at, today)}
                </span>
              )}
              {last && (
                <span className={`mt-1 line-clamp-3 ${NARROW}`}>
                  “{last.text}”
                </span>
              )}
            </>
          ),
          search: `${c.name} ${c.industry} ${c.contacts.map((p) => p.name).join(" ")}`,
          waitsOn: [
            ...(us ? (["us"] as const) : []),
            ...(them ? (["client"] as const) : []),
          ],
          cells: [
            last && (
              <>
                <span className="line-clamp-2">{last.text}</span>
                <span className="text-xs text-soft">
                  {last.name}, {formatWhen(last.at, today)}
                </span>
              </>
            ),
            c.call ? (
              formatWhen(c.call.at, today)
            ) : (
              <span className="text-soft">None booked</span>
            ),
            <span className="grid gap-1">
              {us > 0 && (
                <span className="flex items-center gap-2">
                  <WhoTag who="us" />
                  <b className="tabular-nums">{us}</b>
                </span>
              )}
              {them > 0 && (
                <span className="flex items-center gap-2">
                  <WhoTag who="client" />
                  <b className="tabular-nums">{them}</b>
                </span>
              )}
              {us + them === 0 && (
                <span className="text-soft">Nothing open</span>
              )}
            </span>,
          ],
        }
      })}
    />
  )
}

export function Finance() {
  const waitsOn = useWaitsOn()
  const sent = invoices.filter((i) => i.status === "Sent")
  const overdue = sent.filter((i) => invoiceStatus(i) === "Overdue")
  return (
    <RecordsPage
      id="finance"
      them="client"
      summary={`${formatMoney(sum(sent.map((i) => i.amount)))} owed to us, ${formatMoney(sum(overdue.map((i) => i.amount)))} of it overdue.`}
      placeholder="Invoice, client or ID"
      columns={[
        { label: "Invoice" },
        { label: "Client", className: MID },
        { label: "Amount", className: `${MID} text-right` },
        { label: "Status", className: MID },
        { label: "Pay by", className: WIDE },
        MOVE,
      ]}
      rows={invoices.map((i) => {
        const status = invoiceStatus(i)
        return {
          id: i.id,
          title: i.name,
          detail: (
            <>
              {i.id}
              <span className={NARROW}>
                {" · "}
                <ClientLink id={i.clientId} /> · {formatMoney(i.amount)} ·{" "}
                {status}
              </span>
            </>
          ),
          search: `${i.id} ${i.name} ${clientName(i.clientId)} ${status}`,
          waitsOn: waitsOn(i),
          cells: [
            <ClientLink id={i.clientId} />,
            <span className="tabular-nums">{formatMoney(i.amount)}</span>,
            <InvoiceTag status={status} />,
            i.due ? (
              formatDate(i.due)
            ) : (
              <span className="text-soft">Not sent</span>
            ),
            <NextMove id={i.id} move={i.move} />,
          ],
        }
      })}
    />
  )
}

export function Hiring() {
  const waitsOn = useWaitsOn()
  const open = candidates.filter((c) => c.stage !== "Hired")
  return (
    <RecordsPage
      id="hiring"
      them="candidate"
      summary={`${open.length} candidates for ${new Set(open.map((c) => c.role)).size} roles.`}
      placeholder="Candidate, role or client"
      columns={[
        { label: "Candidate" },
        { label: "Role", className: MID },
        { label: "Will work for", className: MID },
        { label: "Stage", className: WIDE },
        { label: "Applied", className: WIDE },
        MOVE,
      ]}
      rows={candidates.map((c) => ({
        id: c.id,
        title: c.name,
        detail: (
          <>
            {c.id}
            <span className={NARROW}>
              {" "}
              · {c.role} · <ClientLink id={c.clientId} />
            </span>
            <span className="@4xl:hidden"> · {c.stage}</span>
          </>
        ),
        search: `${c.id} ${c.name} ${c.role} ${clientName(c.clientId)} ${c.stage}`,
        waitsOn: waitsOn(c),
        cells: [
          c.role,
          <ClientLink id={c.clientId} />,
          <Tag tone={c.stage === "Hired" ? "good" : "neutral"}>{c.stage}</Tag>,
          formatDate(c.applied),
          <NextMove id={c.id} move={c.move} />,
        ],
      }))}
    />
  )
}

export function Sales() {
  const waitsOn = useWaitsOn()
  const open = deals.filter((d) => d.stage !== "Won")
  return (
    <RecordsPage
      id="sales"
      them="client"
      summary={`${open.length} open deals worth ${formatMoney(sum(open.map((d) => d.value)))}.`}
      placeholder="Deal, client or ID"
      columns={[
        { label: "Deal" },
        { label: "Client", className: MID },
        { label: "Value", className: `${MID} text-right` },
        { label: "Stage", className: MID },
        { label: "Owner", className: WIDE },
        MOVE,
      ]}
      rows={deals.map((d) => ({
        id: d.id,
        title: d.name,
        detail: (
          <>
            {d.id}
            <span className={NARROW}>
              {" · "}
              <ClientLink id={d.clientId} /> · {formatMoney(d.value)} ·{" "}
              {d.stage}
            </span>
          </>
        ),
        search: `${d.id} ${d.name} ${clientName(d.clientId)} ${d.stage}`,
        waitsOn: waitsOn(d),
        cells: [
          <ClientLink id={d.clientId} />,
          <span className="tabular-nums">{formatMoney(d.value)}</span>,
          <Tag tone={d.stage === "Won" ? "good" : "neutral"}>{d.stage}</Tag>,
          person(d.owner).name,
          <NextMove id={d.id} move={d.move} />,
        ],
      }))}
    />
  )
}
