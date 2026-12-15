import Link from "next/link"
import { signUp } from "@/app/actions/auth"
import { AuthForm } from "@/components/auth-form"

const PortalSignupPage = () => {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-semibold text-sf-text">
          Create client account
        </h1>
        <p className="mt-1 text-[14px] text-sf-text-muted">
          Use the same email the agency invited on the client profile.
        </p>
      </div>
      <div className="sf-card px-5 py-5">
        <AuthForm
          action={signUp}
          submitLabel="Create account"
          nextPath="/portal"
        />
      </div>
      <p className="text-[13px] text-sf-text-muted">
        Already have an account?{" "}
        <Link href="/portal/login" className="sf-link">
          Client login
        </Link>
      </p>
    </div>
  )
}

export default PortalSignupPage
