type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
}

export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) => {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="text-[12px] font-medium tracking-[0.04em] text-sf-text-soft uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-sf-text md:text-[26px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-[14px] leading-6 text-sf-text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
