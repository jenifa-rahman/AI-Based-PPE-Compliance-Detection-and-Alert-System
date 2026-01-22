'use client'

import React, { useState } from "react"
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    employee_id: '',
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Signup failed')
        return
      }

      // SUCCESS → redirect to login
      window.location.href = '/auth/login'

    } catch (err) {
      setError('Server error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center p-4">
      <style>{`
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in-left { animation: slideInLeft 0.8s ease-out forwards; }
        .animate-fade-in-up { animation: fadeInUp 0.8s ease-out 0.2s forwards; opacity: 0; }
        .title-highlight {
          background: linear-gradient(135deg,#3b82f6 0%,#1e3a8a 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .input-field {
          transition: all 0.3s ease;
        }
        .input-field:hover {
          background-color: rgba(59,130,246,0.15);
          border-color: rgba(59,130,246,0.5);
        }
        .input-field:focus {
          background-color: rgba(59,130,246,0.15);
          border-color: rgba(59,130,246,0.6);
        }
      `}</style>

      <div className="flex-1 flex items-center justify-start pl-8">
        <div className="space-y-4 animate-slide-in-left">
          <h1 className="text-5xl md:text-6xl font-bold">
            <span className="block title-highlight leading-tight">AI-Based PPE</span>
            <span className="block title-highlight leading-tight">Compliance Detection</span>
            <span className="block title-highlight leading-tight">& Alert System</span>
          </h1>
        </div>
      </div>

      <div className="w-full max-w-md animate-fade-in-up">
        <Card className="border border-border bg-card p-8 space-y-6">
          <h2 className="text-2xl font-bold text-foreground">Create Account</h2>
          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Name</label>
              <Input name="name" value={formData.name} onChange={handleChange}
                required className="input-field bg-primary/10 border-primary/30" placeholder="John Doe" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Employee ID</label>
              <Input name="employee_id" value={formData.employee_id} onChange={handleChange}
                required className="input-field bg-primary/10 border-primary/30" placeholder="IOCL001" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email</label>
              <Input name="email" type="email" value={formData.email} onChange={handleChange}
                required className="input-field bg-primary/10 border-primary/30" placeholder="your@email.com"/>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Password</label>
              <div className="relative">
                <Input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="input-field bg-primary/10 border-primary/30 pr-10"
                />
                <button type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded border border-destructive/30">
                {error}
              </div>
            )}

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Creating account...' : 'Sign Up'}
            </Button>
          </form>

          <div className="text-center text-sm text-muted-foreground">
            Already a user?{' '}
            <Link href="/auth/login" className="text-primary hover:underline font-medium">
              Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
