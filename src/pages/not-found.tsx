import { CompassIcon, LockIcon } from "lucide-react"
import { Link } from "react-router"
import { PageHead } from "@/components/page-head"
import { person } from "@/lib/data"
import { useStudio } from "@/lib/studio"
import { Button, buttonStyle } from "@/ui/button"
import { Card } from "@/ui/card"
import { EmptyState } from "@/ui/empty-state"

export const NotFound = () => (
  <>
    <PageHead title="Page not found" />
    <Card>
      <EmptyState
        icon={<CompassIcon />}
        title="There is nothing at this address"
        action={
          <Link to="/" className={buttonStyle()}>
            Go to Home
          </Link>
        }
      >
        The link may be old, or have a typing mistake.
      </EmptyState>
    </Card>
  </>
)

/** Someone followed a link to an app they do not use. */
export function NoAccess({ name }: { name: string }) {
  const { viewer, setViewer } = useStudio()
  return (
    <>
      <PageHead title={name} />
      <Card>
        <EmptyState
          icon={<LockIcon />}
          title={`${name} is not one of your apps`}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/" className={buttonStyle()}>
                Go to Home
              </Link>
              <Button variant="outline" onClick={() => setViewer("meera")}>
                View as Meera
              </Button>
            </div>
          }
        >
          {person(viewer.id).name} uses {viewer.apps.length} apps. The studio
          head can add {name}.
        </EmptyState>
      </Card>
    </>
  )
}
