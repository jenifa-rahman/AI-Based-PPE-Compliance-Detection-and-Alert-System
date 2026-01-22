'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Invalid credentials')
        setIsLoading(false)
        return
      }

      // Save values from FastAPI
      document.cookie= `token=${data.access_token}; path=/;`;
      document.cookie = `user=${encodeURIComponent(JSON.stringify(data.user))}; path=/;`;


      // Redirect to HOME (your requirement)
      window.location.href = '/home'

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
          background: linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .input-field { transition: all 0.3s ease; }
        .input-field:hover {
          background-color: rgba(59, 130, 246, 0.15);
          border-color: rgba(59, 130, 246, 0.5);
        }
        .input-field:focus {
          background-color: rgba(59, 130, 246, 0.15);
          border-color: rgba(59, 130, 246, 0.6);
        }
      `}</style>

      {/* Left Title */}
      <div className="flex-1 flex pl-8 shadow-md items-stretch border-solid border-card justify-center">
        <div className="space-y-4 animate-slide-in-left">
          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            <span className="block title-highlight">AI-Based PPE</span>
            <span className="block title-highlight">Compliance Detection</span>
            <span className="block title-highlight">& Alert System</span>
          </h1>
        </div>
      </div>

      {/* Right Form */}
      <div className="w-full max-w-md animate-fade-in-up">
        <Card className="border border-border bg-card p-8 space-y-6 shadow-sm border-solid">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field bg-primary/10 border-primary/30"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="input-field bg-primary/10 border-primary/30 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-100 border border-red-300 text-red-700 text-sm p-3 rounded">
                {error}
              </div>
            )}

            {/* Button */}
            <Button type="submit" disabled={isLoading} className="w-full h-10">
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          {/* Link */}
          <div className="text-center text-sm">
            New user?{' '}
            <Link href="/auth/signup" className="text-primary underline">
              Sign up
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
