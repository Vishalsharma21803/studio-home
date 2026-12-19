import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { VIEWERS } from "./apps"
import { openMoves, type OpenMove, type Viewer } from "./moves"

const KEY = "studio-home:viewer"

/**
 * `?as=dev` opens the two-app view directly, so it can be linked to. It is
 * saved and then dropped from the address, so a refresh or a switch holds.
 */
function startingViewer() {
  const params = new URLSearchParams(location.search)
  let id = params.get("as")
  if (id) {
    save(id)
    params.delete("as")
    const query = params.size ? `?${params}` : ""
    history.replaceState(history.state, "", location.pathname + query)
  }
  try {
    id ??= localStorage.getItem(KEY)
  } catch {
    // Storage can be blocked; start with the first person.
  }
  return VIEWERS.find((viewer) => viewer.id === id) ?? VIEWERS[0]
}
function save(id: string) {
  try {
    localStorage.setItem(KEY, id)
  } catch {
    // The choice still applies to this visit.
  }
}
// Runs before the router reads the address.
const firstViewer = startingViewer()

type Studio = {
  viewer: Viewer
  setViewer: (id: string) => void
  /** Every move that is open now. */
  moves: OpenMove[]
  /** The open move of one record, if it has one. */
  moveOf: (record: string) => OpenMove | undefined
  isOpen: (id: string) => boolean
  done: string[]
  /** The last one marked done, so it can be undone. */
  lastDone?: OpenMove
  markDone: (move: OpenMove) => void
  undo: () => void
  dismiss: () => void
}

const Context = createContext<Studio | null>(null)

export function StudioProvider({ children }: { children: ReactNode }) {
  const [viewer, setViewerState] = useState(firstViewer)
  const [done, setDone] = useState<string[]>([])
  const [lastDone, setLastDone] = useState<OpenMove>()

  const value = useMemo<Studio>(() => {
    const moves = openMoves(done)
    return {
      viewer,
      setViewer: (id) => {
        setViewerState(VIEWERS.find((v) => v.id === id) ?? VIEWERS[0])
        setLastDone(undefined)
        save(id)
      },
      moves,
      moveOf: (record) => moves.find((move) => move.record === record),
      done,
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
    }
  }, [viewer, done, lastDone])
  return <Context value={value}>{children}</Context>
}

export function useStudio() {
  const studio = useContext(Context)
  if (!studio) throw new Error("useStudio needs a StudioProvider")
  return studio
}
