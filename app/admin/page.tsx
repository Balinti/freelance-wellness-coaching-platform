'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader } from '@/components/ui/Card'
import Input from '@/components/ui/Input'

// Mock data
interface User {
  id: string
  email: string
  fullName: string
  role: 'user' | 'coach' | 'admin'
  createdAt: string
}

interface Report {
  id: string
  reporterName: string
  postContent: string
  reason: string
  status: 'pending' | 'reviewed' | 'resolved'
  createdAt: string
}

const MOCK_USERS: User[] = [
  { id: '1', email: 'sarah@example.com', fullName: 'Sarah M.', role: 'user', createdAt: '2025-01-10' },
  { id: '2', email: 'mike@example.com', fullName: 'Mike T.', role: 'user', createdAt: '2025-01-08' },
  { id: '3', email: 'coach@example.com', fullName: 'Coach Alex', role: 'coach', createdAt: '2025-01-01' },
]

const MOCK_REPORTS: Report[] = [
  {
    id: '1',
    reporterName: 'Mike T.',
    postContent: 'This is spam content...',
    reason: 'Spam or inappropriate content',
    status: 'pending',
    createdAt: '2025-01-14',
  },
]

export default function AdminPage() {
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()
  const [isAdmin, setIsAdmin] = useState(false)
  const [activeTab, setActiveTab] = useState<'users' | 'reports' | 'cohorts'>('users')
  const [users, setUsers] = useState<User[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [searchEmail, setSearchEmail] = useState('')

  useEffect(() => {
    // In real app, check user role from Supabase
    if (!loading && isAuthenticated) {
      setIsAdmin(true)
      setUsers(MOCK_USERS)
      setReports(MOCK_REPORTS)
    }
  }, [loading, isAuthenticated])

  const handleRoleChange = (userId: string, newRole: User['role']) => {
    // TODO: Update in Supabase
    setUsers(users.map(u =>
      u.id === userId ? { ...u, role: newRole } : u
    ))
  }

  const handleResolveReport = (reportId: string) => {
    // TODO: Update in Supabase
    setReports(reports.map(r =>
      r.id === reportId ? { ...r, status: 'resolved' as const } : r
    ))
  }

  const filteredUsers = searchEmail
    ? users.filter(u => u.email.toLowerCase().includes(searchEmail.toLowerCase()))
    : users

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

  if (!isAuthenticated) {
    router.push('/account?mode=signin&redirect=/admin')
    return null
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-lg mx-auto text-center">
            <Card>
              <CardContent className="py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
                <p className="text-gray-600">
                  This page is only accessible to administrators.
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Portal</h1>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {(['users', 'reports', 'cohorts'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'reports' && reports.filter(r => r.status === 'pending').length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                    {reports.filter(r => r.status === 'pending').length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Users Tab */}
          {activeTab === 'users' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">User Management</h2>
                  <div className="w-64">
                    <Input
                      placeholder="Search by email..."
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.map(user => (
                        <tr key={user.id}>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900">{user.fullName}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user.id, e.target.value as User['role'])}
                              className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                            >
                              <option value="user">User</option>
                              <option value="coach">Coach</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {user.createdAt}
                          </td>
                          <td className="px-6 py-4">
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold">Content Reports</h2>
              </CardHeader>
              <CardContent className="p-0">
                {reports.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No reports to review
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {reports.map(report => (
                      <div key={report.id} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`px-2 py-0.5 text-xs rounded-full ${
                                report.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                report.status === 'reviewed' ? 'bg-blue-100 text-blue-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {report.status}
                              </span>
                              <span className="text-sm text-gray-500">
                                Reported by {report.reporterName}
                              </span>
                            </div>
                            <p className="text-gray-700 mb-2">&quot;{report.postContent}&quot;</p>
                            <p className="text-sm text-gray-500">Reason: {report.reason}</p>
                          </div>
                          {report.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleResolveReport(report.id)}
                              >
                                Dismiss
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  // TODO: Delete post and resolve report
                                  handleResolveReport(report.id)
                                }}
                              >
                                Delete Post
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Cohorts Tab */}
          {activeTab === 'cohorts' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">Cohort Management</h2>
                  <Button size="sm">Create Cohort</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">January 2025 Cohort</h3>
                        <p className="text-sm text-gray-500">Started Jan 1, 2025 - 24 members</p>
                      </div>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">February 2025 Cohort</h3>
                        <p className="text-sm text-gray-500">Starting Feb 1, 2025 - 12 enrolled</p>
                      </div>
                      <Button variant="outline" size="sm">Manage</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
