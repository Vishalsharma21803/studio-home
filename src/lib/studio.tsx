import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { VIEWERS } from "./apps"
import { allMoves, type OpenMove, type Viewer } from "./moves"

const KEY = "studio-home:viewer"

/** `?as=dev` opens the two-app view directly, so it can be linked to. */
function startingViewer() {
  let id = new URLSearchParams(location.search).get("as")
  try {
    id ??= localStorage.getItem(KEY)
  } catch {
    // Storage can be blocked; start with the first person.
  }
  return VIEWERS.find((viewer) => viewer.id === id) ?? VIEWERS[0]
}

type Studio = {
  viewer: Viewer
  setViewer: (id: string) => void
  /** Every move that is not marked done. */
  moves: OpenMove[]
  isOpen: (id: string) => boolean
  /** The last one marked done, so it can be undone. */
  lastDone?: OpenMove
  markDone: (move: OpenMove) => void
  undo: () => void
  dismiss: () => void
}

const Context = createContext<Studio | null>(null)

export function StudioProvider({ children }: { children: ReactNode }) {
  const [viewer, setViewerState] = useState(startingViewer)
  const [done, setDone] = useState<string[]>([])
  const [lastDone, setLastDone] = useState<OpenMove>()

  const value = useMemo<Studio>(
    () => ({
      viewer,
      setViewer: (id) => {
        setViewerState(VIEWERS.find((v) => v.id === id) ?? VIEWERS[0])
        setLastDone(undefined)
        try {
          localStorage.setItem(KEY, id)
        } catch {
          // The choice still applies to this visit.
        }
      },
      moves: allMoves.filter((move) => !done.includes(move.id)),
      isOpen: (id) => !done.includes(id),
      lastDone,
      markDone: (move) => {
        setDone((ids) => [...ids, move.id])
        setLastDone(move)
      },
      undo: () => {
        setDone((ids) => ids.filter((id) => id !== lastDone?.id))
        setLastDone(undefined)
      },
      dismiss: () => setLastDone(undefined),
    }),
    [viewer, done, lastDone]
  )
  return <Context value={value}>{children}</Context>
}

export function useStudio() {
  const studio = useContext(Context)
  if (!studio) throw new Error("useStudio needs a StudioProvider")
  return studio
}
