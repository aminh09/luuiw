interface SectionHeadingProps {
  eyebrow: string
  title: string
  description: string
  badge?: string
  align?: 'left' | 'center'
  level?: 'h1' | 'h2'
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  badge,
  align = 'left',
  level: Heading = 'h2',
}: SectionHeadingProps) {
  return (
    <div className={`section-heading section-heading--${align}`}>
      <div className="eyebrow-row">
        <p className="eyebrow">{eyebrow}</p>
        {badge && <span className="section-badge">{badge}</span>}
      </div>
      <Heading>{title}</Heading>
      <p>{description}</p>
    </div>
  )
}
