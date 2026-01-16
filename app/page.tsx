import Link from 'next/link'
import Header from '@/components/layout/Header'
import Button from '@/components/ui/Button'
import Card, { CardContent } from '@/components/ui/Card'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <Header />

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Desk Pain Reset
            <span className="block text-primary-600">for Remote Workers</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            A 10-minute daily micro-program that actually works. Free 3-day triage
            to understand your pain, then a personalized plan to fix it.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/try">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8">
                Try it Now - Free
              </Button>
            </Link>
            <Link href="/account?mode=signin">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
          <p className="text-sm text-gray-500 mt-4">No signup required to try</p>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardContent>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-xl font-bold text-primary-600">1</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">Quick Triage</h3>
                <p className="text-gray-600">
                  3-5 minute assessment to understand your pain patterns and work setup.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-xl font-bold text-primary-600">2</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">3-Day Mini Plan</h3>
                <p className="text-gray-600">
                  Start immediately with targeted 10-minute routines. No signup needed.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent>
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-xl font-bold text-primary-600">3</span>
                </div>
                <h3 className="text-lg font-semibold mb-2">Track Progress</h3>
                <p className="text-gray-600">
                  See your pain scores improve. Upgrade for the full 6-week program.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            What You Get
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardContent>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Free: 3-Day Triage + Mini Plan
                </h3>
                <ul className="space-y-2 text-gray-600">
                  <li>- Pain assessment questionnaire</li>
                  <li>- Personalized recommendation</li>
                  <li>- Days 1-3 full routines</li>
                  <li>- Progress tracking (local)</li>
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-accent-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  Paid: Full 6-Week Program
                </h3>
                <ul className="space-y-2 text-gray-600">
                  <li>- Complete 42-day program</li>
                  <li>- Video check-ins with coaches</li>
                  <li>- Community cohort access</li>
                  <li>- Personalized feedback</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Reset Your Desk Pain?
          </h2>
          <p className="text-primary-100 mb-8">
            Start your free 3-day triage right now. No signup, no credit card.
          </p>
          <Link href="/try">
            <Button
              variant="secondary"
              size="lg"
              className="bg-white text-primary-600 hover:bg-primary-50"
            >
              Start Free Triage
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-6xl mx-auto text-center text-gray-400 text-sm">
          <p>Desk Pain Reset - Designed for remote workers, by remote workers.</p>
          <p className="mt-2">10 minutes a day is all it takes.</p>
        </div>
      </footer>
    </div>
  )
}
