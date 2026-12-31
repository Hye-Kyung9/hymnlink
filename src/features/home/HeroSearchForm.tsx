import { useId } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ROUTES } from '@/constants/routes'
import { toSearchPath } from '@/utils/paths'

interface HeroSearchFormProps {
  route: typeof ROUTES.BIBLE_SEARCH | typeof ROUTES.SONG_SEARCH
  label: string
  placeholder: string
  submitLabel: string
  examples: string[]
}

export function HeroSearchForm({
  route,
  label,
  placeholder,
  submitLabel,
  examples,
}: HeroSearchFormProps) {
  const inputId = useId()
  const navigate = useNavigate()

  const handleSearch = (formData: FormData) => {
    void navigate(toSearchPath(route, String(formData.get('q') ?? '')))
  }

  return (
    <form role="search" aria-label={label} action={handleSearch}>
      <Label htmlFor={inputId} className="text-base font-semibold">
        {label}
      </Label>
      <div className="mt-3 flex gap-2">
        <Input
          id={inputId}
          name="q"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={placeholder}
          className="h-12"
        />
        <Button type="submit" size="lg">
          {submitLabel}
        </Button>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
        <span>예시</span>
        {examples.map((example) => (
          <Link
            key={example}
            to={toSearchPath(route, example)}
            className="rounded-sm py-1 underline underline-offset-4 transition-colors hover:text-primary"
          >
            {example}
          </Link>
        ))}
      </p>
    </form>
  )
}
