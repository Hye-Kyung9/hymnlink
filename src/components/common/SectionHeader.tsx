import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

interface SectionHeaderProps {
  id: string
  title: string
  description?: string
  link?: { label: string; to: string }
}

/** id는 section의 aria-labelledby와 연결한다. */
export function SectionHeader({ id, title, description, link }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-8">
      <div>
        <h2 id={id} className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      </div>
      {link && (
        <Link
          to={link.to}
          className="group flex items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {link.label}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  )
}
