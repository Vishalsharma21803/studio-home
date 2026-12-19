import { useSyncExternalStore } from "react"

const KEY = "studio-home:theme"
const root = document.documentElement
const listeners = new Set<() => void>()

function saved() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
function apply(dark: boolean) {
  root.classList.toggle("dark", dark)
  listeners.forEach((listener) => listener())
}

// Follow the device until someone picks a theme.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (!saved()) apply(e.matches)
})

export function toggleTheme() {
  const dark = !root.classList.contains("dark")
  apply(dark)
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light")
  } catch {
    // Storage can be blocked; the choice still applies to this visit.
  }
}

export const useDark = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => root.classList.contains("dark")
  )
