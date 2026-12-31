import { devotionRepository } from '@/data/repositories/devotionRepository'
import { preparationRepository } from '@/data/repositories/preparationRepository'
import { DEVOTION_TEXT_FIELDS } from '@/constants/devotionSections'
import { useSetlistsStore } from '@/stores/setlistsStore'
import type { Devotion } from '@/types/devotion.types'
import type {
  PreparationChanges,
  PreparationDraft,
  WorshipPreparation,
} from '@/types/preparation.types'
import type { Setlist, SetlistSong } from '@/types/setlist.types'
import { createId } from '@/utils/createId'
import { formatReference } from '@/utils/formatReference'

const TEXT_FIELDS = [...DEVOTION_TEXT_FIELDS, 'coreTheme', 'reminders', 'leader'] as const

function joinWritten(...parts: string[]) {
  const kept: string[] = []
  for (const part of parts) {
    const text = part.trim()
    if (text && !kept.includes(text)) kept.push(text)
  }
  return kept.join('\n\n')
}

/** 예전 칸에 나뉘어 있던 글을 지금 쓰는 묵상과 기도 칸으로 모은다. */
function foldPreparation<T extends PreparationDraft>(preparation: T): T {
  return {
    ...preparation,
    meditation: joinWritten(
      preparation.observation,
      preparation.keyPoints,
      preparation.meditation,
      preparation.insight,
      preparation.application,
      preparation.receivedHeart,
      preparation.desiredMessage,
      preparation.coreMessage,
    ),
    worshipPrayer: joinWritten(preparation.worshipPrayer, preparation.intercession),
    observation: '',
    keyPoints: '',
    insight: '',
    application: '',
    receivedHeart: '',
    desiredMessage: '',
    coreMessage: '',
    intercession: '',
  }
}

export function createPreparationDraft(id = createId()): PreparationDraft {
  return {
    id,
    title: '',
    worshipDate: null,
    worshipType: null,
    worshipTopic: '',
    leader: '',
    bibleReference: '',
    passages: [],
    receivedWord: '',
    keyPoints: '',
    repeatedWords: '',
    strikingVerses: '',
    background: '',
    meditation: '',
    insight: '',
    application: '',
    receivedHeart: '',
    coreMessage: '',
    sharedWord: '',
    worshipDirection: '',
    worshipPrayer: '',
    intercession: '',
    observation: '',
    desiredMessage: '',
    coreTheme: '',
    reminders: '',
    songs: [],
    status: 'draft',
  }
}

function fromDevotion(devotion: Devotion): WorshipPreparation {
  return {
    ...createPreparationDraft(devotion.id),
    title: devotion.title,
    worshipDate: devotion.worshipDate,
    worshipType: devotion.worshipType,
    worshipTopic: devotion.worshipTopic,
    receivedWord: devotion.receivedWord,
    keyPoints: devotion.keyPoints,
    repeatedWords: devotion.repeatedWords,
    strikingVerses: devotion.strikingVerses,
    background: devotion.background,
    meditation: devotion.meditation,
    insight: devotion.insight,
    application: devotion.application,
    receivedHeart: devotion.receivedHeart,
    coreMessage: devotion.coreMessage,
    sharedWord: devotion.sharedWord,
    worshipDirection: devotion.worshipDirection,
    worshipPrayer: devotion.worshipPrayer,
    intercession: devotion.intercession,
    coreTheme: devotion.worshipTopic,
    status: devotion.status,
    createdAt: devotion.createdAt,
    updatedAt: devotion.updatedAt,
  }
}

function fromSetlist(setlist: Setlist): WorshipPreparation {
  return {
    ...createPreparationDraft(setlist.id),
    title: setlist.title,
    worshipDate: setlist.date,
    worshipTopic: setlist.theme,
    bibleReference: setlist.bibleReference,
    songs: setlist.songs,
    createdAt: setlist.createdAt,
    updatedAt: setlist.updatedAt,
  }
}

