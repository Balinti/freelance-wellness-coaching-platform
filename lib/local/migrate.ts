'use client'

import { getDataForMigration, clearLocalData } from './storage'

export interface MigrationPayload {
  anonymousId: string
  triage: {
    answers: Record<string, unknown> | null
    recommendation: Record<string, unknown> | null
    createdAt: string | null
  }
  routineCompletions: Record<number, string>
  progressCheckins: Array<{
    weekNumber: number
    painScore: number
    sitMinutes: number
    standMinutes: number
    notes?: string
    createdAt: string
  }>
}

export interface MigrationResult {
  success: boolean
  migrated: {
    triageAssessment: boolean
    routineCompletions: number
    progressCheckins: number
  }
  errors?: string[]
}

export async function migrateLocalDataToSupabase(): Promise<MigrationResult> {
  const localData = getDataForMigration()

  if (!localData.triage.answers && Object.keys(localData.routineCompletions).length === 0) {
    return {
      success: true,
      migrated: {
        triageAssessment: false,
        routineCompletions: 0,
        progressCheckins: 0,
      },
    }
  }

  try {
    const response = await fetch('/api/supabase/migrate-local', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(localData as MigrationPayload),
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        success: false,
        migrated: {
          triageAssessment: false,
          routineCompletions: 0,
          progressCheckins: 0,
        },
        errors: [error.message || 'Migration failed'],
      }
    }

    const result = await response.json() as MigrationResult

    // Only clear local data if migration was successful
    if (result.success) {
      clearLocalData()
    }

    return result
  } catch (error) {
    return {
      success: false,
      migrated: {
        triageAssessment: false,
        routineCompletions: 0,
        progressCheckins: 0,
      },
      errors: [error instanceof Error ? error.message : 'Unknown error'],
    }
  }
}
