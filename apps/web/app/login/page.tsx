import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signIn } from "@/app/actions/auth"

const LoginPage = () => {
  return (
    <main className="flex min-h-full items-center justify-center bg-sf-canvas px-6 py-16">
      <div className="w-full max-w-md">
        <div className="inline-flex items-center gap-3 rounded-full border border-sf-border bg-white/50 px-3 py-2 shadow-[var(--sf-shadow-float)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sf-shell text-[12px] font-semibold text-sf-accent">
            SC
          </span>
          <div>
            <p className="text-[14px] font-semibold text-sf-text">ScopeFlow</p>
            <p className="text-[11.5px] text-sf-text-soft">Keep scope and change history clear</p>
          </div>
        </div>
        <div className="sf-card mt-5 px-6 py-7 md:px-7 md:py-8">
          <h1 className="text-[24px] font-semibold tracking-tight text-sf-text">
            Sign in
          </h1>
          <p className="mt-2 mb-6 text-[14px] text-sf-text-muted">
            Email and password. Then your workspace.
          </p>
          <AuthForm action={signIn} submitLabel="Sign in" />
        </div>
        <p className="mt-5 text-[13.5px] text-sf-text-muted">
          No account?{" "}
          <Link className="font-semibold text-sf-accent" href="/signup">
            Create one
          </Link>
        </p>
      </div>
    </main>
  )
}

export default LoginPage
