'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { CohortPost } from '@/lib/program/types'
import Header from '@/components/layout/Header'
import CohortFeed from '@/components/cohort/CohortFeed'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader } from '@/components/ui/Card'

// Mock data for demo
const MOCK_POSTS: CohortPost[] = [
  {
    id: '1',
    cohortId: 'demo',
    userId: 'user1',
    type: 'completion',
    content: 'Just finished Day 7! The hip flexor stretches are making a huge difference for my lower back pain.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    userDisplayName: 'Sarah M.',
  },
  {
    id: '2',
    cohortId: 'demo',
    userId: 'user2',
    type: 'prompt_response',
    content: 'Week 2 reflection: I\'ve noticed I can sit for about 20 minutes longer before feeling discomfort. Small wins!',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    userDisplayName: 'Mike T.',
  },
  {
    id: '3',
    cohortId: 'demo',
    userId: 'coach1',
    type: 'announcement',
    content: 'Weekly tip: Try setting a timer to remind yourself to stand up every 45 minutes. Even a 30-second stretch helps!',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    userDisplayName: 'Coach Alex',
  },
]

export default function CohortPage() {
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()
  const [posts, setPosts] = useState<CohortPost[]>([])
  const [hasAccess, setHasAccess] = useState(false)

  useEffect(() => {
    // In a real app, check enrollment tier and cohort membership
    // For demo, show mock data
    setPosts(MOCK_POSTS)

    // TODO: Check if user has Plus tier for cohort access
    if (isAuthenticated) {
      // Would check Supabase for enrollment tier
      setHasAccess(true)
    }
  }, [isAuthenticated])

  const handlePost = async (content: string, type: CohortPost['type']) => {
    // TODO: Save to Supabase
    const newPost: CohortPost = {
      id: Date.now().toString(),
      cohortId: 'demo',
      userId: 'current',
      type,
      content,
      createdAt: new Date().toISOString(),
      userDisplayName: 'You',
    }
    setPosts([newPost, ...posts])
  }

  const handleReport = async (postId: string, reason: string) => {
    // TODO: Save report to Supabase
    console.log('Reported post:', postId, reason)
    alert('Report submitted. Thank you for helping keep our community safe.')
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

  // Not authenticated - show preview
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Cohort Community</h1>
            <p className="text-gray-600 mb-6">
              Connect with others on the same journey.
            </p>

            {/* Preview of posts */}
            <div className="space-y-4 opacity-75">
              {MOCK_POSTS.slice(0, 2).map((post) => (
                <Card key={post.id}>
                  <CardContent>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 font-medium">
                          {post.userDisplayName?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{post.userDisplayName}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-700 line-clamp-2">{post.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Sign up prompt */}
            <Card className="mt-6 border-primary-200 bg-primary-50/50">
              <CardContent className="text-center">
                <svg className="w-12 h-12 text-primary-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Join the Community
                </h3>
                <p className="text-gray-600 mb-4">
                  Create a free account to see community posts and share your journey.
                </p>
                <Button onClick={() => router.push('/account?mode=signup&redirect=/cohort')}>
                  Create Free Account
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  // Authenticated but no cohort access (free tier)
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Cohort Community</h1>
            <p className="text-gray-600 mb-6">
              Connect with others on the same journey.
            </p>

            <Card className="border-primary-200 bg-primary-50/50">
              <CardContent className="text-center">
                <svg className="w-12 h-12 text-primary-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Unlock Community Access
                </h3>
                <p className="text-gray-600 mb-4">
                  Upgrade to Plus to join cohort discussions, share progress, and connect with others.
                </p>
                <Button onClick={() => router.push('/program')}>
                  View Upgrade Options
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  // Full access - show cohort feed
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Cohort Community</h1>
              <p className="text-gray-600">
                January 2025 Cohort - 24 members
              </p>
            </div>
          </div>

          {/* Weekly Prompt */}
          <Card className="mb-6 bg-primary-50 border-primary-200">
            <CardHeader>
              <h2 className="font-semibold text-primary-900">This Week&apos;s Prompt</h2>
            </CardHeader>
            <CardContent>
              <p className="text-primary-800">
                What&apos;s one small change you&apos;ve made to your workspace that&apos;s helped with your pain?
              </p>
            </CardContent>
          </Card>

          <CohortFeed
            posts={posts}
            onPost={handlePost}
            onReport={handleReport}
          />
        </div>
      </main>
    </div>
  )
}
