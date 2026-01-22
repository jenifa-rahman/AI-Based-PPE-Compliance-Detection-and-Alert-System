'use client'

import React, { useRef, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface DetectionResult {
  status: string
  score: number
  helmet: boolean
  vest: boolean
  boots: boolean
  detections: Array<{ class: string; confidence: number }>
  timestamp: string
}

export default function HomePage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [detection, setDetection] = useState<DetectionResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const getToken = () => {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('token='))
      ?.split('=')[1]
  }

  useEffect(() => {
    const saved = sessionStorage.getItem('latest_detection')
    const img = sessionStorage.getItem('latest_image')

    if (saved) setDetection(JSON.parse(saved))
    if (img) setImagePreview(img)
  }, [])

  const sendToBackend = async (file: File) => {
    const token = getToken()
    if (!token) return router.push('/auth/login')

    const formData = new FormData()
    formData.append('file', file)

    setIsLoading(true)

    try {
      const res = await fetch('http://127.0.0.1:8000/detect/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      })

      const data = await res.json()

      const result: DetectionResult = {
        status: data.status,
        score: data.score / 100,
        helmet: data.helmet,
        vest: data.vest,
        boots: data.boots,
        detections: data.detections,
        timestamp: new Date().toISOString()
      }

      setDetection(result)
      sessionStorage.setItem('latest_detection', JSON.stringify(result))

    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const imgURL = URL.createObjectURL(file)
    setImagePreview(imgURL)
    sessionStorage.setItem('latest_image', imgURL)

    sendToBackend(file)
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">PPE Detection</h1>
      <p className="text-muted-foreground">Upload an image to detect PPE compliance</p>

      <div className="grid md:grid-cols-2 gap-8">

        {/* Upload Panel */}
        <Card className="p-6 space-y-4 min-h-[400px] flex flex-col">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          {imagePreview ? (
            <img src={imagePreview} className="w-full h-64 object-cover rounded-lg" />
          ) : (
            <div className="min-h-64 bg-secondary rounded-lg flex items-center justify-center text-muted-foreground">
              Upload an image to preview
            </div>
          )}

          <Button onClick={() => fileInputRef.current?.click()} className="w-full">
            {imagePreview ? 'Upload Another Image' : 'Upload Image'}
          </Button>
        </Card>

        {/* Detection Panel */}
        <Card className="p-6 min-h-[400px] flex items-center justify-center w-full">
          {!isLoading && !detection && (
            <span className="font-bold text-muted-foreground">No detection yet</span>
          )}

          {isLoading && (
            <div className="flex items-center justify-center w-full h-full">
              <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
          )}

          {detection && (
            <div className="w-full space-y-4">
              <h3 className="font-semibold text-lg">Detection Results</h3>

              <div className="flex justify-between bg-secondary p-2 rounded">
                <span>Status</span>
                <span>{detection.status}</span>
              </div>

              <div className="flex justify-between bg-secondary p-2 rounded">
                <span>Score</span>
                <span>{(detection.score * 100).toFixed(1)}%</span>
              </div>

              <div className="space-y-1">
                {[
                  { label: 'Helmet', val: detection.helmet },
                  { label: 'Vest', val: detection.vest },
                  { label: 'Boots', val: detection.boots },
                ].map(item => (
                  <div key={item.label} className="flex justify-between bg-secondary p-2 rounded">
                    <span>{item.label}</span>
                    <span>{item.val ? '✓ Detected' : '✗ Missing'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
