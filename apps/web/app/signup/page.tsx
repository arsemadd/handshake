import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signUp } from "@/app/actions/auth"

const SignUpPage = () => {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-sm tracking-wide text-zinc-500 uppercase">ScopeFlow</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Create account</h1>
        <p className="mt-2 text-sm text-zinc-600">
          After sign-up you create the first workspace as owner. You can join other
          agencies later.
        </p>
      </div>
      <AuthForm action={signUp} submitLabel="Create account" />
      <p className="text-sm text-zinc-600">
        Already have an account?{" "}
        <Link className="underline" href="/login">
          Sign in
        </Link>
      </p>
    </main>
  )
}

export default SignUpPage
