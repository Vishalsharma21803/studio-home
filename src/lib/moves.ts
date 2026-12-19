import {
  candidates,
  clients,
  deals,
  invoices,
  now,
  projects,
  today,
  type Client,
  type Move,
} from "./data.ts"
import { addDays, minutesUntil } from "./format.ts"

export type AppId = "projects" | "clients" | "finance" | "hiring" | "sales"

/** A move with the record it came from, so any screen can show it. */
export type OpenMove = Move & {
  id: string
  app: AppId
  /** The record it belongs to. */
  record: string
  /** Only starts once this other move is done. */
  after?: string
  /** What it is about: a project, an invoice, a role. */
  about: string
  clientId: string | null
}

export const lastClientMessage = (client: Client) =>
  client.messages.find((message) => message.from === "client")

/** Their newest message asks for something and we have not answered. */
export const needsReply = (client: Client) =>
  client.messages[0]?.from === "client" && Boolean(client.messages[0].asks)

const callIsToday = (client: Client) => client.call?.at.slice(0, 10) === today

/** The next call, when it starts within half an hour. Home leads with it. */
export const callStartingSoon = () =>
  clients.find((client) => {
    if (!client.call) return false
    const minutes = minutesUntil(client.call.at, now)
    return minutes >= 0 && minutes <= 30
  })

function clientMoves(client: Client): OpenMove[] {
  const base = {
    record: client.id,
    app: "clients" as const,
    clientId: client.id,
    who: "us" as const,
    owner: client.lead,
  }
  const moves: OpenMove[] = []
  if (client.call && callIsToday(client))
    moves.push({
      ...base,
      id: `${client.id}-call`,
      what: `Call ${client.name}`,
      about: client.call.topic,
      due: today,
      time: client.call.at.slice(11, 16),
    })
  // A call today is the answer, so it does not need a written one as well.
  else if (needsReply(client))
    moves.push({
      ...base,
      id: client.messages[0].id,
      what: `Reply to ${client.messages[0].name}`,
      about: "Message not answered",
      due: addDays(client.messages[0].at, 1),
    })
  return moves
}

type Source = { id: string; clientId: string | null; move: Move | null }
const from = <T extends Source>(
  app: AppId,
  records: T[],
  about: (record: T) => string
): OpenMove[] =>
  records.flatMap((record) =>
    record.move
      ? [
          {
            ...record.move,
            id: record.id,
            record: record.id,
            app,
            about: about(record),
            clientId: record.clientId,
          },
        ]
      : []
  )

/** Every move in the studio, most urgent first. */
export const allMoves: OpenMove[] = [
  ...from("projects", projects, (p) => p.name),
  ...clients.flatMap(clientMoves),
  ...from("finance", invoices, (i) => i.id),
  ...invoices.flatMap((invoice): OpenMove[] =>
    invoice.then
      ? [
          {
            ...invoice.then,
            id: `${invoice.id}-pay`,
            record: invoice.id,
            after: invoice.id,
            app: "finance",
            about: invoice.id,
            clientId: invoice.clientId,
          },
        ]
      : []
  ),
  ...from("hiring", candidates, (c) => `${c.name}, ${c.role.toLowerCase()}`),
  ...from("sales", deals, (d) => d.name),
].sort(
  (a, b) =>
    a.due.localeCompare(b.due) ||
    (a.time ?? "99").localeCompare(b.time ?? "99") ||
    a.id.localeCompare(b.id)
)

/** What is open once these moves are done. */
export const openMoves = (done: string[]) =>
  allMoves.filter(
    (move) =>
      !done.includes(move.id) && (!move.after || done.includes(move.after))
  )

export type Viewer = {
  id: string
  apps: AppId[]
  /** May also look at everyone's work on Home, not only their own. */
  seesAll: boolean
}

/** What this person may see: only their apps. */
export const inTheirApps = (moves: OpenMove[], viewer: Viewer) =>
  moves.filter((move) => viewer.apps.includes(move.app))

/**
 * What stands between us and one client. Hiring is left out, because there we
 * wait on a candidate, and so is the call itself.
 */
export const withClient = (moves: OpenMove[], clientId: string) =>
  moves.filter(
    (move) =>
      move.clientId === clientId &&
      move.app !== "hiring" &&
      move.id !== `${clientId}-call`
  )

/** The call that is about to start. Home shows it above everything else. */
export const isNextCall = (move: OpenMove) =>
  move.id === `${callStartingSoon()?.id}-call`

export type Scope = "mine" | "studio"

/** Late or due today, in their apps. Their own, unless they ask for all. */
export const needsToday = (
  moves: OpenMove[],
  viewer: Viewer,
  scope: Scope = "mine"
) =>
  inTheirApps(moves, viewer).filter(
    (move) =>
      move.due <= today &&
      (move.owner === viewer.id || (scope === "studio" && viewer.seesAll))
  )

export const isLate = (move: { due: string }) => move.due < today
export const onUs = (move: { who: string }) => move.who === "us"
