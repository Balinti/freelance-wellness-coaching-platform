import Header from '@/components/layout/Header'
import TriageForm from '@/components/triage/TriageForm'

export default function TriagePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Desk Pain Triage
          </h1>
          <p className="text-gray-600">
            Answer a few questions to get your personalized plan.
          </p>
        </div>
        <TriageForm />
      </main>
    </div>
  )
}
