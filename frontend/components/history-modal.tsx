'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'

interface HistoryItem {
  status: string
  score: number
  timestamp: string
}

interface HistoryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function HistoryModal({ open, onOpenChange }: HistoryModalProps) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!open) return

    // Read token from cookie
    const token = document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))
      ?.split('=')[1]

    if (!token) return

    setLoading(true)

    fetch("http://127.0.0.1:8000/user/history", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json"
      }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const formatted = data.map((item: any) => ({
            status: item.status === "FULL_PPE" ? "compliant" : "non-compliant",
            score: item.score / 100,
            timestamp: item.timestamp
          }))
          setHistory(formatted)
        }
      })
      .finally(() => setLoading(false))
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-card border border-border">
        <div className="p-6 space-y-4">

          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">Detection History</h2>
            <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground">
              <span className="text-2xl">×</span>
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <p className="text-center text-muted-foreground py-6">Loading...</p>
            ) : history.length > 0 ? (
              <div className="space-y-2">
                {history.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-secondary border border-border">
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          item.status === "compliant"
                            ? "bg-primary/10 text-primary"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {item.status === "compliant" ? "Compliant" : "Non-Compliant"}
                      </span>

                      <span className="text-foreground font-medium">
                        Score: {(item.score * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">No detection history available.</p>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <button
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Close
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}
