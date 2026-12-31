import { Link } from 'react-router'

import { ErrorState } from '@/components/common/ErrorState'
import { LinkSourceBadge } from '@/components/song/LinkSourceBadge'
import { SongCover } from '@/components/song/SongCover'
import { Skeleton } from '@/components/ui/skeleton'
import { useDailyPassage } from '@/features/home/useDailyPassage'
import type { DailyPassage } from '@/services/bible/dailyPassageService'
import { formatReference } from '@/utils/formatReference'
import { toSongPath } from '@/utils/paths'

const TITLE_ID = 'home-daily-passage'

export function DailyPassageSection() {
  const { data, isPending, isError, refetch } = useDailyPassage()

  return (
    <section aria-labelledby={TITLE_ID} className="border-y bg-sage-soft/50">
      <div className="page-container py-14 sm:py-20">
        <h2 id={TITLE_ID} className="font-semibold text-sage">
          오늘의 말씀과 찬양
        </h2>
        <div aria-busy={isPending} className="mt-6">
          {isPending && <DailyPassageSkeleton />}
          {isError && <ErrorState onRetry={() => void refetch()} />}
          {data && <DailyPassageContent passage={data} />}
        </div>
      </div>
    </section>
  )
}

interface DailyPassageContentProps {
  passage: DailyPassage
}

function DailyPassageContent({ passage: { reference, songs } }: DailyPassageContentProps) {
  return (
    <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
      <div>
        <blockquote className="font-serif text-xl leading-loose font-medium text-primary sm:text-2xl sm:leading-loose">
          {reference.text}
        </blockquote>
        <p className="mt-5 font-semibold">{formatReference(reference)}</p>
        <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">{reference.summary}</p>
      </div>
      <ul className="divide-y self-start border-y">
        {songs.map(({ song, reason, source }) => (
          <li key={song.id} className="py-6">
            <div className="flex items-center gap-4">
              <SongCover song={song} className="w-16 shrink-0" />
              <div className="min-w-0">
                <h3 className="leading-snug font-semibold">
                  <Link
                    to={toSongPath(song.id)}
                    className="rounded-sm underline-offset-4 hover:underline"
                  >
                    {song.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{song.artist}</p>
              </div>
            </div>
            <p className="mt-4 leading-relaxed">{reason}</p>
            <div className="mt-3">
              <LinkSourceBadge source={source} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function DailyPassageSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
      <div className="space-y-4">
        <Skeleton className="h-7 w-full bg-border" />
        <Skeleton className="h-7 w-full bg-border" />
        <Skeleton className="h-7 w-3/5 bg-border" />
        <Skeleton className="h-5 w-32 bg-border" />
      </div>
      <Skeleton className="h-52 bg-border" />
    </div>
  )
}
