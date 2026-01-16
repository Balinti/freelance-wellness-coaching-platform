'use client'

import { Suspense } from 'react'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getTriageData, getCompletedDays } from '@/lib/local/storage'
import { getProgramDay, isDayFree, PROGRAM_DAYS, DESK_PAIN_RESET_PROGRAM } from '@/lib/program/seed'
import { useAuth } from '@/components/auth/AuthProvider'
import Header from '@/components/layout/Header'
import DayRoutine from '@/components/program/DayRoutine'
import DaySelector from '@/components/program/DaySelector'
import UpgradePrompt from '@/components/program/UpgradePrompt'
import SoftPrompt from '@/components/auth/SoftPrompt'
import Card, { CardContent, CardHeader } from '@/components/ui/Card'
import Button from '@/components/ui/Button'

function ProgramContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated } = useAuth()

  const [currentDay, setCurrentDay] = useState(1)
  const [hasFullAccess, setHasFullAccess] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [loading, setLoading] = useState(true)

  // Get pricing from env
  const corePriceId = process.env.NEXT_PUBLIC_STRIPE_CORE_PRICE_ID
  const plusPriceId = process.env.NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID

  useEffect(() => {
    // Check for triage completion
    const triage = getTriageData()
    if (!triage.answers) {
      router.push('/try')
      return
    }

    // Check for success from Stripe
    if (searchParams.get('success') === 'true') {
      setHasFullAccess(true)
    }

    // Determine current day based on completions
    const completed = getCompletedDays()
    if (completed.length > 0) {
      const nextDay = Math.max(...completed) + 1
      if (nextDay <= PROGRAM_DAYS.length) {
        setCurrentDay(nextDay)
      } else {
        setCurrentDay(Math.max(...completed))
      }
    }

    setLoading(false)
  }, [router, searchParams])

  const handleDaySelect = (day: number) => {
    if (hasFullAccess || isDayFree(day)) {
      setCurrentDay(day)
      setShowUpgrade(false)
    } else {
      setShowUpgrade(true)
    }
  }

  const handleDayComplete = () => {
    const nextDay = currentDay + 1
    if (nextDay <= PROGRAM_DAYS.length) {
      if (hasFullAccess || isDayFree(nextDay)) {
        setCurrentDay(nextDay)
      } else {
        setShowUpgrade(true)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  const day = getProgramDay(currentDay)
  const completedCount = getCompletedDays().length
  const isLastFreeDay = currentDay === 3 && !hasFullAccess

  return (
    <div className="max-w-4xl mx-auto">
      {/* Program Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          {DESK_PAIN_RESET_PROGRAM.title}
        </h1>
        <p className="text-gray-600">
          {completedCount} of {hasFullAccess ? PROGRAM_DAYS.length : 3} days completed
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sidebar - Day Selector */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Program Calendar</h2>
            </CardHeader>
            <CardContent>
              <DaySelector
                currentDay={currentDay}
                totalDays={PROGRAM_DAYS.length}
                hasFullAccess={hasFullAccess}
                onSelectDay={handleDaySelect}
              />
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4">
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary-600">{completedCount}</p>
                  <p className="text-sm text-gray-500">Days Done</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {completedCount * 10}
                  </p>
                  <p className="text-sm text-gray-500">Minutes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Link */}
          <Button
            variant="outline"
            className="w-full mt-4"
            onClick={() => router.push('/progress')}
          >
            View Progress
          </Button>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          {showUpgrade ? (
            <UpgradePrompt
              corePriceId={corePriceId}
              plusPriceId={plusPriceId}
            />
          ) : day ? (
            <>
              <DayRoutine
                day={day}
                onComplete={handleDayComplete}
              />

              {/* Show upgrade prompt after last free day */}
              {isLastFreeDay && (
                <Card className="mt-6 border-primary-200 bg-primary-50/50">
                  <CardContent className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      You&apos;ve completed the free trial!
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Ready to continue? Unlock the full 6-week program.
                    </p>
                    <Button onClick={() => setShowUpgrade(true)}>
                      See Upgrade Options
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-gray-600">Day not found</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProgramPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        }>
          <ProgramContent />
        </Suspense>
      </main>
      <SoftPrompt />
    </div>
  )
}
