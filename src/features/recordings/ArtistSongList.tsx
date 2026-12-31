import { Link } from 'react-router'

import { SongCover } from '@/components/song/SongCover'
import { getVersionLabel } from '@/constants/versions'
import type { SongVersions } from '@/types/recording.types'
import { isHymn } from '@/utils/listenLinks'
import { toSongVersionsPath } from '@/utils/paths'

interface ArtistSongListProps {
  id: string
  title: string
  songs: SongVersions[]
  artistId: string
}

/** 누르면 이 아티스트의 영상만 고른 상태로 찬양 상세가 열린다. */
export function ArtistSongList({ id, title, songs, artistId }: ArtistSongListProps) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold">
        {title} <span className="font-normal text-muted-foreground">{songs.length}곡</span>
      </h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {songs.map(({ song, recordings, videoCount }) => (
          <li key={song.id}>
            <Link
              to={toSongVersionsPath(song.id, videoCount > 0 ? artistId : null)}
              className="flex h-full items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-sage active:bg-sage-soft/40"
            >
              <SongCover song={song} className="w-11 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1">
                <p className="leading-snug font-semibold">{song.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {videoCount > 0
                    ? recordings
                        .map(
                          ({ versionType, videos }) =>
                            `${getVersionLabel(versionType, isHymn(song))} ${videos.length}`,
                        )
                        .join(' · ')
                    : (song.album ?? song.artist)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
