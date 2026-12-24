import Link from "next/link"

type PortalAccessDeniedProps = {
  title?: string
  reason?: string | null
  /** Secret token link invalid/expired vs session invite mismatch */
  variant?: "token" | "session" | "generic"
}

export const PortalAccessDenied = ({
  title = "You can’t open this project",
  reason,
  variant = "generic",
}: PortalAccessDeniedProps) => {
  const guidance =
    variant === "token"
      ? "This secret link is invalid or expired. Ask the agency for a new link, or sign in with an invited email."
      : variant === "session"
        ? "This email is not invited to this project. Ask the agency to invite you on the client profile, or sign in with the invited email."
        : "You don’t have access to this client project. Ask the agency to invite your email, or use the secret link they sent."

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 rounded-[16px] border border-sf-attention/25 bg-white px-5 py-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-attention">
          Access denied
        </p>
        <h1 className="mt-1 text-[20px] font-semibold text-sf-text">{title}</h1>
        <p className="mt-2 text-[14px] leading-6 text-sf-text-muted">
          {guidance}
        </p>
        {reason ? (
          <p className="mt-2 text-[12.5px] text-sf-text-soft" role="status">
            Detail: {reason}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/portal/login" className="sf-btn sf-btn-primary">
          Client login
        </Link>
        <Link href="/portal" className="sf-btn sf-btn-secondary">
          Portal home
        </Link>
      </div>

      <p className="text-[13px] text-sf-text-muted">
        Need access? Ask your agency to invite this email on the client profile.
      </p>
    </div>
  )
}
