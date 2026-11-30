export default function Home() {
  return (
    <main className="mx-auto flex min-h-full max-w-2xl flex-col gap-8 px-6 py-16">
      <p className="text-sm tracking-wide text-zinc-500 uppercase">
        ScopeFlow · beta
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        A question we are testing, not a promise
      </h1>
      <p className="text-lg leading-8 text-zinc-700 dark:text-zinc-300">
        Small agencies may struggle to keep a clear view of what they agreed to
        deliver, what work changed or was completed, and what they should bill.
        Billable work may go unrecorded. Invoices may be late or wrong. Teams
        may spend extra time fixing mismatches.
      </p>
      <p className="text-sm leading-6 text-zinc-500">
        This is a hypothesis. We have not proven it with real customers yet.
        ScopeFlow is not a bank, not a tax tool, and not a replacement for
        accounting software.
      </p>
      <ul className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
        <li>We record agreed work, changes, delivery, invoices, and payments.</li>
        <li>We do not move money or issue legal e-invoices.</li>
        <li>AI may draft. A person decides. AI does not set amounts.</li>
      </ul>
    </main>
  );
}
