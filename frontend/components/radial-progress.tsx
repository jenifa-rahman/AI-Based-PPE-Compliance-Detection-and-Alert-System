'use client'

import { useState, useEffect } from 'react'

interface RadialProgressProps {
  value: number // 0-100
  status?: string // 'compliant' | 'non-compliant'
  label: string
}

export function RadialProgress({ value, status, label }: RadialProgressProps) {
  const [animatedValue, setAnimatedValue] = useState(0)

  useEffect(() => {
    let currentValue = 0
    const increment = value / 60
    const interval = setInterval(() => {
      currentValue += increment
      if (currentValue >= value) {
        setAnimatedValue(value)
        clearInterval(interval)
      } else {
        setAnimatedValue(Math.floor(currentValue))
      }
    }, 16)
    return () => clearInterval(interval)
  }, [value])

  const radius = 45
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (animatedValue / 100) * circumference

  const getColor = (val: number) => {
    if (val >= 80) return '#3b82f6' // Blue
    if (val >= 60) return '#f59e0b' // Amber
    return '#d51111' // Red
  }

  return (
    <div className="flex flex-col items-center gap-4">

      {/* Label ABOVE */}
      <h2 className="text-lg font-semibold">{label}</h2>

      {/* Circle */}
      <div className="relative w-40 h-40">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-secondary"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={getColor(value)}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Percentage inside */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-bold text-foreground">
            {animatedValue}%
          </span>
        </div>
      </div>

      {/* Status outside below */}
      {status && (
        <span
          className={`text-sm font-semibold ${
            status === 'compliant' ? 'text-primary' : 'text-destructive'
          }`}
        >
          {status === 'compliant' ? 'Compliant' : 'Non-Compliant'}
        </span>
      )}
    </div>
  )
}
