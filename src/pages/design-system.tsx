import { useState, type ReactNode } from "react"
import { InboxIcon, PlusIcon, SearchIcon } from "lucide-react"
import { DueTag, WhoTag } from "@/components/move-tags"
import { PageHead } from "@/components/page-head"
import { useDark } from "@/lib/theme"
import { Alert } from "@/ui/alert"
import { Button } from "@/ui/button"
import { Card } from "@/ui/card"
import { EmptyState } from "@/ui/empty-state"
import { Input } from "@/ui/input"
import { Cell, Row, Table } from "@/ui/table"
import { Tabs } from "@/ui/tabs"
import { Tag } from "@/ui/tag"

const COLOURS: { group: string; note: string; tokens: [string, string][] }[] = [
  {
    group: "Meaning",
    note: "Each colour has one job. Words always say the same thing.",
    tokens: [
      ["us", "Waiting on us"],
      ["us-tint", "Behind it"],
      ["client", "Waiting on them"],
      ["client-tint", "Behind it"],
      ["late", "Late, overdue, errors"],
      ["late-tint", "Behind it"],
      ["good", "Paid, done, won"],
      ["good-tint", "Behind it"],
    ],
  },
  {
    group: "Product",
    note: "Pine green is for navigation and the main action, never for status.",
    tokens: [
      ["brand", "Main action"],
      ["sidebar", "Navigation"],
      ["sidebar-active", "Where you are"],
    ],
  },
  {
    group: "Surface and text",
    note: "Cool greys with a little green in them.",
    tokens: [
      ["background", "Page"],
      ["card", "Cards, fields"],
      ["muted", "Hover, quiet tags"],
      ["border", "Lines"],
      ["input", "Field edges"],
      ["soft", "Second-level text"],
      ["foreground", "Text"],
    ],
  },
]

const TYPE = [
  ["text-3xl", "28 / 36", "Page titles, big counts"],
  ["text-xl", "20 / 30", "What the client said"],
  ["text-base", "16 / 24", "Card and alert titles"],
  ["text-sm", "14 / 20", "Everything else"],
  ["text-xs", "12 / 16", "Tags and details"],
]

const SPACE = [
  [4, "Icon and its word"],
  [8, "Parts of one control"],
  [12, "Inside rows"],
  [16, "Inside cards, between cards on a phone"],
  [20, "Between cards on a laptop"],
  [24, "Page edges"],
  [32, "Around an empty state"],
] as const

