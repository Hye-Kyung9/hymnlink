import { Link } from 'react-router'

import { ThemeBadges } from '@/components/category/ThemeBadges'
import { FavoriteButton } from '@/components/song/FavoriteButton'
import { SongGrid } from '@/components/song/SongGrid'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { AddToSetlistButton } from '@/features/setlists/AddToSetlistButton'
import type { Song } from '@/types/song.types'
import { toSongPath } from '@/utils/paths'

/** 이 영상이 공식 영상으로 등록된 찬양의 정보. YouTube가 아니라 HymnLink가 정리한 내용이다. */
export function LinkedSongPanel({ song }: { song: Song }) {
  return (
    <section aria-labelledby="linked-song" className="rounded-xl border bg-card p-5 sm:p-6">
      <p className="text-sm text-muted-foreground">HymnLink가 정리한 찬양 정보</p>
      <h2 id="linked-song" className="mt-1.5 font-serif text-2xl font-semibold tracking-tight">
        <Link to={toSongPath(song.id)} className="rounded-sm underline-offset-4 hover:underline">
          {song.title}
        </Link>
      </h2>
      <p className="mt-1 text-muted-foreground">{song.artist}</p>
      <p className="mt-4 max-w-2xl leading-relaxed">{song.summary}</p>
      <div className="mt-4">
        <ThemeBadges themes={song.themes} />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <AddToSetlistButton song={song} />
        <FavoriteButton song={song} hasLabel />
      </div>
    </section>
  )
}

/** 등록되지 않은 영상에는 말씀을 추측해 붙이지 않는다. */
export function UnlinkedVideoPanel({ sameTitleSongs }: { sameTitleSongs: Song[] }) {
  if (sameTitleSongs.length > 0) {
    return (
      <section aria-labelledby="same-title-songs" className="border-t pt-8">
        <h2 id="same-title-songs" className="text-xl font-semibold">
          제목이 같은 찬양
        </h2>
        <p className="mt-1.5 mb-6 leading-relaxed text-muted-foreground">
          HymnLink에 등록된 찬양 중 제목이 같은 곡입니다. 다른 곡일 수 있으니 아티스트를 확인하세요.
          말씀과 콘티 추가는 찬양 화면에서 볼 수 있습니다.
        </p>
        <SongGrid songs={sameTitleSongs} />
      </section>
    )
  }

  return (
    <section
      aria-labelledby="unlinked-video"
      className="rounded-xl border border-dashed p-5 sm:p-6"
    >
      <h2 id="unlinked-video" className="font-semibold">
        아직 말씀과 연결되지 않은 영상입니다
      </h2>
      <p className="mt-1.5 leading-relaxed text-muted-foreground">
        HymnLink에 등록된 찬양만 관련 말씀을 보여 주고 콘티에 담을 수 있습니다. 근거 없이 말씀을
        추천하지 않습니다.
      </p>
      <Button asChild variant="outline" className="mt-4">
        <Link to={ROUTES.SONG_SEARCH}>등록된 찬양 찾기</Link>
      </Button>
    </section>
  )
}
