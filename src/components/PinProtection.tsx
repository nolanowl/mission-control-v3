'use client'

import { useState, useEffect } from 'react'

interface PinProtectionProps {
  children: React.ReactNode
}

export default function PinProtection({ children }: PinProtectionProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('mission-control-auth')
    if (stored === 'authenticated') {
      setIsAuthenticated(true)
    }
    setLoading(false)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin === '8888') {
      localStorage.setItem('mission-control-auth', 'authenticated')
      setIsAuthenticated(true)
      setError('')
    } else {
      setError('Invalid PIN')
      setPin('')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin text-4xl">🦉</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🦉</div>
            <h1 className="text-2xl font-bold text-white mb-2">Mission Control v3</h1>
            <p className="text-gray-400">Enter PIN to access dashboard</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN"
              className="w-full px-4 py-3 bg-primary border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 text-center text-2xl tracking-widest"
              maxLength={4}
              autoFocus
            />
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold py-3 rounded-lg transition-colors"
            >
              Access Dashboard
            </button>
          </form>
        </div>
      </div>
    )
  }

  return <>{children}</>
}