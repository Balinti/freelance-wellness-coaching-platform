'use client'

import { useState } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import { CohortPost } from '@/lib/program/types'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader } from '@/components/ui/Card'

interface CohortFeedProps {
  cohortId?: string
  posts: CohortPost[]
  onPost?: (content: string, type: CohortPost['type']) => Promise<void>
  onReport?: (postId: string, reason: string) => Promise<void>
}

export default function CohortFeed({ posts, onPost, onReport }: CohortFeedProps) {
  const { isAuthenticated, user } = useAuth()
  const [newPost, setNewPost] = useState('')
  const [postType, setPostType] = useState<CohortPost['type']>('general')
  const [posting, setPosting] = useState(false)
  const [reportingPost, setReportingPost] = useState<string | null>(null)
  const [reportReason, setReportReason] = useState('')

  const handlePost = async () => {
    if (!newPost.trim() || !onPost) return

    setPosting(true)
    try {
      await onPost(newPost.trim(), postType)
      setNewPost('')
    } catch (error) {
      console.error('Error posting:', error)
    } finally {
      setPosting(false)
    }
  }

  const handleReport = async (postId: string) => {
    if (!reportReason.trim() || !onReport) return

    try {
      await onReport(postId, reportReason.trim())
      setReportingPost(null)
      setReportReason('')
    } catch (error) {
      console.error('Error reporting:', error)
    }
  }

  const postTypeLabels = {
    completion: 'Completed a day',
    prompt_response: 'Weekly prompt',
    general: 'General post',
    announcement: 'Announcement',
  }

  return (
    <div className="space-y-6">
      {/* Post Creator */}
      {isAuthenticated && onPost && (
        <Card>
          <CardContent>
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share your progress or thoughts with the cohort..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
              rows={3}
            />
            <div className="flex items-center justify-between mt-3">
              <div className="flex gap-2">
                {(['general', 'completion', 'prompt_response'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setPostType(type)}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      postType === type
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type === 'completion' ? 'Day Complete' : type === 'prompt_response' ? 'Weekly Prompt' : 'General'}
                  </button>
                ))}
              </div>
              <Button
                size="sm"
                onClick={handlePost}
                isLoading={posting}
                disabled={!newPost.trim() || posting}
              >
                Post
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-gray-600">No posts yet. Be the first to share!</p>
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post.id}>
              <CardContent>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-medium">
                        {post.userDisplayName?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {post.userDisplayName || 'Anonymous'}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          post.type === 'completion' ? 'bg-green-100 text-green-700' :
                          post.type === 'announcement' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {postTypeLabels[post.type]}
                        </span>
                      </div>
                    </div>
                  </div>
                  {isAuthenticated && post.userId !== user?.id && (
                    <button
                      onClick={() => setReportingPost(post.id)}
                      className="text-gray-400 hover:text-gray-600"
                      title="Report post"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </button>
                  )}
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>

                {/* Report Form */}
                {reportingPost === post.id && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">Report this post</p>
                    <textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Why are you reporting this?"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg resize-none"
                      rows={2}
                    />
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        onClick={() => handleReport(post.id)}
                        disabled={!reportReason.trim()}
                      >
                        Submit Report
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReportingPost(null)
                          setReportReason('')
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
