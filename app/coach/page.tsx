'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { VideoSubmission, FeedbackRubric } from '@/lib/program/types'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader, CardFooter } from '@/components/ui/Card'
import Slider from '@/components/ui/Slider'

// Mock data for demo
const MOCK_SUBMISSIONS: (VideoSubmission & { userName?: string })[] = [
  {
    id: '1',
    userId: 'user1',
    enrollmentId: 'enr1',
    movementType: 'Hip Flexor Stretch',
    notes: 'I\'m not sure if I\'m doing this correctly. My left side feels tighter than my right.',
    status: 'submitted',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    userName: 'Sarah M.',
  },
  {
    id: '2',
    userId: 'user2',
    enrollmentId: 'enr2',
    movementType: 'Cat-Cow Stretch',
    notes: 'Week 2 check-in. Feeling better but want to make sure my form is right.',
    status: 'in_review',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    userName: 'Mike T.',
  },
]

export default function CoachPage() {
  const router = useRouter()
  const { isAuthenticated, loading, user } = useAuth()
  const [submissions, setSubmissions] = useState<typeof MOCK_SUBMISSIONS>([])
  const [selectedSubmission, setSelectedSubmission] = useState<typeof MOCK_SUBMISSIONS[0] | null>(null)
  const [isCoach, setIsCoach] = useState(false)
  const [feedbackText, setFeedbackText] = useState('')
  const [rubric, setRubric] = useState<FeedbackRubric>({
    alignment: 3,
    control: 3,
    breathing: 3,
    overallScore: 3,
    strengths: [],
    improvements: [],
  })

  useEffect(() => {
    // In a real app, check user role from Supabase
    // For demo, always show coach portal
    if (!loading && isAuthenticated) {
      setIsCoach(true)
      setSubmissions(MOCK_SUBMISSIONS)
    }
  }, [loading, isAuthenticated])

  const handleSubmitFeedback = async () => {
    if (!selectedSubmission) return

    // TODO: Save to Supabase
    console.log('Submitting feedback:', {
      submissionId: selectedSubmission.id,
      rubric,
      feedbackText,
    })

    // Update local state
    setSubmissions(submissions.map(s =>
      s.id === selectedSubmission.id
        ? { ...s, status: 'feedback_ready' as const }
        : s
    ))

    setSelectedSubmission(null)
    setFeedbackText('')
    setRubric({
      alignment: 3,
      control: 3,
      breathing: 3,
      overallScore: 3,
      strengths: [],
      improvements: [],
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    router.push('/account?mode=signin&redirect=/coach')
    return null
  }

  if (!isCoach) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg mx-auto text-center">
            <Card>
              <CardContent className="py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
                <p className="text-gray-600">
                  This page is only accessible to coaches.
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  const pendingSubmissions = submissions.filter(s => s.status === 'submitted')
  const inReviewSubmissions = submissions.filter(s => s.status === 'in_review')

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Coach Portal</h1>

          {/* Stats */}
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="text-center">
                <p className="text-3xl font-bold text-orange-600">{pendingSubmissions.length}</p>
                <p className="text-sm text-gray-500">Pending Review</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center">
                <p className="text-3xl font-bold text-blue-600">{inReviewSubmissions.length}</p>
                <p className="text-sm text-gray-500">In Progress</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center">
                <p className="text-3xl font-bold text-green-600">
                  {submissions.filter(s => s.status === 'feedback_ready').length}
                </p>
                <p className="text-sm text-gray-500">Completed Today</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Submission Queue */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Submission Queue</h2>
              </CardHeader>
              <CardContent className="p-0">
                {submissions.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No submissions in queue
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {submissions.map(submission => (
                      <button
                        key={submission.id}
                        onClick={() => setSelectedSubmission(submission)}
                        className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                          selectedSubmission?.id === submission.id ? 'bg-primary-50' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{submission.userName}</p>
                            <p className="text-sm text-gray-600">{submission.movementType}</p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            submission.status === 'submitted' ? 'bg-orange-100 text-orange-700' :
                            submission.status === 'in_review' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {submission.status === 'submitted' ? 'Pending' :
                             submission.status === 'in_review' ? 'In Review' : 'Done'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                          {submission.notes || 'No notes provided'}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Feedback Form */}
            <Card>
              <CardHeader>
                <h2 className="font-semibold">
                  {selectedSubmission ? 'Provide Feedback' : 'Select a Submission'}
                </h2>
              </CardHeader>
              <CardContent>
                {selectedSubmission ? (
                  <div className="space-y-6">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="font-medium">{selectedSubmission.userName}</p>
                      <p className="text-sm text-gray-600">{selectedSubmission.movementType}</p>
                      {selectedSubmission.notes && (
                        <p className="text-sm text-gray-500 mt-2">&quot;{selectedSubmission.notes}&quot;</p>
                      )}
                    </div>

                    {/* Video placeholder */}
                    <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                      <p className="text-gray-500">Video player placeholder</p>
                    </div>

                    {/* Rubric */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Assessment Rubric</h3>
                      <Slider
                        label="Alignment"
                        min={1}
                        max={5}
                        value={rubric.alignment}
                        onChange={(e) => setRubric({ ...rubric, alignment: Number(e.target.value) })}
                        valueLabels={{ min: 'Poor', max: 'Excellent' }}
                      />
                      <Slider
                        label="Control"
                        min={1}
                        max={5}
                        value={rubric.control}
                        onChange={(e) => setRubric({ ...rubric, control: Number(e.target.value) })}
                        valueLabels={{ min: 'Poor', max: 'Excellent' }}
                      />
                      <Slider
                        label="Breathing"
                        min={1}
                        max={5}
                        value={rubric.breathing}
                        onChange={(e) => setRubric({ ...rubric, breathing: Number(e.target.value) })}
                        valueLabels={{ min: 'Poor', max: 'Excellent' }}
                      />
                      <Slider
                        label="Overall Score"
                        min={1}
                        max={5}
                        value={rubric.overallScore}
                        onChange={(e) => setRubric({ ...rubric, overallScore: Number(e.target.value) })}
                        valueLabels={{ min: 'Needs Work', max: 'Great Job' }}
                      />
                    </div>

                    {/* Feedback Text */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Written Feedback
                      </label>
                      <textarea
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        rows={4}
                        placeholder="Provide specific feedback on form, technique, and areas for improvement..."
                      />
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <p>Select a submission from the queue to review</p>
                  </div>
                )}
              </CardContent>
              {selectedSubmission && (
                <CardFooter className="flex justify-between">
                  <Button variant="outline" onClick={() => setSelectedSubmission(null)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmitFeedback} disabled={!feedbackText.trim()}>
                    Submit Feedback
                  </Button>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
