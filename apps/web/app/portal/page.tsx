import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

const PortalHomePage = async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <h1 className="text-[24px] font-semibold text-sf-text">Client portal</h1>
        <p className="text-[14px] text-sf-text-muted">
          Use the secret link your agency sent, or sign in with an invited email.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/portal/login" className="sf-btn sf-btn-primary">
            Client login
          </Link>
        </div>
      </div>
    )
  }

  const { data, error } = await supabase.rpc("portal_list_projects_for_email", {
    p_email: user.email.toLowerCase(),
  })

  if (error) {
    return (
      <div className="mx-auto max-w-lg">
        <p className="text-[14px] text-sf-attention">
          Could not load portal projects. Run the Day 10 SQL migration, then refresh.
          ({error.message})
        </p>
      </div>
    )
  }

  const payload = data as {
    error?: string | null
    projects?: {
      project_id: string
      project_name: string
      client_name: string
      status: string
      currency: string
      commercial_value: number | null
    }[]
  }

  if (payload.error) {
    return (
      <div className="mx-auto max-w-lg text-[14px] text-sf-attention">
        {payload.error}
      </div>
    )
  }

  const projects = payload.projects || []

  if (projects.length === 1) {
    redirect(`/portal/projects/${projects[0].project_id}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-semibold text-sf-text">Your projects</h1>
        <p className="mt-1 text-[14px] text-sf-text-muted">
          Signed in as {user.email}
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-[16px] border border-sf-pending/30 bg-sf-pending-soft px-4 py-5">
          <p className="text-[14px] font-semibold text-sf-text">
            No invited projects yet
          </p>
          <p className="mt-1 text-[13.5px] text-sf-text-muted">
            Ask the agency to invite this email on the client profile, or use
            the secret project link they sent.
          </p>
          <Link href="/portal/login" className="sf-btn sf-btn-secondary mt-4">
            Switch account
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {projects.map((project) => (
            <Link
              key={project.project_id}
              href={`/portal/projects/${project.project_id}`}
              className="sf-card block px-4 py-4 transition-all duration-150 hover:-translate-y-0.5"
            >
              <p className="text-[15px] font-semibold text-sf-text">
                {project.project_name}
              </p>
              <p className="mt-1 text-[13px] text-sf-text-muted">
                {project.client_name} · {project.status}
                {project.commercial_value != null
                  ? ` · ${project.currency} ${project.commercial_value}`
                  : ""}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default PortalHomePage
