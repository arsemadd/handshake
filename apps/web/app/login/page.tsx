import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signIn } from "@/app/actions/auth"

const LoginPage = () => {
  return (
    <main className="flex min-h-full items-center justify-center bg-sf-canvas px-6 py-16">
      <div className="w-full max-w-md">
        <p className="text-[14px] font-semibold text-sf-text">ScopeFlow</p>
        <div className="sf-card mt-5 px-6 py-7">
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
