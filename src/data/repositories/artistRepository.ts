import { ARTISTS } from '@/data/artists'
import { WORSHIP_TEAMS } from '@/data/worshipTeams'
import type { Artist } from '@/types/artist.types'

const ALL_ARTISTS: Artist[] = [
  ...WORSHIP_TEAMS.map(({ id, name, englishName, channel }): Artist => ({
    id,
    name,
    englishName,
    type: 'worship_team',
    channel,
  })),
  ...ARTISTS.map((artist): Artist => ({ ...artist, channel: null })),
]

async function findAll(): Promise<Artist[]> {
  return ALL_ARTISTS
}

async function findById(id: string): Promise<Artist | null> {
  return ALL_ARTISTS.find((artist) => artist.id === id) ?? null
}

export const artistRepository = { findAll, findById }
