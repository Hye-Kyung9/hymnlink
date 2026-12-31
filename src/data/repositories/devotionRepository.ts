import { z } from 'zod'

import type { Devotion, DevotionChanges, DevotionDraft } from '@/types/devotion.types'

/*
 * 묵상을 읽고 쓰는 곳. 서버(Supabase 등)를 두면 이 파일만 바꾼다.
 * 탭을 닫는 순간에도 저장이 끝나도록, 쓰기 전에 await를 넣지 않는다.
 */
const STORAGE_KEY = 'hymnlink:devotions'
const STORAGE_VERSION = 1

/** 나중에 항목이 늘어도 예전에 쓴 묵상을 그대로 열 수 있게 한다. */
const text = z.string().default('')

const devotionSchema = z.object({
  id: z.string(),
  title: text,
  worshipDate: z.iso.date().nullable().catch(null),
  worshipType: z
    .enum(['sunday', 'wednesday', 'friday', 'young_adult', 'other'])
    .nullable()
    .catch(null),
  worshipTopic: text,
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
  status: z.enum(['draft', 'completed']).catch('draft'),
  visibility: z.enum(['private', 'shared']).catch('private'),
  createdAt: z.string(),
  updatedAt: z.string(),
}) satisfies z.ZodType<Devotion>

const storageSchema = z.object({ devotions: z.array(z.unknown()) })

/** 읽을 수 없는 데이터면 오류를 던진다. 빈 목록으로 여기면 다음 저장 때 남은 글까지 덮어쓴다. */
function readItems(): unknown[] {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved === null ? [] : storageSchema.parse(JSON.parse(saved)).devotions
}

function writeItems(devotions: unknown[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, devotions }))
}

function parseItem(item: unknown): Devotion | null {
  return devotionSchema.safeParse(item).data ?? null
}

async function findAll(): Promise<Devotion[]> {
  return readItems().flatMap((item) => parseItem(item) ?? [])
}

async function findById(id: string): Promise<Devotion | null> {
  return (await findAll()).find((devotion) => devotion.id === id) ?? null
}

/**
 * 이미 있는 묵상은 바뀐 항목만 고쳐, 다른 탭에서 쓴 항목을 덮어쓰지 않는다.
 * 처음 저장하거나 다른 탭에서 지운 묵상이면 전체를 새로 담는다.
 */
async function save(draft: DevotionDraft, changes: DevotionChanges): Promise<Devotion> {
  const items = readItems()
  const index = items.findIndex((item) => parseItem(item)?.id === draft.id)
  const existing = parseItem(items[index])
  const now = new Date().toISOString()
  const saved: Devotion = existing
    ? { ...existing, ...changes, updatedAt: now }
    : { ...draft, createdAt: now, updatedAt: now }

  writeItems(existing ? items.with(index, saved) : [...items, saved])
  return saved
}

async function remove(id: string): Promise<void> {
  writeItems(readItems().filter((item) => parseItem(item)?.id !== id))
}

export const devotionRepository = { findAll, findById, save, remove }
