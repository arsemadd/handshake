import Link from "next/link"
import { AuthForm } from "@/components/auth-form"
import { signUp } from "@/app/actions/auth"

const SignUpPage = () => {
  return (
    <main className="relative flex min-h-full flex-col bg-sf-navy">
      <div
        className="sf-duotone pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 70% 15%, #1d6fff 0%, transparent 40%), radial-gradient(circle at 20% 90%, #0b1f3a 0%, #071428 55%)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <p className="text-sm font-extrabold tracking-tight text-white">ScopeFlow</p>
        <div className="sf-card mt-6 px-6 py-7">
          <h1 className="text-2xl font-extrabold text-sf-text">Create account</h1>
          <p className="mt-2 mb-6 text-sm text-sf-text-muted">
            You own the first workspace. Join others later.
          </p>
          <AuthForm action={signUp} submitLabel="Create account" />
        </div>
        <p className="mt-5 text-sm text-[#c7d7f5]">
          Have an account?{" "}
          <Link className="font-bold text-white underline" href="/login">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}

export default SignUpPage
