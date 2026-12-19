import type { ReactNode } from "react"
import { MailIcon, PhoneIcon } from "lucide-react"
import { Link, useParams } from "react-router"
import { WhoTag } from "@/components/move-tags"
import { PageHead } from "@/components/page-head"
import { APPS } from "@/lib/apps"
import {
  candidates,
  client as findClient,
  deals,
  invoices,
  now,
  person,
  projects,
  today,
  type Client,
} from "@/lib/data"
import {
  formatDate,
  formatMoney,
  formatWhen,
  minutesUntil,
  plural,
} from "@/lib/format"
import {
  inTheirApps,
  lastClientMessage,
  needsReply,
  onUs,
  withClient,
  type AppId,
} from "@/lib/moves"
import { useStudio } from "@/lib/studio"
import { invoiceStatus, payBy } from "@/lib/money"
import { buttonStyle } from "@/ui/button"
import { Card } from "@/ui/card"
import { Cell, Row, Table } from "@/ui/table"
import { Tag } from "@/ui/tag"
import { Count, MovesOrNone } from "./home"
import { NotFound } from "./not-found"

export function ClientPage() {
  const client = findClient(useParams().id ?? null)
  return client ? <Brief key={client.id} client={client} /> : <NotFound />
}

/** Read top to bottom before a call: what they said, who owes what, the rest. */
function Brief({ client }: { client: Client }) {
  const { viewer, moves, isOpen } = useStudio()
  const open = withClient(inTheirApps(moves, viewer), client.id)
  const us = open.filter(onUs)
  const them = open.filter((move) => !onUs(move))
  const last = lastClientMessage(client)
  // Newest first, so what comes before theirs in the list is our answer to it.
  const lastIndex = last ? client.messages.indexOf(last) : 0
  const answer = lastIndex > 0 ? client.messages[0] : undefined
  const earlier = client.messages.slice(lastIndex + 1)
  const hidden = APPS.filter((a) => !viewer.apps.includes(a.id))
  const unanswered =
    last && needsReply(client) && isOpen(last.id) && isOpen(`${client.id}-call`)

  return (
    <>
      <PageHead
        title={client.name}
        aside={
          <a
            href={`mailto:${client.contacts[0].email}`}
            className={buttonStyle({
              variant: "outline",
              className: "max-sm:hidden",
            })}
          >
            <MailIcon aria-hidden />
            Email {client.contacts[0].name.split(" ")[0]}
          </a>
        }
      >
        <CallLine client={client} />
      </PageHead>

      {/* The two lists stack on a phone, so both totals are said up front. */}
      <p data-totals className="flex flex-wrap gap-2 @3xl:hidden">
        <Tag tone="us">Waiting on us: {us.length}</Tag>
        <Tag tone="client">Waiting on client: {them.length}</Tag>
      </p>

      <Card className="shrink-0">
        {last ? (
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-base font-semibold">Last thing they said</h2>
              {unanswered && <Tag tone="us">Needs an answer</Tag>}
            </div>
            <blockquote className="max-w-[80ch] text-base text-pretty lg:text-xl">
              “{last.text}”
            </blockquote>
            <p className="text-soft">
              <span className="font-semibold text-foreground">{last.name}</span>{" "}
              · {formatWhen(last.at, today)} · {last.channel}
            </p>
            {answer && (
              <p className="border-t pt-2">
                <b className="font-semibold">We answered:</b> “{answer.text}”{" "}
                <span className="text-soft">
                  {answer.name} · {formatWhen(answer.at, today)}
                </span>
              </p>
            )}
          </div>
        ) : (
          <p className="text-soft">They have not written to us yet.</p>
        )}
      </Card>

      <div className="grid items-start gap-4 lg:gap-5 @3xl:grid-cols-2">
        <Card
          tone="us"
          title="Waiting on us"
          note={us.length === 0 ? "Nothing to prepare" : "Have an answer ready"}
          aside={<Count>{us.length}</Count>}
          flush
        >
          <MovesOrNone moves={us} label="Waiting on us" hideClient>
            We owe them nothing right now.
          </MovesOrNone>
        </Card>
        <Card
          tone="client"
          title="Waiting on the client"
          note={
            them.length === 0
              ? "Nothing to ask for"
              : client.call
                ? `Ask ${client.name} on the call`
                : "No call booked, so ask by message"
          }
          aside={<Count>{them.length}</Count>}
          flush
        >
          <MovesOrNone moves={them} label="Waiting on the client" hideClient>
            They owe us nothing right now.
          </MovesOrNone>
        </Card>
      </div>

      <Everything client={client} />

      {hidden.length > 0 && (
        <p className="text-soft">
          {new Intl.ListFormat("en-GB").format(hidden.map((a) => a.name))} are
          not among your apps, so they are left out of this page.
        </p>
      )}

      <div className="grid items-start gap-4 lg:gap-5 @3xl:grid-cols-[3fr_2fr]">
        <Card title="Earlier messages" flush>
          {earlier.length > 0 ? (
            <div className="border-t">
              <Table
                label="Earlier messages"
                hideHead
                columns={[{ label: "Message" }]}
              >
                {earlier.map((message) => (
                  <Row
                    key={message.id}
                    title={
                      message.from === "us"
                        ? `${message.name} (us)`
                        : message.name
                    }
                    detail={
                      <>
                        {formatWhen(message.at, today)} · {message.channel}
                        <span className="block text-sm text-foreground">
                          {message.text}
                        </span>
                      </>
                    }
                  />
                ))}
              </Table>
            </div>
          ) : (
            <p className="px-4 pb-4 text-soft">Nothing before this one.</p>
          )}
        </Card>
        <Card title="People" flush>
          <Table
            label={`People for ${client.name}`}
            hideHead
            columns={[{ label: "Name" }]}
          >
            {client.contacts.map((contact) => (
              <Row
                key={contact.email}
                title={contact.name}
                detail={
                  <>
                    {contact.role} ·{" "}
                    <a
                      href={`mailto:${contact.email}`}
                      className="rounded-sm underline decoration-input hover:text-foreground"
                    >
                      {contact.email}
                    </a>
                  </>
                }
              />
            ))}
            <Row
              title={`${person(client.lead).name} (us)`}
              detail={`${person(client.lead).role}, looks after this client`}
            />
          </Table>
        </Card>
      </div>
    </>
  )
}

