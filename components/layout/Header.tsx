'use client'

import Link from 'next/link'
import GoogleAuth from '@/components/GoogleAuth'

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-semibold text-gray-900">Desk Pain Reset</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/program" className="text-sm text-gray-600 hover:text-gray-900">
              Program
            </Link>
            <Link href="/progress" className="text-sm text-gray-600 hover:text-gray-900">
              Progress
            </Link>
            <Link href="/try" className="text-sm text-gray-600 hover:text-gray-900">
              Try Free
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <GoogleAuth />
          </div>
        </div>
      </div>
    </header>
  )
}
