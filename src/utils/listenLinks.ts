import type { Song, SongRecord } from '@/types/song.types'

const HYMNAL_NAME = '새찬송가'

/** 찬송가는 원곡 아티스트가 작사자, album이 새찬송가 장수다. */
export function isHymn({ album }: Pick<SongRecord, 'album'>) {
  return album?.startsWith(HYMNAL_NAME) ?? false
}

export interface ListenLink {
  label: string
  url: string
}

/** 확인된 공식 링크가 없으면 해당 서비스의 검색 결과로 연결하고, 문구로 구분한다. */
export function getListenLinks(song: Song): ListenLink[] {
  const query = encodeURIComponent(
    isHymn(song) ? `${song.album} ${song.title}` : `${song.title} ${song.artist}`,
  )
  return [
    song.youtubeUrl
      ? { label: 'YouTube에서 듣기', url: song.youtubeUrl }
      : {
          label: 'YouTube에서 검색',
          url: `https://www.youtube.com/results?search_query=${query}`,
        },
    song.spotifyUrl
      ? { label: 'Spotify에서 듣기', url: song.spotifyUrl }
      : { label: 'Spotify에서 검색', url: `https://open.spotify.com/search/${query}` },
  ]
}
