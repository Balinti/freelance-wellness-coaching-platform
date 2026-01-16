'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { shouldShowSoftPrompt, dismissSoftPrompt } from '@/lib/local/storage'
import { useAuth } from './AuthProvider'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'

export default function SoftPrompt() {
  const [isOpen, setIsOpen] = useState(false)
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Check after a short delay to allow localStorage to be read
    const timer = setTimeout(() => {
      if (!isAuthenticated && shouldShowSoftPrompt()) {
        setIsOpen(true)
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [isAuthenticated])

  const handleDismiss = () => {
    dismissSoftPrompt()
    setIsOpen(false)
  }

  const handleSignUp = () => {
    setIsOpen(false)
    router.push('/account?mode=signup')
  }

  if (isAuthenticated) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleDismiss}
      title="Save Your Progress"
      size="sm"
    >
      <div className="space-y-4">
        <p className="text-gray-600">
          Great job! You&apos;ve completed your triage and started your first routine.
          Create a free account to:
        </p>
        <ul className="text-sm text-gray-600 space-y-2">
          <li className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Save your progress across devices
          </li>
          <li className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Track your pain reduction over time
          </li>
          <li className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Unlock the full 6-week program
          </li>
        </ul>
        <div className="flex gap-3 pt-2">
          <Button onClick={handleSignUp} className="flex-1">
            Create Free Account
          </Button>
          <Button variant="outline" onClick={handleDismiss} className="flex-1">
            Maybe Later
          </Button>
        </div>
      </div>
    </Modal>
  )
}
