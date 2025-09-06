'use client'

import React, { useRef, useEffect, useState } from 'react'

interface DrawingCanvasProps {
  width: number
  height: number
  tool: string
  color: string
  onSave: (imageData: string) => void
  isActive: boolean
}

export default function DrawingCanvas({ 
  width, 
  height, 
  tool, 
  color, 
  onSave,
  isActive 
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 })
  const [startPosition, setStartPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }, [])

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isActive) return
    
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setIsDrawing(true)
    setLastPosition({ x, y })
    setStartPosition({ x, y })
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isActive) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    ctx.strokeStyle = color
    ctx.lineWidth = tool === 'pen' ? 2 : 3

    if (tool === 'pen' || tool === 'highlight') {
      ctx.globalAlpha = tool === 'highlight' ? 0.3 : 1
      ctx.beginPath()
      ctx.moveTo(lastPosition.x, lastPosition.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      setLastPosition({ x, y })
    } else if (tool === 'rectangle' || tool === 'circle') {
      // Clear and redraw shape
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = 0.5
      ctx.beginPath()
      
      if (tool === 'rectangle') {
        const width = x - startPosition.x
        const height = y - startPosition.y
        ctx.strokeRect(startPosition.x, startPosition.y, width, height)
      } else if (tool === 'circle') {
        const radius = Math.sqrt(
          Math.pow(x - startPosition.x, 2) + Math.pow(y - startPosition.y, 2)
        )
        ctx.arc(startPosition.x, startPosition.y, radius, 0, 2 * Math.PI)
        ctx.stroke()
      }
    } else if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = 20
      ctx.beginPath()
      ctx.moveTo(lastPosition.x, lastPosition.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'
      setLastPosition({ x, y })
    }
  }

  const stopDrawing = () => {
    if (isDrawing && canvasRef.current) {
      setIsDrawing(false)
      // Save canvas data
      const imageData = canvasRef.current.toDataURL('image/png')
      onSave(imageData)
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`absolute top-0 left-0 ${isActive ? 'cursor-crosshair' : 'pointer-events-none'}`}
      style={{ zIndex: isActive ? 10 : 0 }}
      onMouseDown={startDrawing}
      onMouseMove={draw}
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
    />
  )
}