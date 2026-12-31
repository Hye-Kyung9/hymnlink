import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'

import { ThemeBadges } from '@/components/category/ThemeBadges'
import { FavoriteButton } from '@/components/song/FavoriteButton'
import { SongCover } from '@/components/song/SongCover'
import { Button } from '@/components/ui/button'
import { AddToSetlistButton } from '@/features/setlists/AddToSetlistButton'
import { toSongItem } from '@/stores/setlistsStore'
import type { Song } from '@/types/song.types'
import { getListenLinks, isHymn } from '@/utils/listenLinks'
import { toArtistPath } from '@/utils/paths'

interface SongOverviewProps {
  song: Song
}

export function SongOverview({ song }: SongOverviewProps) {
  const isHymnSong = isHymn(song)
  // 확인되지 않아 비어 있는 정보는 표시하지 않는다.
  const details = [
    { label: isHymnSong ? '찬송가' : '앨범', value: song.album },
    { label: '발매', value: song.releaseYear && `${song.releaseYear}년` },
  ].filter(({ value }) => value)

  return (
    <div className="page-container grid gap-8 py-12 sm:grid-cols-[14rem_1fr] sm:gap-12 sm:py-16 lg:grid-cols-[18rem_1fr]">
      <SongCover song={song} className="w-40 sm:w-full" />
      <div className="min-w-0">
        <h1 className="font-serif text-3xl leading-snug font-semibold tracking-tight sm:text-4xl sm:leading-snug">
          {song.title}
        </h1>
        {song.alternateTitles.length > 0 && (
          <p className="mt-1.5 text-lg text-muted-foreground">{song.alternateTitles.join(' · ')}</p>
        )}
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5">
          <div className="flex gap-2">
            <dt className="text-muted-foreground">{isHymnSong ? '작사' : '원곡 아티스트'}</dt>
            <dd>
              <Link
                to={toArtistPath(song.originalArtistId)}
                className="rounded-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {song.artist}
              </Link>
            </dd>
          </div>
          {details.map(({ label, value }) => (
            <div key={label} className="flex gap-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">{song.summary}</p>
        <div className="mt-5">
          <ThemeBadges themes={song.themes} />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          <AddToSetlistButton title={song.title} item={toSongItem(song.id)} />
          <FavoriteButton song={song} hasLabel />
          {getListenLinks(song).map(({ label, url }) => (
            <Button key={label} asChild variant="ghost">
              <a href={url} target="_blank" rel="noreferrer">
                {label}
                <ExternalLink aria-hidden="true" />
                <span className="sr-only">(새 창)</span>
              </a>
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
