'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getTriageData, saveTriageRecommendation } from '@/lib/local/storage'
import { TriageAnswers, TriageRecommendation } from '@/lib/program/types'
import Button from '@/components/ui/Button'
import Card, { CardContent } from '@/components/ui/Card'

function generateRecommendation(answers: TriageAnswers): TriageRecommendation {
  const focusAreas: string[] = []
  let tier: 'core' | 'plus' = 'core'
  let urgency: 'low' | 'medium' | 'high' = 'low'

  // Determine focus areas based on pain locations
  if (answers.painAreas.includes('Lower back')) focusAreas.push('Lumbar mobility')
  if (answers.painAreas.includes('Upper back')) focusAreas.push('Thoracic extension')
  if (answers.painAreas.includes('Neck')) focusAreas.push('Cervical alignment')
  if (answers.painAreas.includes('Shoulders')) focusAreas.push('Shoulder mobility')
  if (answers.painAreas.includes('Wrists/Hands')) focusAreas.push('Wrist strengthening')
  if (answers.painAreas.includes('Hips')) focusAreas.push('Hip flexor release')

  // Default focus if none selected
  if (focusAreas.length === 0) {
    focusAreas.push('Overall posture', 'Core stability')
  }

  // Determine urgency and tier based on severity
  if (answers.painScore >= 7 || answers.sitTolerance < 15) {
    urgency = 'high'
    tier = 'plus'
  } else if (answers.painScore >= 4 || answers.sitTolerance < 30) {
    urgency = 'medium'
    tier = 'core'
  }

  // Determine timeline based on severity
  let expectedTimeline = '4-6 weeks for significant improvement'
  if (answers.painScore <= 3) {
    expectedTimeline = '2-3 weeks for noticeable improvement'
  } else if (answers.painScore >= 7) {
    expectedTimeline = '6-8 weeks with consistent practice'
  }

  // Generate reasoning
  let reasoning = `Based on your pain score of ${answers.painScore}/10 and `
  reasoning += `${answers.painAreas.length > 0 ? answers.painAreas.join(', ').toLowerCase() : 'general desk'} discomfort, `
  reasoning += tier === 'plus'
    ? 'we recommend the Plus plan with coach video feedback for personalized guidance.'
    : 'the Core plan will address your needs effectively.'

  return {
    tier,
    reasoning,
    focusAreas,
    expectedTimeline,
    urgency,
  }
}

export default function TriageResults() {
  const router = useRouter()
  const [recommendation, setRecommendation] = useState<TriageRecommendation | null>(null)
  const [answers, setAnswers] = useState<TriageAnswers | null>(null)

  useEffect(() => {
    const triageData = getTriageData()

    if (!triageData.answers) {
      router.push('/try')
      return
    }

    setAnswers(triageData.answers)

    if (triageData.recommendation) {
      setRecommendation(triageData.recommendation)
    } else {
      const newRecommendation = generateRecommendation(triageData.answers)
      setRecommendation(newRecommendation)
      saveTriageRecommendation(newRecommendation)
    }
  }, [router])

  if (!recommendation || !answers) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  const urgencyColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardContent>
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Your Personalized Assessment
            </h2>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${urgencyColors[recommendation.urgency]}`}>
              {recommendation.urgency === 'high' ? 'Priority attention needed' :
                recommendation.urgency === 'medium' ? 'Moderate attention needed' :
                  'Preventive care'}
            </span>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Your Pain Profile</h3>
              <div className="flex items-center gap-4 mb-2">
                <span className="text-sm text-gray-600">Pain Level:</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-full bg-primary-600 rounded-full"
                    style={{ width: `${(answers.painScore / 10) * 100}%` }}
                  />
                </div>
                <span className="font-medium">{answers.painScore}/10</span>
              </div>
              <p className="text-sm text-gray-600">
                Affected areas: {answers.painAreas.length > 0 ? answers.painAreas.join(', ') : 'General discomfort'}
              </p>
            </div>

            <div className="p-4 bg-primary-50 rounded-lg">
              <h3 className="font-medium text-primary-900 mb-2">Focus Areas</h3>
              <div className="flex flex-wrap gap-2">
                {recommendation.focusAreas.map(area => (
                  <span
                    key={area}
                    className="px-3 py-1 bg-white text-primary-700 rounded-full text-sm"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Expected Timeline</h3>
              <p className="text-gray-600">{recommendation.expectedTimeline}</p>
            </div>

            <div className="p-4 border border-gray-200 rounded-lg">
              <p className="text-gray-700">{recommendation.reasoning}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Button
          size="lg"
          className="w-full"
          onClick={() => router.push('/program')}
        >
          Start Day 1 - Free
        </Button>
        <p className="text-center text-sm text-gray-500">
          Your 3-day mini-plan is ready. No signup required.
        </p>
      </div>
    </div>
  )
}
