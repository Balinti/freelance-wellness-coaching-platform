import Header from '@/components/layout/Header'
import TriageResults from '@/components/triage/TriageResults'
import SoftPrompt from '@/components/auth/SoftPrompt'

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <TriageResults />
      </main>
      <SoftPrompt />
    </div>
  )
}
