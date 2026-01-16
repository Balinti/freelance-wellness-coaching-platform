'use client'

import { InputHTMLAttributes, forwardRef } from 'react'

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  showValue?: boolean
  min?: number
  max?: number
  valueLabels?: { min: string; max: string }
}

const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ className = '', label, showValue = true, min = 0, max = 10, value, valueLabels, ...props }, ref) => {
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">{label}</label>
            {showValue && (
              <span className="text-lg font-semibold text-primary-600">{value}</span>
            )}
          </div>
        )}
        <input
          ref={ref}
          type="range"
          min={min}
          max={max}
          value={value}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
          {...props}
        />
        {valueLabels && (
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-500">{valueLabels.min}</span>
            <span className="text-xs text-gray-500">{valueLabels.max}</span>
          </div>
        )}
      </div>
    )
  }
)

Slider.displayName = 'Slider'

export default Slider
