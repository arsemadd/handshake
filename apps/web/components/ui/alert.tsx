type AlertProps = {
  tone?: "danger" | "warn"
  title?: string
  children: React.ReactNode
}

export const Alert = ({ tone = "danger", title, children }: AlertProps) => {
  const styles =
    tone === "warn"
      ? "border-sf-pending bg-sf-pending-soft text-sf-pending"
      : "border-sf-attention bg-sf-attention-soft text-sf-attention"

  return (
    <div
      className={`rounded-[12px] border px-4 py-3 text-[13.5px] ${styles}`}
      role="alert"
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  )
}
