import {
  BriefcaseIcon,
  FolderKanbanIcon,
  HandshakeIcon,
  ReceiptIndianRupeeIcon,
  UserSearchIcon,
  type LucideIcon,
} from "lucide-react"
import type { AppId, Viewer } from "./moves"

export const APPS: { id: AppId; name: string; icon: LucideIcon }[] = [
  { id: "projects", name: "Projects", icon: FolderKanbanIcon },
  { id: "clients", name: "Clients", icon: HandshakeIcon },
  { id: "finance", name: "Finance", icon: ReceiptIndianRupeeIcon },
  { id: "hiring", name: "Hiring", icon: UserSearchIcon },
  { id: "sales", name: "Sales", icon: BriefcaseIcon },
]
export const app = (id: AppId) => APPS.find((a) => a.id === id)!

/** Two people who open the same product and need different amounts of it. */
export const VIEWERS: Viewer[] = [
  {
    id: "meera",
    apps: ["projects", "clients", "finance", "hiring", "sales"],
    seesAll: true,
  },
  { id: "dev", apps: ["projects", "clients"], seesAll: false },
]
