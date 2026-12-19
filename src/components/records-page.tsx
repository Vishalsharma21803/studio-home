import { useState, type ReactNode } from "react"
import { SearchIcon, SearchXIcon } from "lucide-react"
import { Link, useLocation, useSearchParams } from "react-router"
import { app } from "@/lib/apps"
import { client, type Move, type Who } from "@/lib/data"
import type { AppId } from "@/lib/moves"
import { useStudio } from "@/lib/studio"
import { NoAccess } from "@/pages/not-found"
import { Button } from "@/ui/button"
import { Card } from "@/ui/card"
import { EmptyState } from "@/ui/empty-state"
import { Input } from "@/ui/input"
import { Cell, Row, Table, type Column } from "@/ui/table"
import { Tabs } from "@/ui/tabs"
import { DueTag, WhoTag } from "./move-tags"
import { PageHead } from "./page-head"

export type RecordRow = {
  id: string
  title: ReactNode
  detail: ReactNode
  /** Extra text that search should find. */
  search: string
  /** Who this record waits on. Empty means nothing is open. */
  waitsOn: Who[]
  cells: ReactNode[]
}

/** All five apps are this page, so learning one is learning all of them. */
export function RecordsPage({
  id,
  summary,
  them,
  placeholder,
  columns,
  rows,
}: {
  id: AppId
  summary: ReactNode
  /** Who the other side is here: "client" or "candidate". */
  them: "client" | "candidate"
  placeholder: string
  columns: Column[]
  rows: RecordRow[]
}) {
  const { viewer } = useStudio()
  const [params, setParams] = useSearchParams()
  const urlQuery = params.get("q") ?? ""
  // The address follows the search box a moment later. Keeping the text here
  // means fast typing never loses a letter.
  const typed = useLocation().state === "typed"
  const [query, setQuery] = useState(urlQuery)
  const [seen, setSeen] = useState(urlQuery)
  if (urlQuery !== seen) {
    setSeen(urlQuery)
    if (!typed) setQuery(urlQuery)
  }
  const { name } = app(id)
  if (!viewer.apps.includes(id)) return <NoAccess name={name} />

  const tab = params.get("show") ?? "all"
  const set = (key: string, value: string) =>
    setParams(
      (old) => {
        const next = new URLSearchParams(old)
        if (value && value !== "all") next.set(key, value)
        else next.delete(key)
        return next
      },
      key === "q" ? { replace: true, state: "typed" } : undefined
    )

  const words = query.toLowerCase().split(/\s+/)
  const found = rows.filter((row) =>
    words.every((word) => row.search.toLowerCase().includes(word))
  )
  const inTab = (row: RecordRow, value: string) =>
    value === "us"
      ? row.waitsOn.includes("us")
      : value === "them"
        ? row.waitsOn.some((who) => who !== "us")
        : value === "none"
          ? row.waitsOn.length === 0
          : true
  const options = [
    { value: "all", label: "All" },
    { value: "us", label: "Waiting on us" },
    { value: "them", label: `Waiting on ${them}` },
    { value: "none", label: "Nothing open" },
  ].map((option) => ({
    ...option,
    count: found.filter((row) => inTab(row, option.value)).length,
  }))
  const picked = options.find((option) => option.value === tab) ?? options[0]
  const shown = found.filter((row) => inTab(row, picked.value))

  return (
    <>
      <PageHead
        title={name}
        aside={
          <Input
            id="search"
            type="search"
            label={`Search ${name.toLowerCase()}`}
            hideLabel
            icon={<SearchIcon />}
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              set("q", e.target.value)
            }}
            className="w-full sm:w-72"
          />
        }
      >
        {summary}
      </PageHead>
      <Tabs
        label={`Filter ${name.toLowerCase()}`}
        value={picked.value}
        onChange={(value) => set("show", value)}
        options={options}
      >
        <Card flush>
          {shown.length > 0 ? (
            <Table label={name} columns={columns}>
              {shown.map((row) => (
                <Row key={row.id} title={row.title} detail={row.detail}>
                  {row.cells.map((cell, i) => (
                    <Cell key={i} className={columns[i + 1].className}>
                      {cell}
                    </Cell>
                  ))}
                </Row>
              ))}
            </Table>
          ) : (
            <EmptyState
              icon={<SearchXIcon />}
              title={query ? "No matches" : "Nothing here"}
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("")
                    setParams({})
                  }}
                >
                  Show all
                </Button>
              }
            >
              {query
                ? `Nothing matches “${query}” here. Check the spelling or show everything.`
                : "This tab is empty right now."}
            </EmptyState>
          )}
        </Card>
      </Tabs>
    </>
  )
}

/** The last column of every app: whose move it is, what, and by when. */
export function NextMove({ id, move }: { id: string; move: Move | null }) {
  const { isOpen } = useStudio()
  if (!move || !isOpen(id))
    return <span className="text-soft">Nothing open</span>
  return (
    <div className="grid justify-items-start gap-1">
      <span className="flex flex-wrap gap-1">
        <WhoTag who={move.who} />
        <DueTag move={move} />
      </span>
      <span>{move.what}</span>
    </div>
  )
}

export function ClientLink({ id }: { id: string | null }) {
  const found = client(id)
  return found ? (
    <Link
      to={`/clients/${found.id}`}
      className="rounded-sm underline decoration-input underline-offset-2 hover:decoration-current"
    >
      {found.name}
    </Link>
  ) : (
    <span className="text-soft">The studio</span>
  )
}
