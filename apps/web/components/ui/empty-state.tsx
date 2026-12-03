type EmptyStateProps = {
  title: string
  description: string
}

export const EmptyState = ({ title, description }: EmptyStateProps) => {
  return (
    <div className="sf-card-muted px-5 py-8 text-center">
      <p className="text-sm font-bold text-sf-text">{title}</p>
      <p className="mt-1 text-sm text-sf-text-muted">{description}</p>
    </div>
  )
}
