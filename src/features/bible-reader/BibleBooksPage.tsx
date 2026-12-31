import { useId, useState, type ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router'

import { BibleSourceNote } from '@/components/bible/BibleSourceNote'
import { VerseMatches } from '@/components/bible/VerseMatches'
import { PageHeader } from '@/components/common/PageHeader'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BIBLE_BOOKS, TESTAMENT_LABELS, type BibleBook } from '@/constants/bibleBooks'
import { BibleBackLink } from '@/features/bible-reader/BibleBackLink'
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback'
import { findQuickLinks } from '@/services/bible/bibleReaderService'
import { isVerseSearchable } from '@/services/bible/verseSearchService'
import type { Testament } from '@/types/bible.types'
import { getChapterUnit } from '@/utils/formatReference'
import { SEARCH_PARAMS, toBookPath, toChapterPath } from '@/utils/paths'

const TESTAMENTS: Testament[] = ['OT', 'NT']
const SEARCH_DELAY_MS = 300
const MAX_QUERY_LENGTH = 100

export function BibleBooksPage() {
  const inputId = useId()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? ''
  const [value, setValue] = useState(query)

  // 검색어를 주소에 남겨, 본문을 읽고 돌아와도 결과가 그대로 보이게 한다.
  const search = useDebouncedCallback((nextQuery: string) => {
    setSearchParams(nextQuery ? { [SEARCH_PARAMS.QUERY]: nextQuery } : {}, {
      replace: true,
      preventScrollReset: true,
    })
  }, SEARCH_DELAY_MS)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value)
    search(event.target.value.trim())
  }

  return (
    <>
      <PageHeader
        eyebrow={<BibleBackLink />}
        title="성경 읽기"
        description="구약 39권, 신약 27권의 개역한글 본문을 책과 장별로 읽고, 단어로 찾을 수 있습니다."
      />
      <div className="page-container pb-20">
        <div className="max-w-2xl">
          <Label htmlFor={inputId} className="sr-only">
            책 이름, 구절, 본문 속 단어
          </Label>
          <Input
            id={inputId}
            type="search"
            autoComplete="off"
            value={value}
            maxLength={MAX_QUERY_LENGTH}
            placeholder="책 이름, 구절, 본문 속 단어"
            onChange={handleChange}
            className="h-12 md:text-base"
          />
        </div>
        <div className="mt-10">
          {query ? <BibleQuickSearch query={query} /> : <TestamentSections />}
        </div>
        <div className="mt-14 border-t pt-6">
          <BibleSourceNote />
        </div>
      </div>
    </>
  )
}

function BibleQuickSearch({ query }: { query: string }) {
  const { books, location, isReference } = findQuickLinks(query)

  return (
    <div className="space-y-10">
      {location && (
        <Link
          to={toChapterPath(location.bookId, location.chapter, location.verse, location.verseEnd)}
          className="flex min-h-12 w-fit items-center rounded-md border bg-card px-4 font-semibold text-sage transition-colors hover:border-sage hover:bg-sage-soft"
        >
          {location.label} 읽기
        </Link>
      )}
      {isReference && !location && (
        <p className="text-muted-foreground">성경에 없는 장입니다. 장 번호를 확인해 주세요.</p>
      )}
      {books.length > 0 && <BookList books={books} label="이름이 맞는 책" />}
      {!isReference &&
        (isVerseSearchable(query) ? (
          <VerseMatches key={query} query={query} />
        ) : (
          books.length === 0 && (
            <p className="text-muted-foreground">두 글자 이상 입력하면 본문에서 찾습니다.</p>
          )
        ))}
    </div>
  )
}

function TestamentSections() {
  return (
    <div className="space-y-12">
      {TESTAMENTS.map((testament) => {
        const books = BIBLE_BOOKS.filter((book) => book.testament === testament)
        return (
          <section key={testament} aria-labelledby={`testament-${testament}`}>
            <h2 id={`testament-${testament}`} className="mb-4 text-xl font-semibold">
              {TESTAMENT_LABELS[testament]}{' '}
              <span className="font-normal text-muted-foreground">{books.length}권</span>
            </h2>
            <BookList books={books} label={`${TESTAMENT_LABELS[testament]} 책 목록`} />
          </section>
        )
      })}
    </div>
  )
}

function BookList({ books, label }: { books: BibleBook[]; label: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {books.map(({ id, name, chapterCount }) => (
        <li key={id}>
          <Link
            to={toBookPath(id)}
            className="flex min-h-12 flex-wrap items-center justify-between gap-x-2 rounded-md border bg-card px-3.5 py-2 transition-colors hover:border-sage hover:bg-sage-soft active:bg-sage-soft/70"
          >
            <span className="font-medium">{name}</span>
            <span className="text-sm text-muted-foreground">
              {chapterCount}
              {getChapterUnit(name)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
