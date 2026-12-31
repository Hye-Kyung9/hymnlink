import { Music } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { SongGrid } from '@/components/song/SongGrid'
import { LinkedReferenceItem } from '@/components/bible/LinkedReferenceItem'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/constants/routes'
import { SongOverview } from '@/features/song-search/SongOverview'
import { useSongDetail } from '@/features/song-search/useSongDetail'
import type { SongDetail } from '@/services/song/songService'

export function SongDetailPage() {
  const { id = '' } = useParams()
  const { data: detail, isPending, isError, refetch } = useSongDetail(id)

  if (isPending) return <SongDetailSkeleton />
  if (isError) {
    return (
      <>
        <PageHeader title="찬양을 불러오지 못했습니다" />
        <div className="page-container pb-20">
          <ErrorState onRetry={() => void refetch()} />
        </div>
      </>
    )
  }
  if (!detail) return <SongNotFound />
  return <SongDetailContent detail={detail} />
}

interface SongDetailContentProps {
  detail: SongDetail
}

function SongDetailContent({ detail: { song, similarSongs } }: SongDetailContentProps) {
  return (
    <>
      <title>{`${song.title} | HymnLink`}</title>
      <SongOverview song={song} />
      <section aria-labelledby="song-references" className="border-y bg-sage-soft/50">
        <div className="page-container py-14 sm:py-16">
          <h2
            id="song-references"
            className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            이 찬양에 담긴 말씀
          </h2>
          <ul className="mt-8 grid gap-5 lg:grid-cols-2">
            {song.bibleReferences.map((reference) => (
              <li key={reference.id} className="rounded-xl border bg-card p-5 sm:p-6">
                <LinkedReferenceItem reference={reference} isTextOpen />
              </li>
            ))}
          </ul>
        </div>
      </section>
      {similarSongs.length > 0 && (
        <section aria-labelledby="similar-songs" className="page-container py-14 sm:py-16">
          <h2
            id="similar-songs"
            className="mb-8 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            비슷한 주제의 찬양
          </h2>
          <SongGrid songs={similarSongs} />
        </section>
      )}
    </>
  )
}

function SongNotFound() {
  return (
    <>
      <PageHeader title="찬양을 찾을 수 없습니다" />
      <div className="page-container pb-20">
        <EmptyState
          icon={Music}
          title="등록되지 않은 찬양입니다"
          description="주소가 바뀌었을 수 있습니다. 제목이나 아티스트로 다시 찾아보세요."
          action={
            <Button asChild>
              <Link to={ROUTES.SONG_SEARCH}>찬양 검색하기</Link>
            </Button>
          }
        />
      </div>
    </>
  )
}

function SongDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      className="page-container grid gap-8 py-12 sm:grid-cols-[14rem_1fr] sm:gap-12 sm:py-16 lg:grid-cols-[18rem_1fr]"
    >
      <title>찬양 | HymnLink</title>
      <h1 className="sr-only">찬양을 불러오는 중</h1>
      <Skeleton className="aspect-square w-40 rounded-lg sm:w-full" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-20 max-w-xl" />
        <Skeleton className="h-10 w-64" />
      </div>
    </div>
  )
}
