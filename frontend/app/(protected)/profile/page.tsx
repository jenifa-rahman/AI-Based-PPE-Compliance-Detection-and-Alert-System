'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'

interface UserData {
  name: string
  email: string
  employeeId: string
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserData | null>(null)

  // Helper: read cookie by name
  const getCookie = (name: string) => {
    return document.cookie
      .split("; ")
      .find(row => row.startsWith(name + "="))
      ?.split("=")[1]
  }

  useEffect(() => {
    const userCookie = getCookie("user")
    if (!userCookie) return

    const data = JSON.parse(decodeURIComponent(userCookie))

    setUser({
      name: data.name,
      email: data.email,
      employeeId: data.employee_id || data.employeeId,
    })
  }, [])

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Card className="p-8 border border-border bg-card text-center">
          <p className="text-muted-foreground">No user logged in.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-2">
          Your account information
        </p>
      </div>

      <Card className="p-8 border border-border bg-card space-y-6">
        <div className="grid gap-6">

          <div>
            <label className="text-sm font-medium text-muted-foreground">Name</label>
            <p className="text-lg font-semibold text-foreground mt-1">{user.name}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Email</label>
            <p className="text-lg font-semibold text-foreground mt-1">{user.email}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Employee ID</label>
            <p className="text-lg font-semibold text-foreground mt-1">{user.employeeId}</p>
          </div>

        </div>
      </Card>
    </div>
  )
}
