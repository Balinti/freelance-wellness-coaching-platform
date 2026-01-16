'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  getTriageData,
  getCompletedDays,
  getProgressCheckins,
  saveProgressCheckin,
} from '@/lib/local/storage'
import { useAuth } from '@/components/auth/AuthProvider'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader } from '@/components/ui/Card'
import Slider from '@/components/ui/Slider'
import Progress from '@/components/ui/Progress'
import SoftPrompt from '@/components/auth/SoftPrompt'

export default function ProgressPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()

  const [loading, setLoading] = useState(true)
  const [completedDays, setCompletedDays] = useState<number[]>([])
  const [checkins, setCheckins] = useState<ReturnType<typeof getProgressCheckins>>([])
  const [triageData, setTriageData] = useState<ReturnType<typeof getTriageData> | null>(null)

  // Check-in form state
  const [showCheckinForm, setShowCheckinForm] = useState(false)
  const [painScore, setPainScore] = useState(5)
  const [sitMinutes, setSitMinutes] = useState(30)
  const [standMinutes, setStandMinutes] = useState(15)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    const triage = getTriageData()
    if (!triage.answers) {
      router.push('/try')
      return
    }

    setTriageData(triage)
    setCompletedDays(getCompletedDays())
    setCheckins(getProgressCheckins())
    setLoading(false)
  }, [router])

  const handleSaveCheckin = () => {
    const weekNumber = Math.ceil(completedDays.length / 7) || 1
    saveProgressCheckin({
      weekNumber,
      painScore,
      sitMinutes,
      standMinutes,
      notes: notes || undefined,
    })
    setCheckins(getProgressCheckins())
    setShowCheckinForm(false)
    setNotes('')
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

  const initialPainScore = triageData?.answers?.painScore || 5
  const latestCheckin = checkins[checkins.length - 1]
  const currentPainScore = latestCheckin?.painScore || initialPainScore
  const painImprovement = initialPainScore - currentPainScore

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Progress</h1>

          {/* Overview Stats */}
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="text-center">
                <p className="text-3xl font-bold text-primary-600">{completedDays.length}</p>
                <p className="text-sm text-gray-500">Days Completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center">
                <p className="text-3xl font-bold text-primary-600">{completedDays.length * 10}</p>
                <p className="text-sm text-gray-500">Minutes Invested</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center">
                <p className={`text-3xl font-bold ${painImprovement > 0 ? 'text-green-600' : painImprovement < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                  {painImprovement > 0 ? '-' : ''}{Math.abs(painImprovement)}
                </p>
                <p className="text-sm text-gray-500">Pain Score Change</p>
              </CardContent>
            </Card>
          </div>

          {/* Pain Score Trend */}
          <Card className="mb-6">
            <CardHeader>
              <h2 className="font-semibold">Pain Score Trend</h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Initial Score */}
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500 w-20">Initial</span>
                  <div className="flex-1">
                    <Progress value={initialPainScore} max={10} size="md" />
                  </div>
                  <span className="font-medium w-8 text-right">{initialPainScore}</span>
                </div>

                {/* Check-in Scores */}
                {checkins.map((checkin, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <span className="text-sm text-gray-500 w-20">Week {checkin.weekNumber}</span>
                    <div className="flex-1">
                      <Progress value={checkin.painScore} max={10} size="md" />
                    </div>
                    <span className="font-medium w-8 text-right">{checkin.painScore}</span>
                  </div>
                ))}

                {checkins.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No check-ins yet. Log your first weekly check-in below.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Check-in */}
          <Card className="mb-6">
            <CardHeader className="flex items-center justify-between">
              <h2 className="font-semibold">Weekly Check-in</h2>
              {!showCheckinForm && (
                <Button size="sm" onClick={() => setShowCheckinForm(true)}>
                  Log Check-in
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {showCheckinForm ? (
                <div className="space-y-6">
                  <Slider
                    label="Current Pain Level"
                    min={1}
                    max={10}
                    value={painScore}
                    onChange={(e) => setPainScore(Number(e.target.value))}
                    valueLabels={{ min: '1 (None)', max: '10 (Severe)' }}
                  />

                  <Slider
                    label="Comfortable Sitting (minutes)"
                    min={5}
                    max={120}
                    value={sitMinutes}
                    onChange={(e) => setSitMinutes(Number(e.target.value))}
                    valueLabels={{ min: '5 min', max: '120 min' }}
                  />

                  <Slider
                    label="Comfortable Standing (minutes)"
                    min={5}
                    max={60}
                    value={standMinutes}
                    onChange={(e) => setStandMinutes(Number(e.target.value))}
                    valueLabels={{ min: '5 min', max: '60 min' }}
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes (optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      rows={3}
                      placeholder="How are you feeling? Any changes?"
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button onClick={handleSaveCheckin}>
                      Save Check-in
                    </Button>
                    <Button variant="outline" onClick={() => setShowCheckinForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-600 mb-2">
                    Track your weekly progress to see improvement over time.
                  </p>
                  {latestCheckin && (
                    <p className="text-sm text-gray-500">
                      Last check-in: Week {latestCheckin.weekNumber}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Check-in History */}
          {checkins.length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Check-in History</h2>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {[...checkins].reverse().map((checkin, index) => (
                    <div key={index} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Week {checkin.weekNumber}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(checkin.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">Pain: {checkin.painScore}/10</p>
                        <p className="text-sm text-gray-500">
                          Sit: {checkin.sitMinutes}min | Stand: {checkin.standMinutes}min
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Save Progress Prompt for Anonymous Users */}
          {!isAuthenticated && (
            <Card className="mt-6 border-primary-200 bg-primary-50/50">
              <CardContent className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Save Your Progress
                </h3>
                <p className="text-gray-600 mb-4">
                  Create a free account to sync your data across devices and never lose your progress.
                </p>
                <Button onClick={() => router.push('/account?mode=signup')}>
                  Create Free Account
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <SoftPrompt />
    </div>
  )
}
