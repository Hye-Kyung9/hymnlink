import { useParams } from 'react-router'

import { NotFoundPage } from '@/components/common/NotFoundPage'
import { PageHeader } from '@/components/common/PageHeader'
import { findBibleBook, TESTAMENT_LABELS } from '@/constants/bibleBooks'
import { ROUTES } from '@/constants/routes'
import { BibleBackLink } from '@/features/bible-reader/BibleBackLink'
import { ChapterGrid } from '@/components/bible/ChapterGrid'
import { getChapterUnit } from '@/utils/formatReference'

export function BookChaptersPage() {
  const { bookId = '' } = useParams()
  const book = findBibleBook(bookId)
  if (!book) return <NotFoundPage />

  const unit = getChapterUnit(book.name)
  return (
    <>
      <PageHeader
        eyebrow={<BibleBackLink to={ROUTES.BIBLE_BOOKS} label="성경 책 목록" />}
        title={book.name}
        description={`${TESTAMENT_LABELS[book.testament]} · 모두 ${book.chapterCount}${unit}. 읽을 ${unit}을 고르세요.`}
      />
      <div className="page-container pb-20">
        <ChapterGrid book={book} />
      </div>
    </>
  )
}
