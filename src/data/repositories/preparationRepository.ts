import { z } from 'zod'

import { savedSetlistSongSchema } from '@/stores/setlistSongSchema'
import type {
  PreparationChanges,
  PreparationDraft,
  PreparationPassage,
  WorshipPreparation,
} from '@/types/preparation.types'

/*
 * 예배 준비를 읽고 쓰는 곳. 서버를 두면 이 파일만 바꾼다.
 * 예전에 쓴 묵상과 콘티는 지우지 않고, 서비스가 읽을 때 이 기록과 합친다.
 */
const STORAGE_KEY = 'hymnlink:preparations'
const STORAGE_VERSION = 1

const text = z.string().default('')

const passageSchema = z.object({
  id: z.string(),
  bookId: z.string(),
  bookName: z.string(),
  chapter: z.number(),
  startVerse: z.number(),
  endVerse: z.number(),
  strikingVerses: z.array(z.number()).default([]),
}) satisfies z.ZodType<PreparationPassage>

const preparationSchema = z.object({
  id: z.string(),
  title: text,
  worshipDate: z.iso.date().nullable().catch(null),
  worshipType: z
    .enum(['sunday', 'wednesday', 'friday', 'young_adult', 'other'])
    .nullable()
    .catch(null),
  worshipTopic: text,
  leader: text,
  bibleReference: text,
  passages: z.array(passageSchema).default([]),
  receivedWord: text,
  keyPoints: text,
  repeatedWords: text,
  strikingVerses: text,
  background: text,
  meditation: text,
  insight: text,
  application: text,
  receivedHeart: text,
  coreMessage: text,
  sharedWord: text,
  worshipDirection: text,
  worshipPrayer: text,
  intercession: text,
  observation: text,
  desiredMessage: text,
  coreTheme: text,
  reminders: text,
  songs: z.array(savedSetlistSongSchema).default([]),
  status: z.enum(['draft', 'completed']).catch('draft'),
  createdAt: z.string(),
  updatedAt: z.string(),
}) satisfies z.ZodType<WorshipPreparation>

const storageSchema = z.object({ preparations: z.array(z.unknown()) })

function readItems(): unknown[] {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === null ? [] : storageSchema.parse(JSON.parse(saved)).preparations
}

function writeItems(preparations: unknown[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, preparations }))
}

function parseItem(item: unknown): WorshipPreparation | null {
  return preparationSchema.safeParse(item).data ?? null
}

async function findAll(): Promise<WorshipPreparation[]> {
  return readItems().flatMap((item) => parseItem(item) ?? [])
}

async function findById(id: string): Promise<WorshipPreparation | null> {
  return (await findAll()).find((preparation) => preparation.id === id) ?? null
}

async function save(
  draft: PreparationDraft,
  changes: PreparationChanges,
): Promise<WorshipPreparation> {
  const items = readItems()
  const index = items.findIndex((item) => parseItem(item)?.id === draft.id)
  const existing = parseItem(items[index])
  const now = new Date().toISOString()
  const saved: WorshipPreparation = existing
    ? { ...existing, ...changes, updatedAt: now }
    : { ...draft, createdAt: now, updatedAt: now }

  writeItems(existing ? items.with(index, saved) : [...items, saved])
  return saved
}

async function remove(id: string): Promise<void> {
  writeItems(readItems().filter((item) => parseItem(item)?.id !== id))
}

export const preparationRepository = { findAll, findById, save, remove }