export function DesignSystem() {
  // Reading the theme here makes the colour values follow it.
  const dark = useDark()
  const [tab, setTab] = useState("us")
  return (
    <>
      <PageHead title="Design system">
        Every page in Studio Home is built from these parts. The menu and header
        use the same colours, type and spacing. Shown in the{" "}
        {dark ? "dark" : "light"} theme.
      </PageHead>

      <Section title="Colours">
        <div className="grid gap-5">
          {COLOURS.map(({ group, note, tokens }) => (
            <div key={group} className="grid gap-2">
              <p>
                <b>{group}.</b> <span className="text-soft">{note}</span>
              </p>
              <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-4">
                {tokens.map(([token, use]) => (
                  <li key={token} className="flex items-center gap-3">
                    <span
                      className="size-10 shrink-0 rounded-lg border border-input"
                      style={{ background: `var(--${token})` }}
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold">{token}</span>
                      <span className="block text-xs text-soft">
                        {use}
                        <br />
                        {getComputedStyle(
                          document.documentElement
                        ).getPropertyValue(`--${token}`)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid items-start gap-4 lg:gap-5 @4xl:grid-cols-2">
        <Section
          title="Type scale"
          note="Hanken Grotesk. Regular and semibold."
        >
          <ul className="grid gap-3">
            {TYPE.map(([size, px, use]) => (
              <li key={size}>
                <span
                  className="block font-semibold"
                  style={{
                    fontSize: `${px.split(" ")[0]}px`,
                    lineHeight: `${px.split(" ")[2]}px`,
                  }}
                >
                  Whose move is it?
                </span>
                <span className="text-xs text-soft">
                  {px} px · {use}
                </span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Spacing" note="Steps of 4. Closer means more related.">
          <ul className="grid gap-3">
            {SPACE.map(([size, use]) => (
              <li key={size} className="flex items-center gap-3">
                <span className="w-6 text-right font-semibold tabular-nums">
                  {size}
                </span>
                <span className="w-8">
                  <span
                    className="block h-4 rounded-sm bg-brand"
                    style={{ width: size }}
                  />
                </span>
                <span className="text-soft">{use}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <h2 className="pt-2 text-xl font-semibold">8 components</h2>
      <div className="grid items-start gap-4 lg:gap-5 @4xl:grid-cols-2">
        <Section
          title="Button"
          note="One primary per screen area. Say what it does."
        >
          <div className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="outline" size="small">
              Small
            </Button>
            <Button variant="outline" size="icon" aria-label="Add">
              <PlusIcon aria-hidden />
            </Button>
            <Button disabled>Disabled</Button>
          </div>
        </Section>
        <Section
          title="Status tag"
          note="Colour repeats what the words say. Orange is us, blue is them."
        >
          <div className="flex flex-wrap gap-2">
            <WhoTag who="us" />
            <WhoTag who="client" />
            <DueTag move={{ due: "2026-11-18" }} />
            <DueTag move={{ due: "2026-11-20" }} />
            <Tag tone="good">Paid</Tag>
            <Tag>In progress</Tag>
          </div>
        </Section>
        <Section
          title="Input"
          note="Always has a label. Errors say how to fix it."
        >
          <div className="grid gap-3 @2xl:grid-cols-2 @4xl:grid-cols-1">
            <Input
              id="ds-search"
              label="Search projects"
              icon={<SearchIcon />}
              placeholder="Project, client or ID"
            />
            <Input
              id="ds-po"
              label="PO number"
              defaultValue="12"
              error="Use the 6 digits from the client's order."
            />
          </div>
        </Section>
        <Section
          title="Tabs"
          note="Switch what one area shows. Arrow keys work."
        >
          <Tabs
            label="Example tabs"
            value={tab}
            onChange={setTab}
            options={[
              { value: "us", label: "Waiting on us", count: 2 },
              { value: "them", label: "Waiting on client", count: 1 },
            ]}
          >
            <p className="text-soft">
              {tab === "us" ? "Two things are ours." : "One thing is theirs."}
            </p>
          </Tabs>
        </Section>
        <Section
          title="Table row"
          note="The thing first, its details below, then its state."
          flush
        >
          <Table
            label="Example rows"
            columns={[
              { label: "Project" },
              { label: "State", className: "w-px" },
            ]}
          >
            <Row title="Winter blend launch film" detail="PRJ-301 · In review">
              <Cell>
                <WhoTag who="us" />
              </Cell>
            </Row>
            <Row title="Launch film social cuts" detail="PRJ-302 · Blocked">
              <Cell>
                <WhoTag who="client" />
              </Cell>
            </Row>
          </Table>
        </Section>
        <Section
          title="Empty state"
          note="What is missing, why, what to do next."
          flush
        >
          <EmptyState
            icon={<InboxIcon />}
            title="No invoices to show"
            action={<Button variant="outline">Show all</Button>}
          >
            Nothing is in this tab right now.
          </EmptyState>
        </Section>
        <Section
          title="Card"
          note="One topic each. A coloured head is only for whose move it is."
        >
          <div className="grid gap-3 @2xl:grid-cols-2">
            <Card tone="us" title="Waiting on us" note="Ours to do">
              <p className="pt-4">Rows go here.</p>
            </Card>
            <Card title="Plain" note="Anything else">
              <p>Rows go here.</p>
            </Card>
          </div>
        </Section>
        <Section title="Alert" note="One message not to miss, one thing to do.">
          <div className="grid gap-2">
            <Alert tone="brand" title="Call in 10 minutes" />
            <Alert tone="info" title="Finance is closed on Monday" />
            <Alert tone="warning" title="The invoice did not send" />
            <Alert tone="success" title="Marked as done" />
          </div>
        </Section>
      </div>
    </>
  )
}

const Section = ({
  title,
  note,
  flush,
  children,
}: {
  title: string
  note?: string
  flush?: boolean
  children: ReactNode
}) => (
  <Card title={title} note={note} flush={flush} className="h-full">
    {children}
  </Card>
)
