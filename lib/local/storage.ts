'use client'

import { v4 as uuidv4 } from 'uuid'
import { TriageAnswers, TriageRecommendation, RoutineCompletion, ProgressCheckin } from '@/lib/program/types'

const STORAGE_VERSION = 1
const STORAGE_KEY = 'wellness-coaching-data'

export interface LocalStorageData {
  version: number
  anonymousId: string
  triage: {
    answers: TriageAnswers | null
    recommendation: TriageRecommendation | null
    createdAt: string | null
  }
  routineCompletions: Record<number, string> // dayNumber -> timestamp
  progressCheckins: ProgressCheckin[]
  engagement: {
    triageCompleted: boolean
    firstRoutineCompleted: boolean
    softPromptDismissed: boolean
    softPromptShownAt: string | null
  }
  draftVideoMetadata: {
    movementType: string | null
    notes: string | null
  } | null
}

const defaultData: LocalStorageData = {
  version: STORAGE_VERSION,
  anonymousId: '',
  triage: {
    answers: null,
    recommendation: null,
    createdAt: null,
  },
  routineCompletions: {},
  progressCheckins: [],
  engagement: {
    triageCompleted: false,
    firstRoutineCompleted: false,
    softPromptDismissed: false,
    softPromptShownAt: null,
  },
  draftVideoMetadata: null,
}

function isBrowser(): boolean {
  return typeof window !== 'undefined'
}

export function getLocalData(): LocalStorageData {
  if (!isBrowser()) {
    return { ...defaultData, anonymousId: uuidv4() }
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      const newData = { ...defaultData, anonymousId: uuidv4() }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
      return newData
    }

    const parsed = JSON.parse(stored) as LocalStorageData

    // Version migration if needed
    if (parsed.version !== STORAGE_VERSION) {
      const migrated = migrateData(parsed)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
      return migrated
    }

    return parsed
  } catch (error) {
    console.error('Error reading localStorage:', error)
    const newData = { ...defaultData, anonymousId: uuidv4() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
    return newData
  }
}

function migrateData(oldData: Partial<LocalStorageData>): LocalStorageData {
  // Handle migrations between versions
  return {
    ...defaultData,
    ...oldData,
    version: STORAGE_VERSION,
    anonymousId: oldData.anonymousId || uuidv4(),
  }
}

export function saveLocalData(data: Partial<LocalStorageData>): void {
  if (!isBrowser()) return

  try {
    const current = getLocalData()
    const updated = { ...current, ...data }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

export function clearLocalData(): void {
  if (!isBrowser()) return
  localStorage.removeItem(STORAGE_KEY)
}

// Convenience methods
export function getAnonymousId(): string {
  return getLocalData().anonymousId
}

export function saveTriageAnswers(answers: TriageAnswers): void {
  const current = getLocalData()
  saveLocalData({
    triage: {
      ...current.triage,
      answers,
      createdAt: new Date().toISOString(),
    },
    engagement: {
      ...current.engagement,
      triageCompleted: true,
    },
  })
}

export function saveTriageRecommendation(recommendation: TriageRecommendation): void {
  const current = getLocalData()
  saveLocalData({
    triage: {
      ...current.triage,
      recommendation,
    },
  })
}

export function getTriageData(): LocalStorageData['triage'] {
  return getLocalData().triage
}

export function markDayComplete(dayNumber: number): void {
  const current = getLocalData()
  const isFirst = Object.keys(current.routineCompletions).length === 0

  saveLocalData({
    routineCompletions: {
      ...current.routineCompletions,
      [dayNumber]: new Date().toISOString(),
    },
    engagement: {
      ...current.engagement,
      firstRoutineCompleted: isFirst || current.engagement.firstRoutineCompleted,
    },
  })
}

export function isDayCompleted(dayNumber: number): boolean {
  return Boolean(getLocalData().routineCompletions[dayNumber])
}

export function getCompletedDays(): number[] {
  const completions = getLocalData().routineCompletions
  return Object.keys(completions).map(Number).sort((a, b) => a - b)
}

export function getCompletionCount(): number {
  return Object.keys(getLocalData().routineCompletions).length
}

export function saveProgressCheckin(checkin: Omit<ProgressCheckin, 'createdAt'>): void {
  const current = getLocalData()
  const newCheckin: ProgressCheckin = {
    ...checkin,
    createdAt: new Date().toISOString(),
  }

  // Replace existing checkin for same week or add new
  const filtered = current.progressCheckins.filter(c => c.weekNumber !== checkin.weekNumber)

  saveLocalData({
    progressCheckins: [...filtered, newCheckin],
  })
}

export function getProgressCheckins(): ProgressCheckin[] {
  return getLocalData().progressCheckins.sort((a, b) => a.weekNumber - b.weekNumber)
}

export function shouldShowSoftPrompt(): boolean {
  const data = getLocalData()
  return (
    data.engagement.triageCompleted &&
    data.engagement.firstRoutineCompleted &&
    !data.engagement.softPromptDismissed
  )
}

export function dismissSoftPrompt(): void {
  const current = getLocalData()
  saveLocalData({
    engagement: {
      ...current.engagement,
      softPromptDismissed: true,
      softPromptShownAt: new Date().toISOString(),
    },
  })
}

export function saveDraftVideoMetadata(metadata: LocalStorageData['draftVideoMetadata']): void {
  saveLocalData({ draftVideoMetadata: metadata })
}

export function getDraftVideoMetadata(): LocalStorageData['draftVideoMetadata'] {
  return getLocalData().draftVideoMetadata
}

export function getDataForMigration(): {
  anonymousId: string
  triage: LocalStorageData['triage']
  routineCompletions: Record<number, string>
  progressCheckins: ProgressCheckin[]
} {
  const data = getLocalData()
  return {
    anonymousId: data.anonymousId,
    triage: data.triage,
    routineCompletions: data.routineCompletions,
    progressCheckins: data.progressCheckins,
  }
}
