'use client'

import { useState } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import Button from '@/components/ui/Button'
import Card, { CardContent } from '@/components/ui/Card'

interface UpgradePromptProps {
  corePriceId?: string
  plusPriceId?: string
}

export default function UpgradePrompt({ corePriceId, plusPriceId }: UpgradePromptProps) {
  const { isAuthenticated, getAccessToken } = useAuth()
  const [loading, setLoading] = useState<'core' | 'plus' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const hasPricing = corePriceId || plusPriceId

  const handleUpgrade = async (tier: 'core' | 'plus', priceId: string) => {
    if (!isAuthenticated) {
      window.location.href = '/account?mode=signup&redirect=/program'
      return
    }

    setLoading(tier)
    setError(null)

    try {
      const token = getAccessToken()
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ priceId, tier }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout')
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  if (!hasPricing) {
    return (
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="text-center">
          <svg className="w-12 h-12 text-yellow-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            Payments Not Configured
          </h3>
          <p className="text-yellow-700 text-sm">
            Upgrade options are not available. Enjoy the free 3-day program!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Unlock the Full 6-Week Program
        </h3>
        <p className="text-gray-600">
          {isAuthenticated
            ? 'Choose a plan to continue your journey'
            : 'Create an account to upgrade'}
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-center">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {corePriceId && (
          <Card className="relative overflow-hidden">
            <CardContent className="text-center">
              <h4 className="text-lg font-semibold text-gray-900 mb-1">Core</h4>
              <p className="text-3xl font-bold text-gray-900 mb-4">
                $99
                <span className="text-sm font-normal text-gray-500"> one-time</span>
              </p>
              <ul className="text-sm text-gray-600 space-y-2 mb-6 text-left">
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Full 42-day program
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Progress tracking
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  2 video check-ins
                </li>
              </ul>
              <Button
                className="w-full"
                onClick={() => handleUpgrade('core', corePriceId)}
                isLoading={loading === 'core'}
                disabled={!!loading}
              >
                {isAuthenticated ? 'Get Core' : 'Sign Up for Core'}
              </Button>
            </CardContent>
          </Card>
        )}

        {plusPriceId && (
          <Card className="relative overflow-hidden border-primary-200 bg-primary-50/30">
            <div className="absolute top-0 right-0 bg-primary-600 text-white text-xs px-3 py-1 rounded-bl-lg">
              Popular
            </div>
            <CardContent className="text-center">
              <h4 className="text-lg font-semibold text-gray-900 mb-1">Plus</h4>
              <p className="text-3xl font-bold text-gray-900 mb-4">
                $199
                <span className="text-sm font-normal text-gray-500"> one-time</span>
              </p>
              <ul className="text-sm text-gray-600 space-y-2 mb-6 text-left">
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Everything in Core
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  6 video check-ins
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Cohort community access
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Priority coach feedback
                </li>
              </ul>
              <Button
                className="w-full"
                onClick={() => handleUpgrade('plus', plusPriceId)}
                isLoading={loading === 'plus'}
                disabled={!!loading}
              >
                {isAuthenticated ? 'Get Plus' : 'Sign Up for Plus'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
