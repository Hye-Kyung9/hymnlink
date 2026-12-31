import { Video } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { PageHeader } from '@/components/common/PageHeader'
import { SearchExamples } from '@/components/common/SearchExamples'
import { SearchForm } from '@/components/common/SearchForm'
import { ROUTES } from '@/constants/routes'
import { FavoriteSongsSection } from '@/features/favorites/FavoriteSongsSection'
import { SongSearchResults } from '@/features/song-search/SongSearchResults'
import { MatchedVideos } from '@/features/youtube/MatchedVideos'
import { SEARCH_PARAMS, toSearchPath } from '@/utils/paths'

const EXAMPLE_GROUPS = [
  {
    title: '제목',
    description: '일부만 입력해도 됩니다. 찬송가는 장 번호로도 찾을 수 있습니다.',
    examples: ['목마른 사슴', 'Way Maker', '새찬송가 305장'],
  },
  {
    title: '아티스트',
    description: '찬양 사역자나 워십팀, 찬송가 작사자 이름으로 찾습니다.',
    examples: ['손경민', '마커스워십', '맷 레드먼'],
  },
  {
    title: '주제와 키워드',
    description: '예배 주제나 찬양이 전하는 내용을 입력하세요.',
    examples: ['은혜', '광야', '십자가 사랑'],
  },
]

export function SongSearchPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? ''

  return (
    <>
      <PageHeader
        title="찬양으로 말씀 찾기"
        description="찬양 제목, 아티스트, 주제로 검색하고 찬양에 담긴 성경 말씀을 확인하세요."
      />
      <div className="page-container pb-20">
        <div className="max-w-2xl">
          <SearchForm
            label="찬양 제목, 아티스트, 주제"
            placeholder="예: 목마른 사슴"
            submitLabel="말씀 찾기"
            query={query}
            onSearch={(value) => void navigate(toSearchPath(ROUTES.SONG_SEARCH, value))}
          />
          <Link
            to={ROUTES.LATEST}
            className="mt-2 flex w-fit items-center gap-1.5 rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            <Video className="size-4" aria-hidden="true" />
            워십팀 최신 영상 보기
          </Link>
        </div>
        <div className="mt-8">
          {query ? (
            <div className="space-y-12">
              <SongSearchResults query={query} />
              <MatchedVideos
                title="YouTube에서 찾은 찬양"
                description="등록되지 않은 찬양도 YouTube에서 찾아, 영상의 제목과 설명에 담긴 말씀을 함께 보여 줍니다. HymnLink가 자동으로 비교한 결과이며, 공식 채널이 아닌 영상도 있습니다."
                buttonLabel={`YouTube에서 ‘${query}’ 찾기`}
                emptyMessage={`YouTube에서 ‘${query}’에 맞는 찬양 영상을 찾지 못했습니다.`}
                target={{ songQuery: query }}
              />
            </div>
          ) : (
            <div className="space-y-14">
              <SearchExamples route={ROUTES.SONG_SEARCH} groups={EXAMPLE_GROUPS} />
              <FavoriteSongsSection />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
