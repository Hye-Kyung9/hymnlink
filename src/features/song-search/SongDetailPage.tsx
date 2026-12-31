import { Music } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { SongConnections } from '@/components/song/SongConnections'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { YoutubeAttribution } from '@/components/youtube/YoutubeAttribution'
import { YoutubePlayer } from '@/components/youtube/YoutubePlayer'
import { ROUTES } from '@/constants/routes'
import { SongArtistsSection } from '@/features/recordings/SongArtistsSection'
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

function SongDetailContent({ detail }: SongDetailContentProps) {
  const { song } = detail
  return (
    <>
      <title>{`${song.title} | HymnLink`}</title>
      <SongOverview song={song} />
      {song.youtubeVideoId && song.youtubeUrl && (
        <section aria-labelledby="song-video" className="page-container pb-14 sm:pb-16">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2
              id="song-video"
              className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              공식 영상
            </h2>
            <YoutubeAttribution href={song.youtubeUrl} label="YouTube에서 보기" />
          </div>
          <div className="max-w-4xl">
            <YoutubePlayer videoId={song.youtubeVideoId} title={song.title} />
          </div>
        </section>
      )}
      <SongConnections detail={detail}>
        <SongArtistsSection song={song} />
      </SongConnections>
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