function withSetlistSongs(
  preparation: WorshipPreparation,
  setlist: Setlist | undefined,
): WorshipPreparation {
  if (!setlist) return preparation
  return {
    ...preparation,
    songs: setlist.songs,
    updatedAt:
      setlist.updatedAt > preparation.updatedAt ? setlist.updatedAt : preparation.updatedAt,
  }
}

/** 예전에 따로 저장한 묵상과 콘티를 지우지 않고, 같은 id의 예배 준비로 보여 준다. */
async function collectPreparations(): Promise<WorshipPreparation[]> {
  const [saved, devotions] = await Promise.all([
    preparationRepository.findAll(),
    devotionRepository.findAll(),
  ])
  const setlists = useSetlistsStore.getState().setlists
  const byId = new Map(saved.map((preparation) => [preparation.id, preparation]))

  for (const devotion of devotions) {
    if (!byId.has(devotion.id)) byId.set(devotion.id, fromDevotion(devotion))
  }
  for (const setlist of setlists) {
    const existing = byId.get(setlist.id)
    byId.set(setlist.id, existing ? withSetlistSongs(existing, setlist) : fromSetlist(setlist))
  }

  return [...byId.values()].map((preparation) =>
    foldPreparation(
      withSetlistSongs(
        preparation,
        setlists.find((setlist) => setlist.id === preparation.id),
      ),
    ),
  )
}

export async function getPreparations(): Promise<WorshipPreparation[]> {
  const preparations = await collectPreparations()
  return preparations.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getPreparation(id: string): Promise<WorshipPreparation | null> {
  return (await collectPreparations()).find((preparation) => preparation.id === id) ?? null
}

function toSetlistDraft(preparation: PreparationDraft) {
  const passageLabel = preparation.passages
    .map(({ bookName, chapter, startVerse, endVerse }) =>
      formatReference({ bookName, chapter, verseStart: startVerse, verseEnd: endVerse }),
    )
    .join(', ')
  return {
    id: preparation.id,
    title: preparation.title.trim() || preparation.worshipTopic.trim() || '제목 없는 예배 준비',
    date: preparation.worshipDate,
    theme: preparation.worshipTopic,
    bibleReference: passageLabel || preparation.bibleReference,
    songs: preparation.songs,
  }
}

function withFreshVideoTitles(songs: SetlistSong[], setlistSongs: SetlistSong[]) {
  const current = new Map(setlistSongs.map((song) => [song.id, song]))
  return songs.map((song) => {
    const latest = current.get(song.id)
    return latest?.video ? { ...song, video: latest.video } : song
  })
}

export async function savePreparation(
  draft: PreparationDraft,
  changes: PreparationChanges,
): Promise<WorshipPreparation> {
  const setlist = useSetlistsStore.getState().setlists.find(({ id }) => id === draft.id)
  const songs = withFreshVideoTitles(changes.songs ?? draft.songs, setlist?.songs ?? [])
  const folded = foldPreparation({ ...draft, ...changes, songs })
  const saved = await preparationRepository.save(folded, folded)
  useSetlistsStore.getState().saveSetlist(toSetlistDraft(saved))
  return {
    ...saved,
    songs: useSetlistsStore.getState().setlists.find(({ id }) => id === saved.id)?.songs ?? songs,
  }
}

export async function deletePreparation(id: string): Promise<void> {
  await preparationRepository.remove(id)
  await devotionRepository.remove(id)
  useSetlistsStore.getState().deleteSetlist(id)
}

export function isBlankPreparation(preparation: PreparationDraft) {
  const texts = [
    preparation.title,
    preparation.worshipTopic,
    preparation.bibleReference,
    ...TEXT_FIELDS.map((field) => preparation[field]),
  ]
  return (
    preparation.worshipDate === null &&
    preparation.worshipType === null &&
    preparation.passages.length === 0 &&
    preparation.songs.length === 0 &&
    texts.every((text) => text.trim() === '')
  )
}

export function getPreparationTitle(preparation: Pick<PreparationDraft, 'title' | 'worshipTopic'>) {
  return preparation.title.trim() || preparation.worshipTopic.trim() || '제목 없는 예배 준비'
}
