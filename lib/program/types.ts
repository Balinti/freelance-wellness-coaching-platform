export interface Program {
  id: string
  slug: string
  title: string
  description: string
  weeks: number
  createdAt?: string
}

export interface ProgramDay {
  id: string
  programId: string
  dayNumber: number
  title: string
  content: DayContent
}

export interface DayContent {
  warmup: Exercise[]
  mainRoutine: Exercise[]
  cooldown: Exercise[]
  tips: string[]
  duration: number // in minutes
}

export interface Exercise {
  id: string
  name: string
  description: string
  duration: number // in seconds
  reps?: number
  sets?: number
  videoUrl?: string
  imageUrl?: string
}

export interface TriageAnswers {
  painScore: number // 1-10
  sitTolerance: number // minutes
  standTolerance: number // minutes
  workSetup: 'desk' | 'laptop' | 'standing' | 'mixed'
  painAreas: string[]
  redFlags: boolean
  additionalNotes?: string
}

export interface TriageRecommendation {
  tier: 'core' | 'plus'
  reasoning: string
  focusAreas: string[]
  expectedTimeline: string
  urgency: 'low' | 'medium' | 'high'
}

export interface RoutineCompletion {
  dayNumber: number
  completedAt: string
}

export interface ProgressCheckin {
  weekNumber: number
  painScore: number
  sitMinutes: number
  standMinutes: number
  notes?: string
  createdAt: string
}

export interface Enrollment {
  id: string
  userId: string
  programId: string
  tier: 'free' | 'core' | 'plus'
  startsOn: string
  checkinCredits: number
  createdAt: string
}

export interface VideoSubmission {
  id: string
  userId: string
  enrollmentId: string
  movementType: string
  notes?: string
  status: 'submitted' | 'in_review' | 'feedback_ready'
  createdAt: string
}

export interface CoachFeedback {
  id: string
  submissionId: string
  coachId: string
  rubric: FeedbackRubric
  feedbackText: string
  createdAt: string
}

export interface FeedbackRubric {
  alignment: number // 1-5
  control: number // 1-5
  breathing: number // 1-5
  overallScore: number // 1-5
  strengths: string[]
  improvements: string[]
}

export interface CohortPost {
  id: string
  cohortId: string
  userId: string
  type: 'completion' | 'prompt_response' | 'general' | 'announcement'
  content: string
  createdAt: string
  userDisplayName?: string
}
