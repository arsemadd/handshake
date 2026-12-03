import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signIn } from "@/app/actions/auth"

const LoginPage = () => {
  return (
    <main className="relative flex min-h-full flex-col bg-sf-navy">
      <div
        className="sf-duotone pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #1d6fff 0%, transparent 42%), radial-gradient(circle at 80% 80%, #0b1f3a 0%, #071428 55%)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <p className="text-sm font-extrabold tracking-tight text-white">ScopeFlow</p>
        <div className="sf-card mt-6 px-6 py-7">
          <h1 className="text-2xl font-extrabold text-sf-text">Sign in</h1>
          <p className="mt-2 mb-6 text-sm text-sf-text-muted">
            Email and password. Then your workspace.
          </p>
          <AuthForm action={signIn} submitLabel="Sign in" />
        </div>
        <p className="mt-5 text-sm text-[#c7d7f5]">
          No account?{" "}
          <Link className="font-bold text-white underline" href="/signup">
            Create one
          </Link>
        </p>
      </div>
    </main>
  )
}

export default LoginPage
