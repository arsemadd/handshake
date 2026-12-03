type EmptyStateProps = {
  title: string
  description: string
}

export const EmptyState = ({ title, description }: EmptyStateProps) => {
  return (
    <div className="sf-card px-5 py-10 text-center">
      <p className="text-[14px] font-semibold text-sf-text">{title}</p>
      <p className="mt-1 text-[13px] text-sf-text-muted">{description}</p>
    </div>
  )
}
