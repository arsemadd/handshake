import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signIn } from "@/app/actions/auth"

const LoginPage = () => {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-sm tracking-wide text-zinc-500 uppercase">ScopeFlow</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Email and password. Your agency workspace comes next.
        </p>
      </div>
      <AuthForm action={signIn} submitLabel="Sign in" />
      <p className="text-sm text-zinc-600">
        No account yet?{" "}
        <Link className="underline" href="/signup">
          Create one
        </Link>
      </p>
    </main>
  )
}

export default LoginPage
