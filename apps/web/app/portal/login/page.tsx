import Link from "next/link"
import { signIn } from "@/app/actions/auth"
import { AuthForm } from "@/components/auth-form"

type PageProps = {
  searchParams: Promise<{ next?: string }>
}

const safePortalNext = (value: string | undefined) => {
  if (!value) return "/portal"
  if (!value.startsWith("/portal")) return "/portal"
  if (value.startsWith("//")) return "/portal"
  return value
}

const PortalLoginPage = async ({ searchParams }: PageProps) => {
  const { next } = await searchParams
  const nextPath = safePortalNext(next)

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-semibold text-sf-text">Client login</h1>
        <p className="mt-1 text-[14px] text-sf-text-muted">
          Sign in with an email the agency invited. Then open your project and
          decide change requests.
        </p>
      </div>
      <div className="sf-card px-5 py-5">
        <AuthForm action={signIn} submitLabel="Sign in" nextPath={nextPath} />
      </div>
      <p className="text-[13px] text-sf-text-muted">
        Need an account?{" "}
        <Link href="/portal/signup" className="sf-link">
          Create client account
        </Link>
      </p>
    </div>
  )
}

export default PortalLoginPage
