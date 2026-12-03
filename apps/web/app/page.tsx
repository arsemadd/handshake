import Link from "next/link"

export default function Home() {
  return (
    <main className="min-h-full bg-sf-canvas">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-6 py-8 md:px-10">
        <header className="flex items-center justify-between">
          <p className="text-[15px] font-semibold text-sf-text">ScopeFlow</p>
          <Link href="/login" className="sf-btn sf-btn-secondary text-[13px]">
            Sign in
          </Link>
        </header>

        <section className="flex max-w-2xl flex-1 flex-col justify-center py-20">
          <p className="text-[12.5px] font-medium tracking-[0.04em] text-sf-text-soft uppercase">
            Beta
          </p>
          <h1 className="mt-3 text-[28px] font-semibold tracking-tight text-sf-text md:text-[34px]">
            Clear scope. Quiet confidence.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-7 text-sf-text-muted">
            Keep agreed work, changes, and billing intent in one place. AI may draft.
            People decide.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="sf-btn sf-btn-primary">
              Create account
            </Link>
            <Link href="/login" className="sf-btn sf-btn-secondary">
              Sign in
            </Link>
          </div>
        </section>

        <footer className="border-t border-sf-border pt-5 text-[12.5px] text-sf-text-soft">
          Hypothesis in progress. Not a bank. Not tax software.
        </footer>
      </div>
    </main>
  )
}
