import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getChapterVerses } from '@/services/bible/bibleReaderService'
import { searchBible } from '@/services/bible/bibleSearchService'
import type { BibleVerse } from '@/types/bible.types'
import type {
  PreparationChanges,
  PreparationDraft,
  PreparationPassage,
} from '@/types/preparation.types'
import { createId } from '@/utils/createId'
import { formatReference } from '@/utils/formatReference'

interface PreparationWordStepProps {
  draft: PreparationDraft
  onChange: (changes: PreparationChanges) => void
}

interface FoundPassage {
  bookId: string
  bookName: string
  chapter: number
  startVerse: number
  endVerse: number
  verses: BibleVerse[]
}

export function PreparationWordStep({ draft, onChange }: PreparationWordStepProps) {
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [found, setFound] = useState<FoundPassage | null>(null)
  const [isSearching, setIsSearching] = useState(false)

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    setIsSearching(true)
    setMessage('')
    try {
      const result = await searchBible(trimmed)
      const passage = toFoundPassage(result)
      if (!passage) {
        setFound(null)
        setMessage(messageFor(result.status))
        return
      }
      setFound(passage)
    } catch {
      setFound(null)
      setMessage('본문을 불러오지 못했습니다. 잠시 뒤에 다시 찾아 주세요.')
    } finally {
      setIsSearching(false)
    }
  }

  const addFound = () => {
    if (!found) return
    const passage: PreparationPassage = {
      id: createId(),
      bookId: found.bookId,
      bookName: found.bookName,
      chapter: found.chapter,
      startVerse: found.startVerse,
      endVerse: found.endVerse,
      strikingVerses: [],
    }
    onChange({ passages: [...draft.passages, passage] })
    setFound(null)
    setQuery('')
  }

  return (
    <div className="space-y-8">
      <p className="text-muted-foreground">
        본문을 고르지 않아도 다음 단계로 갈 수 있습니다. 마음에 남은 절은 본문을 담은 뒤 눌러
        표시하세요.
      </p>
      {draft.bibleReference && draft.passages.length === 0 && (
        <p className="rounded-lg bg-muted px-4 py-3 text-sm">
          이전에 적은 중심 말씀: {draft.bibleReference}
        </p>
      )}
      <form onSubmit={(event) => void handleSearch(event)} className="space-y-2">
        <Label htmlFor="preparation-passage">성경 본문</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="preparation-passage"
            value={query}
            autoComplete="off"
            placeholder="예: 이사야 43:18-19"
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button type="submit" disabled={isSearching || query.trim() === ''}>
            본문 찾기
          </Button>
        </div>
      </form>
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
      {found && (
        <section className="rounded-xl border bg-card p-5">
          <h3 className="font-semibold text-sage">
            {formatReference({
              bookName: found.bookName,
              chapter: found.chapter,
              verseStart: found.startVerse,
              verseEnd: found.endVerse,
            })}
          </h3>
          <VerseList verses={found.verses} />
          <Button type="button" className="mt-4" onClick={addFound}>
            이 본문을 예배 준비에 담기
          </Button>
        </section>
      )}
      {draft.passages.length > 0 && (
        <ul className="space-y-4">
          {draft.passages.map((passage) => (
            <li key={passage.id}>
              <SavedPassage
                passage={passage}
                onChange={(next) =>
                  onChange({
                    passages: draft.passages.map((item) => (item.id === passage.id ? next : item)),
                  })
                }
                onRemove={() =>
                  onChange({ passages: draft.passages.filter((item) => item.id !== passage.id) })
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SavedPassage({
  passage,
  onChange,
  onRemove,
}: {
  passage: PreparationPassage
  onChange: (passage: PreparationPassage) => void
  onRemove: () => void
}) {
  const label = formatReference({
    bookName: passage.bookName,
    chapter: passage.chapter,
    verseStart: passage.startVerse,
    verseEnd: passage.endVerse,
  })
  const { data: verses, isError } = useQuery({
    queryKey: [
      'preparation-passage',
      passage.bookId,
      passage.chapter,
      passage.startVerse,
      passage.endVerse,
    ],
    queryFn: async () => {
      const chapter = await getChapterVerses(passage.bookId, passage.chapter)
      return chapter.filter(({ verse }) => verse >= passage.startVerse && verse <= passage.endVerse)
    },
  })

  return (
    <article className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-sage">{label}</h3>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          빼기
        </Button>
      </div>
      {isError ? (
        <p className="mt-3 text-sm text-destructive">본문을 불러오지 못했습니다.</p>
      ) : verses ? (
        <VerseList
          verses={verses}
          strikingVerses={passage.strikingVerses}
          onToggle={(verse) =>
            onChange({
              ...passage,
              strikingVerses: passage.strikingVerses.includes(verse)
                ? passage.strikingVerses.filter((item) => item !== verse)
                : [...passage.strikingVerses, verse],
            })
          }
        />
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">본문을 불러오는 중</p>
      )}
    </article>
  )
}

function VerseList({
  verses,
  strikingVerses = [],
  onToggle,
}: {
  verses: BibleVerse[]
  strikingVerses?: number[]
  onToggle?: (verse: number) => void
}) {
  return (
    <ol className="mt-3 space-y-2">
      {verses.map((verse) => {
        const isStriking = strikingVerses.includes(verse.verse)
        const content = (
          <>
            <span className="mr-2 font-sans text-sm text-sage">{verse.verse}</span>
            {verse.text}
          </>
        )
        return (
          <li key={verse.verse} className="font-serif leading-loose">
            {onToggle ? (
              <button
                type="button"
                aria-pressed={isStriking}
                onClick={() => onToggle(verse.verse)}
                className={
                  isStriking
                    ? 'w-full rounded-md bg-gold-soft px-2 py-1 text-left'
                    : 'w-full rounded-md px-2 py-1 text-left hover:bg-muted'
                }
              >
                {content}
                {isStriking && <span className="sr-only">마음에 남은 구절</span>}
              </button>
            ) : (
              <p className="px-2">{content}</p>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function toFoundPassage(result: Awaited<ReturnType<typeof searchBible>>): FoundPassage | null {
  if (result.status === 'verses' && result.verses[0]) {
    const first = result.verses[0]
    const last = result.verses.at(-1) ?? first
    return {
      bookId: first.bookId,
      bookName: first.bookName,
      chapter: first.chapter,
      startVerse: first.verse,
      endVerse: last.verse,
      verses: result.verses,
    }
  }
  if (result.status === 'found' && result.passages[0]) {
    const passage = result.passages[0]
    return {
      bookId: passage.bookId,
      bookName: passage.bookName,
      chapter: passage.chapter,
      startVerse: passage.verseStart,
      endVerse: passage.verseEnd,
      verses: [],
    }
  }
  return null
}

function messageFor(status: Awaited<ReturnType<typeof searchBible>>['status']) {
  if (status === 'invalid') return '책, 장, 절을 다시 확인해 주세요.'
  if (status === 'book') return '장과 절까지 적어 주세요. 예: 시편 23:1-3'
  if (status === 'matches') return '구절을 책, 장, 절로 적어 주세요. 예: 마태복음 6:31-34'
  return '맞는 본문을 찾지 못했습니다. 예: 이사야 43:19'
}
