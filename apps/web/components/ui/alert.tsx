type AlertProps = {
  tone?: "danger" | "warn"
  title?: string
  children: React.ReactNode
}

export const Alert = ({ tone = "danger", title, children }: AlertProps) => {
  const styles =
    tone === "warn"
      ? "border-sf-warn-border bg-sf-warn-bg text-sf-warn-text"
      : "border-sf-danger bg-sf-danger-bg text-sf-danger"

  return (
    <div
      className={`rounded-[8px] border-[1.5px] px-4 py-3 text-sm ${styles}`}
      role="alert"
    >
      {title ? <p className="font-bold">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  )
}
