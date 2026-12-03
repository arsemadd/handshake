import Link from "next/link"

export default function Home() {
  return (
    <main className="relative min-h-full overflow-hidden bg-sf-navy text-white">
      <div
        className="sf-duotone pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, #1d6fff 0%, transparent 35%), linear-gradient(160deg, #071428 0%, #0b1f3a 55%, #071428 100%)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto flex min-h-full w-full max-w-5xl flex-col px-6 py-10 md:px-10">
        <header className="flex items-center justify-between">
          <p className="text-lg font-extrabold tracking-tight">ScopeFlow</p>
          <Link href="/login" className="sf-btn sf-btn-ghost text-sm">
            Sign in
          </Link>
        </header>

        <section className="flex max-w-2xl flex-1 flex-col justify-center py-20">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Clear scope.
            <br />
            Quiet confidence.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#c7d7f5]">
            Keep agreed work, changes, and billing intent in one place. AI may draft.
            People decide.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="sf-btn sf-btn-primary">
              Create account
            </Link>
            <Link
              href="/login"
              className="sf-btn border-[1.5px] border-[#9eb6de] text-[#e8efff]"
            >
              Sign in
            </Link>
          </div>
        </section>

        <footer className="border-t border-sf-navy-edge pt-6 text-xs text-[#9eb6de]">
          Hypothesis in progress. Not a bank. Not tax software.
        </footer>
      </div>
    </main>
  )
}
