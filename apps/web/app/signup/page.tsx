import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signUp } from "@/app/actions/auth"

const SignUpPage = () => {
  return (
    <main className="flex min-h-full items-center justify-center bg-sf-canvas px-6 py-16">
      <div className="w-full max-w-md">
        <p className="text-[14px] font-semibold text-sf-text">ScopeFlow</p>
        <div className="sf-card mt-5 px-6 py-7">
          <h1 className="text-[24px] font-semibold tracking-tight text-sf-text">
            Create account
          </h1>
          <p className="mt-2 mb-6 text-[14px] text-sf-text-muted">
            You own the first workspace. Join others later.
          </p>
          <AuthForm action={signUp} submitLabel="Create account" />
        </div>
        <p className="mt-5 text-[13.5px] text-sf-text-muted">
          Have an account?{" "}
          <Link className="font-semibold text-sf-accent" href="/login">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}

export default SignUpPage
