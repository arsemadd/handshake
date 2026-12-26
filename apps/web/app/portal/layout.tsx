import Link from "next/link"

type PortalLayoutProps = {
  children: React.ReactNode
}

const PortalLayout = ({ children }: PortalLayoutProps) => {
  return (
    <div className="min-h-screen bg-sf-canvas">
      <header className="border-b border-sf-border bg-white">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Link href="/portal" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-sf-shell text-[11px] font-semibold text-sf-accent">
              HS
            </span>
            <span className="text-[14px] font-semibold text-sf-text">
              Handshake Client
            </span>
          </Link>
          <div className="flex items-center gap-3 text-[13px]">
            <Link href="/portal/login" className="sf-link">
              Client login
            </Link>
            <Link href="/login" className="text-sf-text-soft hover:text-sf-text">
              Agency login
            </Link>
          </div>
        </div>
      </header>
      <main className="px-4 py-6 md:px-6 md:py-8">{children}</main>
    </div>
  )
}

export default PortalLayout
