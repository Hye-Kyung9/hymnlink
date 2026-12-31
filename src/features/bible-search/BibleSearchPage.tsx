import { BookOpen } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { PageHeader } from '@/components/common/PageHeader'
import { SearchExamples } from '@/components/common/SearchExamples'
import { SearchForm } from '@/components/common/SearchForm'
import { ROUTES } from '@/constants/routes'
import { BibleSearchResults } from '@/features/bible-search/BibleSearchResults'
import { SEARCH_PARAMS, toSearchPath } from '@/utils/paths'

const LONG_TEXT = {
  label: '성경 본문',
  placeholder: '설교 본문이나 묵상 중인 말씀을 붙여 넣으세요',
  toggleLabel: '본문을 직접 붙여 넣기',
  backLabel: '구절이나 단어로 검색하기',
}

const EXAMPLE_GROUPS = [
  {
    title: '성경 구절',
    description: '책과 장, 절을 입력하세요. 마 6:31-34처럼 범위를 적으면 그 절만큼 찾습니다.',
    examples: ['시편 23편 1절', '마 6:31-34', '롬 12:1'],
  },
  {
    title: '본문 속 단어',
    description: '기억나는 표현이나 핵심 단어로 찾습니다.',
    examples: ['두려워 말라', '광야', '염려'],
  },
  {
    title: '본문 직접 입력',
    description: '본문을 그대로 붙여 넣어도 됩니다. 번역본이 조금 달라도 찾을 수 있습니다.',
    examples: ['여호와는 나의 목자시니 내게 부족함이 없으리로다'],
  },
]

export function BibleSearchPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? ''

  return (
    <>
      <PageHeader
        title="말씀으로 찬양 찾기"
        description="성경 구절이나 본문을 입력하면 말씀의 주제와 문맥에 어울리는 찬양을 찾아드립니다."
      />
      <div className="page-container pb-20">
        <div className="max-w-2xl">
          <SearchForm
            label="성경 구절이나 단어"
            placeholder="예: 시편 23편 1절"
            submitLabel="찬양 찾기"
            query={query}
            onSearch={(value) => void navigate(toSearchPath(ROUTES.BIBLE_SEARCH, value))}
            longText={LONG_TEXT}
          />
          <Link
            to={ROUTES.BIBLE_BOOKS}
            className="mt-2 flex w-fit items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            <BookOpen className="size-4" aria-hidden="true" />
            성경 책별로 읽으며 찾기
          </Link>
        </div>
        <div className="mt-8">
          {query ? (
            <BibleSearchResults
              query={query}
              selectedPassageId={searchParams.get(SEARCH_PARAMS.PASSAGE)}
            />
          ) : (
            <SearchExamples route={ROUTES.BIBLE_SEARCH} groups={EXAMPLE_GROUPS} />
          )}
        </div>
      </div>
    </>
  )
}
