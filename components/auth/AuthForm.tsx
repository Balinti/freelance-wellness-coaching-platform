'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from './AuthProvider'
import { migrateLocalDataToSupabase } from '@/lib/local/migrate'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

interface AuthFormProps {
  mode: 'signin' | 'signup'
  onSuccess?: () => void
  redirectTo?: string
}

export default function AuthForm({ mode, onSuccess, redirectTo = '/program' }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [migrationStatus, setMigrationStatus] = useState<string | null>(null)

  const router = useRouter()
  const { signIn, signUp } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let result: { error: Error | null }

      if (mode === 'signup') {
        result = await signUp(email, password, fullName)
      } else {
        result = await signIn(email, password)
      }

      if (result.error) {
        setError(result.error.message)
        setLoading(false)
        return
      }

      // Migrate local data after successful auth
      setMigrationStatus('Syncing your progress...')
      try {
        const migrationResult = await migrateLocalDataToSupabase()
        if (migrationResult.success) {
          const migratedCount =
            (migrationResult.migrated.triageAssessment ? 1 : 0) +
            migrationResult.migrated.routineCompletions +
            migrationResult.migrated.progressCheckins
          if (migratedCount > 0) {
            setMigrationStatus(`Synced ${migratedCount} item(s)!`)
          }
        }
      } catch (migrationError) {
        console.error('Migration error:', migrationError)
        // Don't block login for migration errors
      }

      onSuccess?.()
      router.push(redirectTo)
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setLoading(false)
      setMigrationStatus(null)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {mode === 'signup' && (
        <Input
          label="Full Name"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="John Doe"
        />
      )}

      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
      />

      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
        required
        helperText={mode === 'signup' ? 'Must be at least 6 characters' : undefined}
      />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {migrationStatus && (
        <div className="p-3 bg-primary-50 border border-primary-200 rounded-lg">
          <p className="text-sm text-primary-600">{migrationStatus}</p>
        </div>
      )}

      <Button
        type="submit"
        className="w-full"
        isLoading={loading}
        disabled={loading}
      >
        {mode === 'signup' ? 'Create Account' : 'Sign In'}
      </Button>
    </form>
  )
}
