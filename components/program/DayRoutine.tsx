'use client'

import { useState } from 'react'
import { ProgramDay, Exercise } from '@/lib/program/types'
import { markDayComplete, isDayCompleted } from '@/lib/local/storage'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader } from '@/components/ui/Card'
import Progress from '@/components/ui/Progress'

interface DayRoutineProps {
  day: ProgramDay
  onComplete?: () => void
}

export default function DayRoutine({ day, onComplete }: DayRoutineProps) {
  const [currentExercise, setCurrentExercise] = useState(0)
  const [isCompleted, setIsCompleted] = useState(() => isDayCompleted(day.dayNumber))
  const [isPlaying, setIsPlaying] = useState(false)

  const allExercises = [
    ...day.content.warmup,
    ...day.content.mainRoutine,
    ...day.content.cooldown,
  ]

  const handleComplete = () => {
    markDayComplete(day.dayNumber)
    setIsCompleted(true)
    onComplete?.()
  }

  const handleNext = () => {
    if (currentExercise < allExercises.length - 1) {
      setCurrentExercise(currentExercise + 1)
    }
  }

  const handlePrevious = () => {
    if (currentExercise > 0) {
      setCurrentExercise(currentExercise - 1)
    }
  }

  const exercise = allExercises[currentExercise]
  const exerciseSection = currentExercise < day.content.warmup.length
    ? 'Warm-up'
    : currentExercise < day.content.warmup.length + day.content.mainRoutine.length
      ? 'Main Routine'
      : 'Cool-down'

  return (
    <div className="space-y-6">
      {/* Day Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-primary-600 font-medium">Day {day.dayNumber}</span>
              <h2 className="text-xl font-bold text-gray-900">{day.title}</h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-900">{day.content.duration}</span>
              <span className="text-sm text-gray-500 block">minutes</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress
            value={currentExercise + 1}
            max={allExercises.length}
            showLabel
            size="md"
          />
        </CardContent>
      </Card>

      {/* Current Exercise */}
      <Card className="overflow-hidden">
        <div className="bg-primary-50 px-6 py-3">
          <span className="text-sm font-medium text-primary-700">{exerciseSection}</span>
        </div>
        <CardContent className="text-center py-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">{exercise.name}</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">{exercise.description}</p>

          <div className="flex items-center justify-center gap-8 mb-6">
            <div className="text-center">
              <span className="text-3xl font-bold text-primary-600">{exercise.duration}</span>
              <span className="text-sm text-gray-500 block">seconds</span>
            </div>
            {exercise.reps && (
              <div className="text-center">
                <span className="text-3xl font-bold text-primary-600">{exercise.reps}</span>
                <span className="text-sm text-gray-500 block">reps</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentExercise === 0}
            >
              Previous
            </Button>
            <Button
              variant={isPlaying ? 'secondary' : 'primary'}
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-8"
            >
              {isPlaying ? 'Pause' : 'Start'}
            </Button>
            <Button
              variant="outline"
              onClick={handleNext}
              disabled={currentExercise === allExercises.length - 1}
            >
              Next
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Exercise List */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold">Today&apos;s Exercises</h3>
        </CardHeader>
        <CardContent className="p-0">
          <ExerciseList
            label="Warm-up"
            exercises={day.content.warmup}
            startIndex={0}
            currentIndex={currentExercise}
            onSelect={setCurrentExercise}
          />
          <ExerciseList
            label="Main Routine"
            exercises={day.content.mainRoutine}
            startIndex={day.content.warmup.length}
            currentIndex={currentExercise}
            onSelect={setCurrentExercise}
          />
          <ExerciseList
            label="Cool-down"
            exercises={day.content.cooldown}
            startIndex={day.content.warmup.length + day.content.mainRoutine.length}
            currentIndex={currentExercise}
            onSelect={setCurrentExercise}
          />
        </CardContent>
      </Card>

      {/* Tips */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold">Today&apos;s Tips</h3>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {day.content.tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-600">
                <svg className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {tip}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Complete Button */}
      {!isCompleted && currentExercise === allExercises.length - 1 && (
        <Button
          size="lg"
          className="w-full"
          onClick={handleComplete}
        >
          Mark Day {day.dayNumber} Complete
        </Button>
      )}

      {isCompleted && (
        <div className="p-4 bg-primary-50 rounded-lg text-center">
          <svg className="w-8 h-8 text-primary-600 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-primary-700 font-medium">Day {day.dayNumber} completed!</p>
        </div>
      )}
    </div>
  )
}

interface ExerciseListProps {
  label: string
  exercises: Exercise[]
  startIndex: number
  currentIndex: number
  onSelect: (index: number) => void
}

function ExerciseList({ label, exercises, startIndex, currentIndex, onSelect }: ExerciseListProps) {
  return (
    <div className="border-b border-gray-100 last:border-0">
      <div className="px-6 py-2 bg-gray-50">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      </div>
      {exercises.map((exercise, index) => {
        const absoluteIndex = startIndex + index
        const isActive = absoluteIndex === currentIndex
        const isPast = absoluteIndex < currentIndex

        return (
          <button
            key={exercise.id}
            onClick={() => onSelect(absoluteIndex)}
            className={`w-full px-6 py-3 flex items-center gap-3 text-left transition-colors ${
              isActive ? 'bg-primary-50' : 'hover:bg-gray-50'
            }`}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
              isPast ? 'bg-primary-600' : isActive ? 'bg-primary-100 border-2 border-primary-600' : 'bg-gray-100'
            }`}>
              {isPast ? (
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span className={`text-xs font-medium ${isActive ? 'text-primary-600' : 'text-gray-500'}`}>
                  {absoluteIndex + 1}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-medium truncate ${isActive ? 'text-primary-900' : 'text-gray-900'}`}>
                {exercise.name}
              </p>
              <p className="text-sm text-gray-500">{exercise.duration}s</p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
