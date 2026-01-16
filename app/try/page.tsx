'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getTriageData } from '@/lib/local/storage'
import Header from '@/components/layout/Header'
import TriageForm from '@/components/triage/TriageForm'
import SoftPrompt from '@/components/auth/SoftPrompt'

export default function TryPage() {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Check if user already completed triage
    const triage = getTriageData()
    if (triage.answers) {
      // Already completed triage, redirect to results or program
      router.push('/program')
    } else {
      setChecking(false)
    }
  }, [router])

  if (checking) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Let&apos;s Understand Your Pain
          </h1>
          <p className="text-gray-600">
            This 3-5 minute assessment will help us create your personalized plan.
          </p>
        </div>
        <TriageForm />
      </main>
      <SoftPrompt />
    </div>
  )
}
