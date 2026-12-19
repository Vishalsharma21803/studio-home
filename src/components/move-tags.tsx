import { CircleUserRoundIcon, HourglassIcon } from "lucide-react"
import { today, type Move, type Who } from "@/lib/data"
import { formatDue } from "@/lib/format"
import { isLate } from "@/lib/moves"
import { Tag } from "@/ui/tag"

export const WHO_LABEL: Record<Who, string> = {
  us: "Waiting on us",
  client: "Waiting on client",
  candidate: "Waiting on candidate",
}

/** Orange is us, blue is them. Used for nothing else in the product. */
export const WhoTag = ({ who }: { who: Who }) => (
  <Tag
    tone={who === "us" ? "us" : "client"}
    icon={
      who === "us" ? (
        <CircleUserRoundIcon aria-hidden />
      ) : (
        <HourglassIcon aria-hidden />
      )
    }
  >
    {WHO_LABEL[who]}
  </Tag>
)

export const DueTag = ({
  move,
  className,
}: {
  move: Pick<Move, "due" | "time">
  className?: string
}) => (
  <Tag tone={isLate(move) ? "late" : "neutral"} className={className}>
    {formatDue(move.due, today, move.time)}
  </Tag>
)
