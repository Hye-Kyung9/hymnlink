import { Link } from 'react-router'

import { LinkedReferenceItem } from '@/components/bible/LinkedReferenceItem'
import { ThemeBadges } from '@/components/category/ThemeBadges'
import { SongCover } from '@/components/song/SongCover'
import { useVersionSummaries } from '@/features/recordings/useRecordings'
import type { SongMatchField, SongSearchResult } from '@/services/song/songSearchService'
import { isHymn } from '@/utils/listenLinks'
import { toArtistPath, toSongPath } from '@/utils/paths'

const FIELD_LABELS: Record<SongMatchField, string> = {
  title: '제목',
  artist: '아티스트',
  theme: '주제',
  keyword: '키워드',
  album: '수록 정보',
  summary: '핵심 메시지',
}

interface SongSearchResultCardProps {
  result: SongSearchResult
}

export function SongSearchResultCard({
  result: { song, matchedFields },
}: SongSearchResultCardProps) {
  const { data: summaries } = useVersionSummaries()
  const versions = summaries?.get(song.id)
  const release = [song.album, song.releaseYear].filter(Boolean).join(', ')

  return (
    <article className="grid gap-6 rounded-xl border bg-card p-5 sm:p-6 lg:grid-cols-[2fr_3fr] lg:gap-10">
      <div>
        <div className="flex gap-4">
          <SongCover song={song} className="w-20 shrink-0 self-start" />
          <div className="min-w-0">
            <h3 className="text-lg leading-snug font-semibold">
              <Link
                to={toSongPath(song.id)}
                className="rounded-sm underline-offset-4 hover:underline"
              >
                {song.title}
              </Link>
            </h3>
            {song.alternateTitles.length > 0 && (
              <p className="mt-0.5 text-sm text-muted-foreground">
                {song.alternateTitles.join(' · ')}
              </p>
            )}
            <p className="mt-1 text-sm">
              <span className="text-muted-foreground">{isHymn(song) ? '작사' : '원곡'}</span>{' '}
              <Link
                to={toArtistPath(song.originalArtistId)}
                className="rounded-sm underline-offset-4 hover:underline"
              >
                {song.artist}
              </Link>
            </p>
            {release && <p className="mt-0.5 text-sm text-muted-foreground">{release}</p>}
          </div>
        </div>
        <p className="mt-4 mb-4 leading-relaxed">{song.summary}</p>
        <ThemeBadges themes={song.themes} />
        {versions && (
          <p className="mt-4 text-sm leading-relaxed">
            <span className="text-muted-foreground">부른 아티스트</span>{' '}
            {versions.artistNames.join(', ')}{' '}
            <Link
              to={toSongPath(song.id)}
              className="rounded-sm font-medium whitespace-nowrap text-primary underline-offset-4 hover:underline"
            >
              영상 {versions.videoCount}개<span className="sr-only">: {song.title}</span>
            </Link>
          </p>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          검색어 일치: {matchedFields.map((field) => FIELD_LABELS[field]).join(', ')}
        </p>
      </div>
      <div className="border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
        <h4 className="text-sm font-medium text-muted-foreground">이 찬양에 담긴 말씀</h4>
        <ul className="mt-3 space-y-6">
          {song.bibleReferences.map((reference) => (
            <li key={reference.id}>
              <LinkedReferenceItem reference={reference} />
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
