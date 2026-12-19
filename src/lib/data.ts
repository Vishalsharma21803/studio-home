import candidatesJson from "../../data/candidates.json" with { type: "json" }
import clientsJson from "../../data/clients.json" with { type: "json" }
import dealsJson from "../../data/deals.json" with { type: "json" }
import invoicesJson from "../../data/invoices.json" with { type: "json" }
import peopleJson from "../../data/people.json" with { type: "json" }
import projectsJson from "../../data/projects.json" with { type: "json" }

/** Who has to act next. */
export type Who = "us" | "client" | "candidate"

/**
 * The one thing all five apps share: whose move it is, what it is, and by when.
 * `owner` is the teammate who does it, or who chases it.
 */
export type Move = {
  who: Who
  what: string
  owner: string
  /** YYYY-MM-DD */
  due: string
  /** HH:MM, only for things with a fixed time */
  time?: string
}

export type Person = { id: string; name: string; role: string }
export type Message = {
  id: string
  from: "client" | "us"
  /** They asked for something, so silence would leave them waiting. */
  asks?: boolean
  name: string
  at: string
  channel: string
  text: string
}
export type Client = {
  id: string
  name: string
  industry: string
  lead: string
  contacts: { name: string; role: string; email: string }[]
  call: { at: string; topic: string; with: string[] } | null
  /** Newest first. */
  messages: Message[]
}
export type Project = {
  id: string
  name: string
  clientId: string
  stage: string
  lead: string
  delivery: string
  move: Move | null
}
export type Invoice = {
  id: string
  name: string
  clientId: string
  amount: number
  status: "Draft" | "Sent" | "Paid"
  issued: string | null
  due: string | null
  move: Move | null
  /** Once we have sent it, the next move is theirs. */
  then?: Move
}
export type Candidate = {
  id: string
  name: string
  role: string
  /** The client they would work for, if the role is for one. */
  clientId: string | null
  stage: string
  applied: string
  move: Move | null
}
export type Deal = {
  id: string
  name: string
  clientId: string
  value: number
  stage: string
  owner: string
  move: Move | null
}

export const now = peopleJson.now
export const today = now.slice(0, 10)
export const team: Person[] = peopleJson.team
export const clients = clientsJson as Client[]
export const projects = projectsJson as Project[]
export const invoices = invoicesJson as Invoice[]
export const candidates = candidatesJson as Candidate[]
export const deals = dealsJson as Deal[]

export const person = (id: string) => team.find((p) => p.id === id)!
export const client = (id: string | null) => clients.find((c) => c.id === id)
