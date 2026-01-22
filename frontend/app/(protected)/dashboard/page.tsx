'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { HistoryModal } from '@/components/history-modal'
import { RadialProgress } from '@/components/radial-progress'

interface Detection {
  status: string
  score: number
  helmet: boolean
  vest: boolean
  boots: boolean
  timestamp: string
}

export default function DashboardPage() {
  const [latestDetection, setLatestDetection] = useState<Detection | null>(null)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  // Read token from cookie
  const getToken = () => {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))
      ?.split('=')[1]
  }

  useEffect(() => {
    const token = getToken()
    if (!token) return

    fetch("http://127.0.0.1:8000/user/dashboard", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json"
      }
    })
      .then(res => res.json())
      .then(data => {
        if (!data || !data.status) return

        setLatestDetection({
          status: data.status === "FULL_PPE" ? "compliant" : "non-compliant",
          score: data.score / 100,
          helmet: data.helmet,
          vest: data.vest,
          boots: data.boots,
          timestamp: data.timestamp
        })
      })
  }, [])

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-foreground">Compliance Dashboard</h1>
      <p className="text-muted-foreground mt-2">
        Latest PPE compliance detection summary
      </p>

      {latestDetection ? (
        <>
          <div className="grid lg:grid-cols-3 gap-8">

            {/* Compliance Score */}
            <Card className="p-8 border border-border bg-card col-span-1 flex flex-col items-center gap-6">
              <RadialProgress
                value={Math.round(latestDetection.score * 100)}
                label="Compliance Score"
              />
            </Card>

            {/* PPE Items */}
            <Card className="p-8 border border-border bg-card col-span-1">
              <h2 className="text-lg font-semibold mb-6">PPE Items Status</h2>
              <div className="space-y-4">
                {[
                  { name: 'Safety Helmet', detected: latestDetection.helmet },
                  { name: 'Safety Vest', detected: latestDetection.vest },
                  { name: 'Safety Boots', detected: latestDetection.boots },
                ].map(item => (
                  <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${item.detected ? 'bg-primary' : 'bg-destructive'}`} />
                      <span className={item.detected ? 'text-primary' : 'text-destructive'}>
                        {item.detected ? 'Detected' : 'Missing'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Detection Info */}
            <Card className="p-8 border border-border bg-card col-span-1">
              <h2 className="text-lg font-semibold mb-6">Detection Info</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <p className={`text-lg font-semibold ${latestDetection.status === 'compliant' ? 'text-primary' : 'text-destructive'}`}>
                    {latestDetection.status === 'compliant' ? 'Compliant' : 'Non-Compliant'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Score</p>
                  <p className="text-lg font-semibold">
                    {(latestDetection.score * 100).toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Last Checked</p>
                  <p className="text-lg font-semibold">
                    {new Date(latestDetection.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <Button onClick={() => setIsHistoryOpen(true)}>View History</Button>
          <HistoryModal open={isHistoryOpen} onOpenChange={setIsHistoryOpen} />
        </>
      ) : (
        <Card className="p-12 text-center border border-border">
          <p className="text-muted-foreground mb-2">No detection data yet.</p>
          <p className="text-sm text-muted-foreground">
            Go to Home and upload an image to begin detection.
          </p>
        </Card>
      )}
    </div>
  )
}
