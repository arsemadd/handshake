import Link from "next/link"
import { money } from "@/lib/finance"
import type {
  AgreedInvoicedGap,
  TimelineItem,
  WorkspaceMoney,
} from "@/lib/dashboard"

type OwnerDashboardProps = {
  organizationId: string
  gap: AgreedInvoicedGap | null
  moneyRisk: WorkspaceMoney | null
  openChangeRequests: number
  milestonesInReview: number
  timeline: TimelineItem[]
}

const timelineLabel = (item: TimelineItem) => {
  switch (item.kind) {
    case "cr_approved":
      return "Change approved"
    case "cr_rejected":
      return "Change rejected"
    case "cr_revisions":
      return "Revisions requested"
    case "invoice_issued":
      return "Invoice issued"
    case "milestone_accepted":
      return "Milestone accepted"
    case "milestone_rejected":
      return "Milestone rejected"
    case "payment_recorded":
      return "Payment recorded"
    default:
      return "Update"
  }
}

const formatWhen = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export const OwnerDashboard = ({
  organizationId,
  gap,
  moneyRisk,
  openChangeRequests,
  milestonesInReview,
  timeline,
}: OwnerDashboardProps) => {
  const currency = gap?.currency || moneyRisk?.currency || "ETB"
  const gapValue = gap?.gap ?? 0
  const gapIsOver = gapValue < 0

  return (
    <div className="flex flex-col gap-6">
      <section
        className="rounded-[20px] border border-sf-pending/30 bg-sf-pending-soft px-5 py-5 sm:px-6"
        aria-labelledby="north-star-heading"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-pending">
          North star · this week
        </p>
        <h2
          id="north-star-heading"
          className="mt-1 text-[18px] font-semibold text-sf-text"
        >
          Agreed vs invoiced gap
        </h2>
        <p className="mt-1 max-w-2xl text-[13.5px] leading-5 text-sf-text-muted">
          Current agreed price (approved changes only) minus issued invoices.
          Unapproved changes and draft/void invoices do not count. Gap is not
          the same as outstanding or overdue.
        </p>
        <p className="mt-4 text-[32px] font-semibold tracking-tight text-sf-pending">
          {money(currency, Math.abs(gapValue))}
        </p>
        <p className="mt-1 text-[13px] text-sf-text-muted">
          {gapIsOver
            ? "Over-invoiced vs agreed"
            : "Still to invoice vs agreed"}
          {gap ? (
            <span className="text-sf-text-soft">
              {" "}
              · Agreed {money(currency, gap.agreed)} · Issued{" "}
              {money(currency, gap.issuedInvoiced)}
            </span>
          ) : null}
        </p>
        <Link
          href={`/app/org/${organizationId}/invoices`}
          className="sf-btn sf-btn-primary mt-4 inline-flex"
        >
          Open invoices
        </Link>
      </section>

      {(moneyRisk?.overdue ?? 0) > 0 ? (
        <section
          className="flex flex-col gap-3 rounded-[16px] border border-sf-attention/30 bg-sf-attention-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          role="status"
          aria-label="Overdue invoices need follow-up"
        >
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-attention">
              Action needed
            </p>
            <p className="mt-1 text-[15px] font-semibold text-sf-text">
              {money(currency, moneyRisk?.overdue ?? 0)} overdue
            </p>
            <p className="mt-0.5 text-[13px] text-sf-text-muted">
              Past-due invoices still unpaid. Follow up with the client, then
              record the bank payment here.
            </p>
          </div>
          <Link
            href={`/app/org/${organizationId}/invoices?status=overdue`}
            className="sf-btn sf-btn-primary shrink-0"
          >
            View overdue invoices
          </Link>
        </section>
      ) : null}

      <section
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Owner action metrics"
      >
        <div className="rounded-[16px] border border-sf-pending/30 bg-sf-pending-soft px-4 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
            Outstanding
          </p>
          <p className="mt-2 text-[22px] font-semibold text-sf-pending">
            {money(currency, moneyRisk?.outstanding ?? 0)}
          </p>
          <p className="mt-1 text-[12.5px] text-sf-text-muted">
            Still owed on issued invoices
          </p>
        </div>

        <div
          className={`rounded-[16px] border px-4 py-4 ${
            (moneyRisk?.overdue ?? 0) > 0
              ? "border-sf-attention/30 bg-sf-attention-soft"
              : "border-sf-border bg-sf-surface-muted"
          }`}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
            Overdue
          </p>
          <p
            className={`mt-2 text-[22px] font-semibold ${
              (moneyRisk?.overdue ?? 0) > 0
                ? "text-sf-attention"
                : "text-sf-text-soft"
            }`}
          >
            {money(currency, moneyRisk?.overdue ?? 0)}
          </p>
          <p className="mt-1 text-[12.5px] text-sf-text-muted">
            Past due — follow up
          </p>
          {(moneyRisk?.overdue ?? 0) > 0 ? (
            <Link
              href={`/app/org/${organizationId}/invoices?status=overdue`}
              className="sf-link mt-3 inline-block text-[13px]"
            >
              View overdue
            </Link>
          ) : null}
        </div>

        <div className="rounded-[16px] border border-sf-border bg-sf-surface px-4 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
            Open change requests
          </p>
          <p className="mt-2 text-[22px] font-semibold text-sf-text">
            {openChangeRequests}
          </p>
          <p className="mt-1 text-[12.5px] text-sf-text-muted">
            Awaiting commercial decision
          </p>
          <Link
            href={`/app/org/${organizationId}/projects`}
            className="sf-link mt-3 inline-block text-[13px]"
          >
            Open projects
          </Link>
        </div>

        <div className="rounded-[16px] border border-sf-border bg-sf-surface px-4 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-sf-text-soft">
            Milestones in review
          </p>
          <p className="mt-2 text-[22px] font-semibold text-sf-text">
            {milestonesInReview}
          </p>
          <p className="mt-1 text-[12.5px] text-sf-text-muted">
            Awaiting client acceptance
          </p>
          <Link
            href={`/app/org/${organizationId}/projects`}
            className="sf-link mt-3 inline-block text-[13px]"
          >
            Open projects
          </Link>
        </div>
      </section>

      <section
        className="sf-table-wrap"
        aria-labelledby="timeline-heading"
      >
        <div className="flex items-center justify-between border-b border-sf-border px-4 py-3">
          <h2
            id="timeline-heading"
            className="text-[14px] font-semibold text-sf-text"
          >
            Recent commercial activity
          </h2>
          <span className="text-[12.5px] text-sf-text-soft">
            Approvals · invoices · milestones
          </span>
        </div>

        {timeline.length === 0 ? (
          <p className="px-4 py-10 text-center text-[13.5px] text-sf-text-muted">
            No commercial activity yet. Approve a change, issue an invoice, or
            accept a milestone.
          </p>
        ) : (
          <ul className="divide-y divide-sf-border">
            {timeline.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/app/org/${organizationId}/projects/${item.projectId}`}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 transition-colors hover:bg-sf-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sf-accent"
                  aria-label={`${timelineLabel(item)} on ${item.projectName}`}
                >
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium text-sf-text">
                      {timelineLabel(item)}
                      <span className="font-normal text-sf-text-muted">
                        {" "}
                        · {item.label}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-sf-text-soft">
                      {item.projectName}
                    </p>
                  </div>
                  <time
                    className="shrink-0 text-[12.5px] text-sf-text-soft"
                    dateTime={item.at}
                  >
                    {formatWhen(item.at)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
