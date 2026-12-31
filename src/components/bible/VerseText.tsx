import type { BibleVerse } from '@/types/bible.types'

interface VerseTextProps {
  verse: BibleVerse
}

/** 절의 본문. 본문이 없는 절은 원본에 적힌 까닭을 알려 준다. */
export function VerseText({ verse: { status, text, mergedInto } }: VerseTextProps) {
  if (status === 'text') return text
  return (
    <span className="font-sans text-sm text-muted-foreground">
      {status === 'merged' ? `(${mergedInto}절에 포함되어 있음)` : '(없음)'}
    </span>
  )
}