function CallLine({ client }: { client: Client }) {
  if (!client.call) return <>{client.industry}. No call booked.</>
  const { at, topic, with: guests } = client.call
  const minutes = minutesUntil(at, now)
  return (
    <>
      <span className="font-semibold text-foreground">
        <PhoneIcon className="mr-1 inline size-4 align-[-3px]" aria-hidden />
        {minutes <= 60
          ? `Call in ${minutes} minutes`
          : `Call ${formatWhen(at, today)}`}
      </span>{" "}
      with {guests.join(" and ")}. {topic}.
    </>
  )
}

/** One card for each app: the figure to know, then the records behind it. */
function Everything({ client }: { client: Client }) {
  const { viewer, moveOf, done } = useStudio()
  const theirs = <T extends { clientId: string | null }>(records: T[]) =>
    records.filter((record) => record.clientId === client.id)

  const work = theirs(projects)
  const active = work.filter((p) => p.stage !== "Delivered")
  const bills = theirs(invoices).map((i) => ({
    ...i,
    now: invoiceStatus(i, done),
  }))
  const owed = bills.filter((i) => i.now === "Sent" || i.now === "Overdue")
  const overdue = owed.filter((i) => i.now === "Overdue")
  const total = (list: { amount: number }[]) =>
    list.reduce((sum, { amount }) => sum + amount, 0)
  const pipeline = theirs(deals)
  const people = theirs(candidates)

  const who = ({ id }: { id: string }) => {
    const move = moveOf(id)
    return move && <WhoTag who={move.who} />
  }

  const cards: {
    id: AppId
    title: string
    figure: string
    none: string
    rows: { id: string; title: string; detail: ReactNode; end: ReactNode }[]
  }[] = [
    {
      id: "projects",
      title: "Projects",
      figure: `${active.length} active`,
      none: "No projects yet.",
      rows: work.map((p) => ({
        id: p.id,
        title: p.name,
        detail: `${p.stage} · ${p.stage === "Delivered" ? "delivered" : "due"} ${formatDate(p.delivery)}`,
        end: who(p),
      })),
    },
    {
      id: "finance",
      title: "Money",
      figure: owed.length
        ? `${formatMoney(total(owed))} owed${overdue.length ? `, ${formatMoney(total(overdue))} overdue` : ""}`
        : "Nothing owed",
      none: "No invoices yet.",
      rows: bills.map((i) => ({
        id: i.id,
        title: i.name,
        detail: [
          i.id,
          formatMoney(i.amount),
          payBy(i, i.now) && `due ${formatDate(payBy(i, i.now)!)}`,
        ]
          .filter(Boolean)
          .join(" · "),
        end: <InvoiceTag status={i.now} />,
      })),
    },
    {
      id: "sales",
      title: "Sales",
      figure: plural(
        pipeline.filter((d) => d.stage !== "Won").length,
        "open deal"
      ),
      none: "Nothing being sold to them now.",
      rows: pipeline.map((d) => ({
        id: d.id,
        title: d.name,
        detail: `${d.stage} · ${formatMoney(d.value)}`,
        end: who(d),
      })),
    },
    {
      id: "hiring",
      title: "Hiring for them",
      figure: plural(people.length, "candidate"),
      none: "No open roles for this client.",
      rows: people.map((c) => ({
        id: c.id,
        title: c.name,
        detail: `${c.role} · ${c.stage}`,
        end: who(c),
      })),
    },
  ]

  return (
    <div className="grid gap-4 lg:gap-5 @3xl:grid-cols-2">
      {cards
        .filter((card) => viewer.apps.includes(card.id))
        .map((card) => (
          <Card
            key={card.id}
            title={card.title}
            note={card.figure}
            aside={
              <Link
                to={`/${card.id}?q=${encodeURIComponent(client.name)}`}
                className="rounded-sm text-xs font-semibold whitespace-nowrap text-brand hover:underline"
              >
                Open in {APPS.find((a) => a.id === card.id)!.name}
              </Link>
            }
            flush
          >
            {card.rows.length > 0 ? (
              <div className="border-t">
                <Table
                  label={card.title}
                  hideHead
                  columns={[
                    { label: "Name" },
                    { label: "Where it stands", className: "w-px" },
                  ]}
                >
                  {card.rows.map((row) => (
                    <Row key={row.id} title={row.title} detail={row.detail}>
                      <Cell className="w-px">{row.end}</Cell>
                    </Row>
                  ))}
                </Table>
              </div>
            ) : (
              <p className="px-4 pb-4 text-soft">{card.none}</p>
            )}
          </Card>
        ))}
    </div>
  )
}

export function InvoiceTag({ status }: { status: string }) {
  const tone =
    status === "Overdue" ? "late" : status === "Paid" ? "good" : "neutral"
  return <Tag tone={tone}>{status}</Tag>
}
