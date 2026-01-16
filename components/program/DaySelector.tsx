'use client'

import { getCompletedDays, isDayCompleted } from '@/lib/local/storage'
import { isDayFree } from '@/lib/program/seed'

interface DaySelectorProps {
  currentDay: number
  totalDays: number
  hasFullAccess: boolean
  onSelectDay: (day: number) => void
}

export default function DaySelector({ currentDay, totalDays, hasFullAccess, onSelectDay }: DaySelectorProps) {
  const completedDays = getCompletedDays()

  const weeks = Array.from({ length: Math.ceil(totalDays / 7) }, (_, weekIndex) => {
    const startDay = weekIndex * 7 + 1
    const endDay = Math.min(startDay + 6, totalDays)
    return { weekNumber: weekIndex + 1, startDay, endDay }
  })

  return (
    <div className="space-y-4">
      {weeks.map(week => (
        <div key={week.weekNumber}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-700">Week {week.weekNumber}</h3>
            {!hasFullAccess && week.weekNumber > 1 && (
              <span className="text-xs text-gray-400">Locked</span>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {Array.from({ length: week.endDay - week.startDay + 1 }, (_, i) => {
              const dayNumber = week.startDay + i
              const isCompleted = isDayCompleted(dayNumber)
              const isFree = isDayFree(dayNumber)
              const isAccessible = hasFullAccess || isFree
              const isCurrent = dayNumber === currentDay

              return (
                <button
                  key={dayNumber}
                  onClick={() => isAccessible && onSelectDay(dayNumber)}
                  disabled={!isAccessible}
                  className={`
                    w-10 h-10 rounded-lg flex items-center justify-center text-sm font-medium
                    transition-all duration-200
                    ${isCurrent
                      ? 'bg-primary-600 text-white ring-2 ring-primary-600 ring-offset-2'
                      : isCompleted
                        ? 'bg-primary-100 text-primary-700'
                        : isAccessible
                          ? 'bg-white border border-gray-200 text-gray-700 hover:border-primary-300'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                  `}
                  title={
                    !isAccessible
                      ? 'Upgrade to unlock'
                      : isCompleted
                        ? `Day ${dayNumber} - Completed`
                        : `Day ${dayNumber}`
                  }
                >
                  {isCompleted && !isCurrent ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    dayNumber
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
