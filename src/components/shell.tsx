import { useEffect, useState, type ReactNode } from "react"
import { Link, NavLink, useLocation } from "react-router"
import {
  ChevronRightIcon,
  HouseIcon,
  MoonIcon,
  PaletteIcon,
  PanelLeftIcon,
  SunIcon,
  type LucideIcon,
} from "lucide-react"
import { cn } from "cn"
import { APPS } from "@/lib/apps"
import { client, now, today } from "@/lib/data"
import { formatLongDate } from "@/lib/format"
import { isNextCall, needsToday, onUs } from "@/lib/moves"
import { useStudio } from "@/lib/studio"
import { toggleTheme, useDark } from "@/lib/theme"
import { Alert } from "@/ui/alert"
import { Button } from "@/ui/button"
import { ViewerMenu } from "./viewer-menu"

const KEY = "studio-home:sidebar"
function startsOpen() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return saved === "open"
  } catch {
    // Storage can be blocked; fall back to the screen size.
  }
  return innerWidth >= 1200
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(startsOpen)
  const { pathname } = useLocation()
  const { viewer, moves, lastDone, undo, dismiss } = useStudio()
  const trail = useTrail(pathname)
  const dark = useDark()

  useEffect(() => {
    scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    document.title = `${trail.at(-1)!.name} · Studio Home`
  }, [trail])

  const toggle = () => {
    setOpen(!open)
    try {
      localStorage.setItem(KEY, open ? "closed" : "open")
    } catch {
      // The choice still applies to this visit.
    }
  }

  // Only what this person has to do, so a number always means "your turn".
  const mine = needsToday(moves, viewer).filter(
    (move) => onUs(move) && !isNextCall(move)
  )
  const places = [
    { to: "/", name: "Home", icon: HouseIcon, count: 0 },
    ...APPS.filter((a) => viewer.apps.includes(a.id)).map((a) => ({
      to: `/${a.id}`,
      name: a.name,
      icon: a.icon,
      count: mine.filter((move) => move.app === a.id).length,
    })),
  ]

  return (
    <div className="flex min-h-svh">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-brand text-brand-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:p-3"
      >
        Skip to content
      </a>

      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 flex-col overflow-x-clip overflow-y-auto bg-sidebar p-3 text-sidebar-foreground transition-[width] duration-200 ease-out lg:flex",
          open ? "w-56" : "w-16"
        )}
      >
        <Link
          to="/"
          className="mb-5 flex h-10 items-center gap-3 rounded-lg px-1 text-base font-semibold text-white outline-offset-0 focus-visible:outline-white"
        >
          <Logo />
          <span className={cn("whitespace-nowrap", !open && "sr-only")}>
            Studio Home
          </span>
        </Link>
        <nav aria-label="Apps" className="flex flex-1 flex-col gap-1">
          {places.map((place) => (
            <SideLink key={place.to} {...place} open={open} />
          ))}
          <div className="mt-auto pt-4">
            <SideLink
              to="/design-system"
              name="Design system"
              icon={PaletteIcon}
              open={open}
            />
          </div>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background px-4 lg:pr-6">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Sidebar"
            aria-expanded={open}
            title={open ? "Collapse sidebar" : "Expand sidebar"}
            onClick={toggle}
            className="-ml-2 hidden lg:inline-flex"
          >
            <PanelLeftIcon aria-hidden />
          </Button>
          <Link to="/" aria-label="Home" className="rounded-lg lg:hidden">
            <Logo />
          </Link>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="flex items-center gap-1">
              {trail.map((step, i) => {
                const last = i === trail.length - 1
                return (
                  <li
                    key={step.to}
                    className={cn(
                      "flex items-center gap-1",
                      last ? "min-w-0" : "shrink-0 max-sm:hidden"
                    )}
                  >
                    {last ? (
                      <span
                        aria-current="page"
                        className="truncate font-semibold"
                      >
                        {step.name}
                      </span>
                    ) : (
                      <>
                        <Link
                          to={step.to}
                          className="rounded-sm text-soft hover:text-foreground hover:underline"
                        >
                          {step.name}
                        </Link>
                        <ChevronRightIcon
                          className="size-4 text-soft"
                          aria-hidden
                        />
                      </>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
          <ViewerMenu />
          <Button
            variant="ghost"
            size="icon"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            onClick={toggleTheme}
          >
            {dark ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
          </Button>
        </header>

        <main
          id="content"
          tabIndex={-1}
          className="@container flex min-w-0 flex-1 flex-col gap-4 p-4 outline-none lg:gap-5 lg:px-6"
        >
          {children}
        </main>

        <footer className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t px-4 py-3 text-xs text-soft max-lg:mb-16 lg:px-6">
          <p>
            Sample data, set at {formatLongDate(today)}, {now.slice(11)}. A
            refresh resets what you mark done.
          </p>
          <Link
            to="/design-system"
            className="py-1 underline hover:text-foreground lg:hidden"
          >
            Design system
          </Link>
        </footer>
      </div>

      <nav
        aria-label="Apps"
        className="fixed inset-x-0 bottom-0 z-20 flex h-16 bg-sidebar px-1 pb-[env(safe-area-inset-bottom)] text-sidebar-foreground lg:hidden"
      >
        {places.map(({ to, name, icon: Icon, count }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className="group flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold -outline-offset-4 focus-visible:outline-white aria-[current=page]:text-white"
          >
            <span className="relative rounded-full px-3 py-1 group-aria-[current=page]:bg-sidebar-active">
              <Icon className="size-5" aria-hidden />
              {count > 0 && (
                <span className="absolute -top-1 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-us-tint px-1 text-xs text-us">
                  {count}
                  <span className="sr-only"> to do,</span>
                </span>
              )}
            </span>
            {name}
          </NavLink>
        ))}
      </nav>

      <div
        role="status"
        className="pointer-events-none fixed right-4 bottom-20 z-30 w-[min(400px,calc(100vw-32px))] lg:bottom-4"
      >
        {lastDone && (
          <Alert
            tone="success"
            title={onUs(lastDone) ? "Marked as done" : "Marked as received"}
            className="pointer-events-auto shadow-lg"
            action={
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="small"
                  onClick={undo}
                  className="text-foreground"
                >
                  Undo
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={dismiss}
                  className="text-foreground"
                >
                  Close
                </Button>
              </div>
            }
          >
            {lastDone.what}
          </Alert>
        )}
      </div>
    </div>
  )
}

function SideLink({
  to,
  name,
  icon: Icon,
  count = 0,
  open,
}: {
  to: string
  name: string
  icon: LucideIcon
  count?: number
  open: boolean
}) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      title={open ? undefined : name}
      className="relative flex h-10 items-center gap-3 rounded-lg px-2.5 font-semibold whitespace-nowrap transition-colors hover:bg-sidebar-active/60 hover:text-white focus-visible:outline-white aria-[current=page]:bg-sidebar-active aria-[current=page]:text-white"
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className={cn("flex-1", !open && "sr-only")}>{name}</span>
      {count > 0 && (
        <span
          className={cn(
            "grid h-5 min-w-5 place-items-center rounded-full bg-us-tint px-1.5 text-xs text-us tabular-nums",
            !open && "absolute -top-0.5 right-0 h-4 min-w-4 px-1"
          )}
        >
          {count}
          <span className="sr-only"> to do today</span>
        </span>
      )}
    </NavLink>
  )
}

const Logo = () => (
  <span
    aria-hidden
    className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-sidebar"
  >
    <HouseIcon className="size-5" />
  </span>
)

/** Home, then the app, then the client. */
function useTrail(pathname: string) {
  const [first, second, extra] = pathname.split("/").filter(Boolean)
  const trail = [{ to: "/", name: "Home" }]
  if (!first) return trail
  const name =
    first === "design-system"
      ? "Design system"
      : (APPS.find((a) => a.id === first)?.name ?? "Page not found")
  trail.push({ to: `/${first}`, name })
  if (second)
    trail.push({
      to: pathname,
      name:
        (first === "clients" && !extra && client(second)?.name) ||
        "Page not found",
    })
  return trail
}
