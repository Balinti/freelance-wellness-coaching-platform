import { NextRequest, NextResponse } from 'next/server'
import { getAdminSupabaseClient } from '@/lib/supabase/admin'

interface MigrationPayload {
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

export async function POST(request: NextRequest) {
  try {
    // Get user from auth header
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const supabase = getAdminSupabaseClient()

    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 503 }
      )
    }

    // Verify the user
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      )
    }

    const payload: MigrationPayload = await request.json()
    const result = {
      success: true,
      migrated: {
        triageAssessment: false,
        routineCompletions: 0,
        progressCheckins: 0,
      },
      errors: [] as string[],
    }

    // Migrate triage assessment
    if (payload.triage.answers) {
      try {
        await supabase.from('triage_assessments').upsert(
          {
            user_id: user.id,
            anonymous_id: payload.anonymousId,
            answers_json: payload.triage.answers,
            recommendation_json: payload.triage.recommendation,
            created_at: payload.triage.createdAt || new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        result.migrated.triageAssessment = true
      } catch (error) {
        result.errors.push(`Triage migration failed: ${error}`)
      }
    }

    // Migrate routine completions
    if (Object.keys(payload.routineCompletions).length > 0) {
      try {
        // Get program and program days
        const { data: program } = await supabase
          .from('programs')
          .select('id')
          .eq('slug', 'desk-pain-reset')
          .single()

        if (program) {
          const { data: programDays } = await supabase
            .from('program_days')
            .select('id, day_number')
            .eq('program_id', program.id)

          if (programDays && programDays.length > 0) {
            const dayMap = new Map(programDays.map(d => [d.day_number, d.id]))

            for (const [dayNumber, completedAt] of Object.entries(payload.routineCompletions)) {
              const programDayId = dayMap.get(Number(dayNumber))
              if (programDayId) {
                await supabase.from('routine_completions').upsert(
                  {
                    user_id: user.id,
                    program_day_id: programDayId,
                    completed_at: completedAt,
                  },
                  { onConflict: 'user_id,program_day_id' }
                )
                result.migrated.routineCompletions++
              }
            }
          }
        }
      } catch (error) {
        result.errors.push(`Routine completions migration failed: ${error}`)
      }
    }

    // Migrate progress check-ins
    if (payload.progressCheckins.length > 0) {
      try {
        for (const checkin of payload.progressCheckins) {
          await supabase.from('progress_checkins').upsert(
            {
              user_id: user.id,
              week_number: checkin.weekNumber,
              pain_score: checkin.painScore,
              sit_minutes: checkin.sitMinutes,
              stand_minutes: checkin.standMinutes,
              notes: checkin.notes,
              created_at: checkin.createdAt,
            },
            { onConflict: 'user_id,week_number' }
          )
          result.migrated.progressCheckins++
        }
      } catch (error) {
        result.errors.push(`Progress check-ins migration failed: ${error}`)
      }
    }

    // Create free enrollment if none exists
    try {
      const { data: program } = await supabase
        .from('programs')
        .select('id')
        .eq('slug', 'desk-pain-reset')
        .single()

      if (program) {
        await supabase.from('enrollments').upsert(
          {
            user_id: user.id,
            program_id: program.id,
            tier: 'free',
            starts_on: new Date().toISOString().split('T')[0],
            checkin_credits: 0,
          },
          { onConflict: 'user_id,program_id', ignoreDuplicates: true }
        )
      }
    } catch (error) {
      // Ignore enrollment creation errors
    }

    if (result.errors.length > 0) {
      result.success = false
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Migration error:', error)
    return NextResponse.json(
      {
        success: false,
        migrated: {
          triageAssessment: false,
          routineCompletions: 0,
          progressCheckins: 0,
        },
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      },
      { status: 500 }
    )
  }
}
