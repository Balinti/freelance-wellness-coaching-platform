'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TriageAnswers } from '@/lib/program/types'
import { saveTriageAnswers } from '@/lib/local/storage'
import Button from '@/components/ui/Button'
import Slider from '@/components/ui/Slider'
import Card, { CardContent, CardHeader, CardFooter } from '@/components/ui/Card'

const PAIN_AREAS = [
  'Lower back',
  'Upper back',
  'Neck',
  'Shoulders',
  'Wrists/Hands',
  'Hips',
  'Knees',
]

const WORK_SETUPS = [
  { value: 'desk', label: 'Traditional desk setup' },
  { value: 'laptop', label: 'Laptop on table/couch' },
  { value: 'standing', label: 'Standing desk' },
  { value: 'mixed', label: 'Mix of multiple setups' },
]

export default function TriageForm() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [answers, setAnswers] = useState<TriageAnswers>({
    painScore: 5,
    sitTolerance: 30,
    standTolerance: 15,
    workSetup: 'desk',
    painAreas: [],
    redFlags: false,
  })

  const totalSteps = 5

  const updateAnswer = <K extends keyof TriageAnswers>(key: K, value: TriageAnswers[K]) => {
    setAnswers(prev => ({ ...prev, [key]: value }))
  }

  const togglePainArea = (area: string) => {
    setAnswers(prev => ({
      ...prev,
      painAreas: prev.painAreas.includes(area)
        ? prev.painAreas.filter(a => a !== area)
        : [...prev.painAreas, area],
    }))
  }

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1)
    } else {
      handleSubmit()
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      saveTriageAnswers(answers)
      router.push('/results')
    } catch (error) {
      console.error('Error saving triage:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Desk Pain Triage</h2>
          <span className="text-sm text-gray-500">Step {step} of {totalSteps}</span>
        </div>
        <div className="mt-2 h-1.5 bg-gray-200 rounded-full">
          <div
            className="h-full bg-primary-600 rounded-full transition-all duration-300"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className="min-h-[280px]">
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">How would you rate your desk-related pain?</h3>
            <Slider
              label="Pain Level"
              min={1}
              max={10}
              value={answers.painScore}
              onChange={(e) => updateAnswer('painScore', Number(e.target.value))}
              valueLabels={{ min: '1 (Mild)', max: '10 (Severe)' }}
            />
            <p className="text-sm text-gray-500">
              {answers.painScore <= 3 && 'Mild discomfort - great starting point!'}
              {answers.painScore > 3 && answers.painScore <= 6 && 'Moderate pain - we can help!'}
              {answers.painScore > 6 && 'Significant pain - let\'s address this together.'}
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">Where do you experience pain?</h3>
            <p className="text-sm text-gray-500">Select all that apply</p>
            <div className="grid grid-cols-2 gap-2">
              {PAIN_AREAS.map(area => (
                <button
                  key={area}
                  type="button"
                  onClick={() => togglePainArea(area)}
                  className={`p-3 text-sm rounded-lg border transition-colors ${
                    answers.painAreas.includes(area)
                      ? 'bg-primary-50 border-primary-500 text-primary-700'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">How long can you sit comfortably?</h3>
            <Slider
              label="Sit Tolerance (minutes)"
              min={5}
              max={120}
              value={answers.sitTolerance}
              onChange={(e) => updateAnswer('sitTolerance', Number(e.target.value))}
              valueLabels={{ min: '5 min', max: '120 min' }}
            />
            <h3 className="text-lg font-medium mt-8">How long can you stand comfortably?</h3>
            <Slider
              label="Stand Tolerance (minutes)"
              min={5}
              max={60}
              value={answers.standTolerance}
              onChange={(e) => updateAnswer('standTolerance', Number(e.target.value))}
              valueLabels={{ min: '5 min', max: '60 min' }}
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">What&apos;s your primary work setup?</h3>
            <div className="space-y-2">
              {WORK_SETUPS.map(setup => (
                <button
                  key={setup.value}
                  type="button"
                  onClick={() => updateAnswer('workSetup', setup.value as TriageAnswers['workSetup'])}
                  className={`w-full p-4 text-left rounded-lg border transition-colors ${
                    answers.workSetup === setup.value
                      ? 'bg-primary-50 border-primary-500'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {setup.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium">Safety Check</h3>
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800 mb-4">
                Do you experience any of these symptoms?
              </p>
              <ul className="text-sm text-yellow-700 space-y-1 mb-4">
                <li>- Numbness or tingling in arms/legs</li>
                <li>- Loss of bladder/bowel control</li>
                <li>- Pain that wakes you at night</li>
                <li>- Unexplained weight loss</li>
                <li>- Recent trauma or injury</li>
              </ul>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => updateAnswer('redFlags', false)}
                  className={`flex-1 p-3 rounded-lg border transition-colors ${
                    !answers.redFlags
                      ? 'bg-primary-50 border-primary-500 text-primary-700'
                      : 'bg-white border-gray-200 text-gray-700'
                  }`}
                >
                  No, none of these
                </button>
                <button
                  type="button"
                  onClick={() => updateAnswer('redFlags', true)}
                  className={`flex-1 p-3 rounded-lg border transition-colors ${
                    answers.redFlags
                      ? 'bg-yellow-100 border-yellow-500 text-yellow-700'
                      : 'bg-white border-gray-200 text-gray-700'
                  }`}
                >
                  Yes, I have some
                </button>
              </div>
            </div>
            {answers.redFlags && (
              <p className="text-sm text-yellow-700">
                We recommend consulting a healthcare provider before starting this program.
                You can still continue, but please be cautious.
              </p>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={step === 1}
        >
          Back
        </Button>
        <Button
          onClick={handleNext}
          isLoading={loading}
        >
          {step === totalSteps ? 'See Results' : 'Next'}
        </Button>
      </CardFooter>
    </Card>
  )
}
