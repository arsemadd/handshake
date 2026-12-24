"use client"

type SectionLink = {
  id: string
  label: string
}

type ProjectSectionNavProps = {
  sections: SectionLink[]
}

export const ProjectSectionNav = ({ sections }: ProjectSectionNavProps) => {
  const handleJump = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <nav
      className="sticky top-3 z-20 rounded-[16px] border border-sf-border bg-white/95 px-3 py-2 shadow-[var(--sf-shadow-float)] backdrop-blur-sm"
      aria-label="Jump to project section"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 hidden text-[11px] font-medium tracking-[0.08em] text-sf-text-soft uppercase sm:inline">
          Jump
        </span>
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className="rounded-full border border-sf-border bg-sf-surface-muted px-3 py-1.5 text-[12.5px] font-medium text-sf-text transition-colors duration-150 hover:border-sf-shell hover:bg-sf-shell hover:text-sf-accent"
            onClick={() => handleJump(section.id)}
            aria-label={`Jump to ${section.label}`}
          >
            {section.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
