import assert from "node:assert/strict"
import { test } from "node:test"
import {
  candidates,
  clients,
  deals,
  invoices,
  projects,
  team,
} from "../src/lib/data.ts"
import { addDays, formatDue, minutesUntil } from "../src/lib/format.ts"
import { invoiceStatus } from "../src/lib/money.ts"
import {
  allMoves,
  callStartingSoon,
  inTheirApps,
  needsToday,
  onUs,
  openMoves,
  withClient,
  type Viewer,
} from "../src/lib/moves.ts"

const head: Viewer = {
  id: "meera",
  apps: ["projects", "clients", "finance", "hiring", "sales"],
  seesAll: true,
}
const editor: Viewer = {
  id: "dev",
  apps: ["projects", "clients"],
  seesAll: false,
}

test("every record points at a real client and teammate", () => {
  const clientIds = new Set(clients.map((c) => c.id))
  const teamIds = new Set(team.map((p) => p.id))
  for (const r of [...projects, ...invoices, ...candidates, ...deals])
    assert.ok(r.clientId === null || clientIds.has(r.clientId), r.id)
  for (const move of allMoves) assert.ok(teamIds.has(move.owner), move.id)
  for (const p of projects) assert.ok(teamIds.has(p.lead), p.id)
  const ids = allMoves.map((move) => move.id)
  assert.equal(new Set(ids).size, ids.length)
})

test("messages are stored newest first", () => {
  for (const { id, messages } of clients) {
    const times = messages.map((m) => m.at)
    assert.deepEqual(times, times.toSorted().reverse(), id)
  }
})

test("home covers all five apps, and only what is due by today", () => {
  const moves = needsToday(allMoves, head, "studio")
  assert.deepEqual(new Set(moves.map((move) => move.app)), new Set(head.apps))
  assert.ok(moves.every((move) => move.due <= "2026-11-20"))
  assert.equal(moves.filter(onUs).length, 12)
  assert.equal(moves.filter((move) => !onUs(move)).length, 8)
})

test("the studio head's own list is short and still spans all five apps", () => {
  const moves = needsToday(allMoves, head)
  assert.ok(moves.every((move) => move.owner === "meera"))
  assert.equal(moves.length, 6)
  assert.deepEqual(new Set(moves.map((move) => move.app)), new Set(head.apps))
})

test("the editor only sees their own work in their two apps", () => {
  const moves = needsToday(allMoves, editor)
  assert.deepEqual(needsToday(allMoves, editor, "studio"), moves)
  assert.equal(moves.length, 4)
  assert.ok(moves.every((move) => move.owner === "dev"))
  assert.ok(inTheirApps(allMoves, editor).every((m) => m.app !== "finance"))
})

test("a client's list leaves out hiring and the call itself", () => {
  const moves = withClient(allMoves, "marigold")
  assert.deepEqual(
    moves.map((move) => [move.id, move.who]),
    [
      ["INV-118", "client"],
      ["PRJ-302", "client"],
      ["PRJ-301", "us"],
      ["PRJ-303", "us"],
      ["DEAL-41", "client"],
      ["INV-124", "client"],
    ]
  )
})

test("an unanswered message asks for a reply, unless a call is today", () => {
  const replies = allMoves.filter((m) => m.what.startsWith("Reply"))
  assert.deepEqual(
    replies.map((m) => m.clientId),
    ["oakline", "lumen"]
  )
})

test("dates, calls and overdue invoices", () => {
  assert.equal(callStartingSoon()?.id, "marigold")
  assert.equal(minutesUntil("2026-11-20T10:10", "2026-11-20T10:00"), 10)
  assert.equal(formatDue("2026-11-18", "2026-11-20"), "2 days late")
  assert.equal(formatDue("2026-11-20", "2026-11-20", "15:00"), "Today, 15:00")
  assert.equal(formatDue("2026-11-24", "2026-11-20"), "Tue 24 Nov")
  assert.equal(addDays("2026-11-30", 1), "2026-12-01")
  const overdue = invoices.filter((i) => invoiceStatus(i) === "Overdue")
  assert.deepEqual(
    overdue.map((i) => i.id),
    ["INV-118", "INV-115"]
  )
})

test("sending an invoice makes paying it the client's move", () => {
  const before = openMoves([]).map((m) => m.id)
  const after = openMoves(["INV-126"]).map((m) => m.id)
  assert.ok(before.includes("INV-126") && !before.includes("INV-126-pay"))
  assert.ok(!after.includes("INV-126") && after.includes("INV-126-pay"))
  const draft = invoices.find((i) => i.id === "INV-126")!
  assert.equal(invoiceStatus(draft), "Draft")
  assert.equal(invoiceStatus(draft, ["INV-126"]), "Sent")
  assert.equal(invoiceStatus(draft, ["INV-126", "INV-126-pay"]), "Paid")
})
