import { Link } from 'react-router'

import { SongCover } from '@/components/song/SongCover'
import { useArtistSearch } from '@/features/recordings/useRecordings'
import type { SongVersions } from '@/types/recording.types'
import { toArtistPath, toSongVersionsPath } from '@/utils/paths'

const MAX_SONGS = 5

/** 검색어가 아티스트 이름이면 원곡으로 발표한 찬양과 다시 부른 찬양을 나눠 보여 준다. */
export function ArtistSearchResults({ query }: { query: string }) {
  const { data: results = [] } = useArtistSearch(query)
  if (results.length === 0) return null

  return (
    <section aria-labelledby="artist-results-title">
      <h2 id="artist-results-title" className="text-xl font-semibold">
        아티스트
      </h2>
      <ul className="mt-4 space-y-4">
        {results.map(({ artist, originalSongs, coverSongs }) => (
          <li key={artist.id} className="rounded-xl border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <SongCover
                song={{ id: artist.id, title: artist.name }}
                className="w-12 shrink-0 rounded-full"
              />
              <div className="min-w-0">
                <h3 className="text-lg font-semibold">
                  <Link
                    to={toArtistPath(artist.id)}
                    className="rounded-sm underline-offset-4 hover:underline"
                  >
                    {artist.name}
                  </Link>
                </h3>
                {artist.englishName && (
                  <p className="text-sm text-muted-foreground">{artist.englishName}</p>
                )}
              </div>
            </div>
            <dl className="mt-4 space-y-3 empty:hidden">
              <SongLinks
                label={artist.type === 'hymn_writer' ? '작사' : '원곡'}
                songs={originalSongs}
                artistId={artist.id}
              />
              <SongLinks label="다시 부름" songs={coverSongs} artistId={artist.id} />
            </dl>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface SongLinksProps {
  label: string
  songs: SongVersions[]
  artistId: string
}

function SongLinks({ label, songs, artistId }: SongLinksProps) {
  if (songs.length === 0) return null
  const hiddenCount = songs.length - MAX_SONGS

  return (
    <div className="flex gap-4">
      <dt className="w-16 shrink-0 py-1 text-sm text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap gap-x-4">
        {songs.slice(0, MAX_SONGS).map(({ song, videoCount }) => (
          <Link
            key={song.id}
            to={toSongVersionsPath(song.id, videoCount > 0 ? artistId : null)}
            className="rounded-sm py-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {song.title}
          </Link>
        ))}
        {hiddenCount > 0 && (
          <Link
            to={toArtistPath(artistId)}
            className="rounded-sm py-1 text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            외 {hiddenCount}곡
          </Link>
        )}
      </dd>
    </div>
  )
}
