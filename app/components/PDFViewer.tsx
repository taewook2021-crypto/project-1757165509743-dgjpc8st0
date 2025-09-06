'use client'

import React, { useState, useRef, useEffect } from 'react'

// Conditionally import react-pdf only on client side
let Document: any, Page: any, pdfjs: any
if (typeof window !== 'undefined') {
  const reactPdf = require('react-pdf')
  Document = reactPdf.Document
  Page = reactPdf.Page
  pdfjs = reactPdf.pdfjs
}
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Highlighter, 
  Type,
  Square,
  Circle,
  Pen,
  Eraser,
  Save,
  Plus,
  X,
  Lasso
} from 'lucide-react'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

// PDF.js worker 설정
if (typeof window !== 'undefined' && pdfjs) {
  pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
}

interface Annotation {
  id: string
  type: 'highlight' | 'text' | 'drawing' | 'rectangle' | 'circle' | 'pen' | 'lasso'
  page: number
  position: { x: number; y: number; width?: number; height?: number }
  content?: string
  color: string
  points?: { x: number; y: number }[]
  imageData?: string
}

interface PDFViewerProps {
  file: File
  onCreateNote: (annotation: Annotation) => void
  onClose: () => void
}

export default function PDFViewer({ file, onCreateNote, onClose }: PDFViewerProps) {
  const [mounted, setMounted] = useState(false)
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [scale, setScale] = useState<number>(1.0)
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [selectedTool, setSelectedTool] = useState<string>('highlight')
  const [selectedColor, setSelectedColor] = useState<string>('#FFFF00')
  const [customColor, setCustomColor] = useState<string>('#FF0000')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [penWidth, setPenWidth] = useState<number>(2)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentAnnotation, setCurrentAnnotation] = useState<Partial<Annotation> | null>(null)
  const [selectedText, setSelectedText] = useState<string>('')
  const [showNoteDialog, setShowNoteDialog] = useState(false)
  const [noteContent, setNoteContent] = useState({ question: '', answer: '' })
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 })
  const [drawingPoints, setDrawingPoints] = useState<{ x: number; y: number }[]>([])
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null)
  const [lassoSelection, setLassoSelection] = useState<{ x: number; y: number; width: number; height: number } | null>(null)
  
  const pageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
  }

  const onPageLoadSuccess = (page: any) => {
    const viewport = page.getViewport({ scale })
    setPageSize({ width: viewport.width, height: viewport.height })
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // Canvas 초기화
    if (canvasRef.current && pageSize.width && pageSize.height) {
      const canvas = canvasRef.current
      canvas.width = pageSize.width
      canvas.height = pageSize.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
      }
    }
  }, [pageSize, pageNumber])

  const handleTextSelection = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().trim() && selectedTool === 'highlight') {
      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      const pageRect = pageRef.current?.getBoundingClientRect()
      
      if (pageRect) {
        const annotation: Annotation = {
          id: `annotation-${Date.now()}`,
          type: 'highlight',
          page: pageNumber,
          position: {
            x: rect.left - pageRect.left,
            y: rect.top - pageRect.top,
            width: rect.width,
            height: rect.height
          },
          content: selection.toString(),
          color: selectedColor
        }
        
        setAnnotations(prev => [...prev, annotation])
        // 형광펜은 오답노트 생성 다이얼로그를 띄우지 않음
      }
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!['pen', 'rectangle', 'circle', 'eraser', 'lasso'].includes(selectedTool)) return
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setIsDrawing(true)
    setStartPoint({ x, y })
    
    if (selectedTool === 'pen' || selectedTool === 'eraser') {
      setDrawingPoints([{ x, y }])
    } else if (selectedTool === 'lasso') {
      setLassoSelection(null)
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    ctx.strokeStyle = selectedColor
    ctx.lineWidth = selectedTool === 'eraser' ? 20 : penWidth
    
    if (selectedTool === 'pen') {
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      const lastPoint = drawingPoints[drawingPoints.length - 1]
      ctx.beginPath()
      ctx.moveTo(lastPoint.x, lastPoint.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      setDrawingPoints(prev => [...prev, { x, y }])
      
    } else if (selectedTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      const lastPoint = drawingPoints[drawingPoints.length - 1]
      ctx.beginPath()
      ctx.moveTo(lastPoint.x, lastPoint.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'
      setDrawingPoints(prev => [...prev, { x, y }])
      
    } else if (selectedTool === 'rectangle' && startPoint) {
      // Clear canvas and redraw all previous annotations
      redrawCanvas()
      ctx.strokeStyle = selectedColor
      ctx.lineWidth = penWidth
      ctx.globalAlpha = 0.7
      const width = x - startPoint.x
      const height = y - startPoint.y
      ctx.strokeRect(startPoint.x, startPoint.y, width, height)
      
    } else if (selectedTool === 'circle' && startPoint) {
      // Clear canvas and redraw all previous annotations
      redrawCanvas()
      ctx.strokeStyle = selectedColor
      ctx.lineWidth = penWidth
      ctx.globalAlpha = 0.7
      const radius = Math.sqrt(
        Math.pow(x - startPoint.x, 2) + Math.pow(y - startPoint.y, 2)
      )
      ctx.beginPath()
      ctx.arc(startPoint.x, startPoint.y, radius, 0, 2 * Math.PI)
      ctx.stroke()
      
    } else if (selectedTool === 'lasso' && startPoint) {
      // Draw lasso selection rectangle (직사각형)
      redrawCanvas()
      ctx.strokeStyle = '#4A90E2'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.globalAlpha = 0.7
      
      const width = x - startPoint.x
      const height = y - startPoint.y
      
      // Draw rectangle
      ctx.strokeRect(startPoint.x, startPoint.y, width, height)
      
      // Fill with semi-transparent blue
      ctx.fillStyle = 'rgba(74, 144, 226, 0.1)'
      ctx.fillRect(startPoint.x, startPoint.y, width, height)
      ctx.setLineDash([])
    }
  }

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    
    setIsDrawing(false)
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    // Handle lasso selection (직사각형)
    if (selectedTool === 'lasso' && startPoint) {
      const selection = {
        x: Math.min(startPoint.x, x),
        y: Math.min(startPoint.y, y),
        width: Math.abs(x - startPoint.x),
        height: Math.abs(y - startPoint.y)
      }
      
      setLassoSelection(selection)
      
      // Clear the lasso drawing
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        redrawCanvas()
      }
      
      // Get selected text within the rectangular area
      const pageRect = pageRef.current?.getBoundingClientRect()
      if (pageRect && selection.width > 5 && selection.height > 5) {
        // Get text content from the selected rectangular area
        const selectedContent = getTextInRectangle(selection)
        
        const annotation: Annotation = {
          id: `annotation-${Date.now()}`,
          type: 'lasso',
          page: pageNumber,
          position: selection,
          content: selectedContent,
          color: '#4A90E2'
        }
        
        setCurrentAnnotation(annotation)
        setSelectedText(selectedContent)
        // 자동으로 문제란에 텍스트 설정
        setNoteContent(prev => ({ ...prev, question: selectedContent, answer: '' }))
        setShowNoteDialog(true)
      }
    } 
    // Save other drawings as annotations
    else if (startPoint && selectedTool !== 'lasso') {
      const annotation: Annotation = {
        id: `annotation-${Date.now()}`,
        type: selectedTool as any,
        page: pageNumber,
        position: {
          x: Math.min(startPoint.x, x),
          y: Math.min(startPoint.y, y),
          width: Math.abs(x - startPoint.x),
          height: Math.abs(y - startPoint.y)
        },
        color: selectedColor,
        points: drawingPoints,
        imageData: canvas.toDataURL()
      }
      
      setAnnotations(prev => [...prev, annotation])
    }
    
    setDrawingPoints([])
    setStartPoint(null)
  }

  // Helper function to get text within rectangular area
  const getTextInRectangle = (area: { x: number; y: number; width: number; height: number }): string => {
    // Try to get text from the PDF text layer within the rectangular area
    const textLayer = pageRef.current?.querySelector('.react-pdf__Page__textContent')
    if (textLayer) {
      const textSpans = textLayer.querySelectorAll('span')
      let capturedText = ''
      const textLines: { y: number; text: string }[] = []
      
      textSpans.forEach((span) => {
        const spanRect = span.getBoundingClientRect()
        const pageRect = pageRef.current?.getBoundingClientRect()
        
        if (pageRect) {
          const spanRelativePos = {
            x: spanRect.left - pageRect.left,
            y: spanRect.top - pageRect.top,
            width: spanRect.width,
            height: spanRect.height
          }
          
          // Check if span is within or overlaps with the rectangular area
          const spanCenterX = spanRelativePos.x + spanRelativePos.width / 2
          const spanCenterY = spanRelativePos.y + spanRelativePos.height / 2
          
          // More lenient check - if center point is within rectangle
          if (spanCenterX >= area.x &&
              spanCenterX <= area.x + area.width &&
              spanCenterY >= area.y &&
              spanCenterY <= area.y + area.height) {
            textLines.push({
              y: spanCenterY,
              text: span.textContent || ''
            })
          }
        }
      })
      
      // Sort by Y position to maintain reading order
      textLines.sort((a, b) => a.y - b.y)
      
      // Group text by approximate line height
      let currentLine = ''
      let lastY = -1
      const lineHeight = 20 // Approximate line height threshold
      
      textLines.forEach(item => {
        if (lastY === -1 || Math.abs(item.y - lastY) < lineHeight) {
          currentLine += item.text + ' '
        } else {
          if (currentLine) capturedText += currentLine.trim() + '\n'
          currentLine = item.text + ' '
        }
        lastY = item.y
      })
      
      if (currentLine) capturedText += currentLine.trim()
      
      return capturedText.trim()
    }
    
    return ''
  }

  const redrawCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Redraw all annotations for current page
    annotations
      .filter(a => a.page === pageNumber && a.imageData)
      .forEach(annotation => {
        const img = new Image()
        img.onload = () => {
          ctx.drawImage(img, 0, 0)
        }
        img.src = annotation.imageData!
      })
  }

  const handleToolSelect = (tool: string) => {
    setSelectedTool(tool)
    if (tool === 'eraser') {
      setCurrentAnnotation(null)
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setAnnotations(prev => prev.filter(a => a.page !== pageNumber))
  }

  const handleCreateNote = () => {
    if (currentAnnotation && noteContent.question && noteContent.answer) {
      onCreateNote({
        ...currentAnnotation as Annotation,
        content: `Q: ${noteContent.question}\nA: ${noteContent.answer}`
      })
      
      setShowNoteDialog(false)
      setNoteContent({ question: '', answer: '' })
      setCurrentAnnotation(null)
      setSelectedText('')
    }
  }

  const handlePageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (selectedTool === 'text') {
      const rect = e.currentTarget.getBoundingClientRect()
      const annotation: Annotation = {
        id: `annotation-${Date.now()}`,
        type: 'text',
        page: pageNumber,
        position: {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        },
        content: '',
        color: selectedColor
      }
      
      setCurrentAnnotation(annotation)
      setShowNoteDialog(true)
    }
  }

  const colors = [
    // 첫번째 줄 - 기본 색상
    '#000000', // Black
    '#FFFFFF', // White
    '#808080', // Gray
    '#C0C0C0', // Silver
    '#FF0000', // Red
    '#800000', // Maroon
    '#FFFF00', // Yellow
    '#808000', // Olive
    
    // 두번째 줄 - 밝은 색상
    '#00FF00', // Lime
    '#008000', // Green
    '#00FFFF', // Aqua
    '#008080', // Teal
    '#0000FF', // Blue
    '#000080', // Navy
    '#FF00FF', // Fuchsia
    '#800080', // Purple
    
    // 세번째 줄 - 파스텔 색상
    '#FFB6C1', // Light Pink
    '#FFA07A', // Light Salmon
    '#FFD700', // Gold
    '#FFDAB9', // Peach Puff
    '#98FB98', // Pale Green
    '#87CEEB', // Sky Blue
    '#DDA0DD', // Plum
    '#F0E68C', // Khaki
    
    // 네번째 줄 - 추가 색상
    '#FF6347', // Tomato
    '#FF69B4', // Hot Pink
    '#FFA500', // Orange
    '#FF8C00', // Dark Orange
    '#32CD32', // Lime Green
    '#00CED1', // Dark Turquoise
    '#4169E1', // Royal Blue
    '#9370DB', // Medium Purple
  ]

  // Page change시 canvas 재그리기
  useEffect(() => {
    if (pageNumber && annotations.length > 0) {
      setTimeout(() => redrawCanvas(), 100)
    }
  }, [pageNumber])

  if (!mounted || !Document || !Page) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">PDF 뷰어 로딩 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex">
      <div className="flex-1 bg-white flex flex-col">
        {/* Toolbar */}
        <div className="bg-gray-100 border-b p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Tools */}
            <div className="flex gap-2 border-r pr-4">
              <button
                onClick={() => handleToolSelect('lasso')}
                className={`p-2 rounded ${selectedTool === 'lasso' ? 'bg-green-500 text-white' : 'hover:bg-gray-200'}`}
                title="올가미 (오답노트 생성)"
              >
                <Lasso className="w-5 h-5" />
              </button>
              <div className="w-px bg-gray-300 mx-1" />
              <button
                onClick={() => handleToolSelect('highlight')}
                className={`p-2 rounded ${selectedTool === 'highlight' ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}`}
                title="형광펜"
              >
                <Highlighter className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleToolSelect('text')}
                className={`p-2 rounded ${selectedTool === 'text' ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}`}
                title="텍스트"
              >
                <Type className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleToolSelect('pen')}
                className={`p-2 rounded ${selectedTool === 'pen' ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}`}
                title="펜"
              >
                <Pen className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleToolSelect('rectangle')}
                className={`p-2 rounded ${selectedTool === 'rectangle' ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}`}
                title="사각형"
              >
                <Square className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleToolSelect('circle')}
                className={`p-2 rounded ${selectedTool === 'circle' ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}`}
                title="원"
              >
                <Circle className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleToolSelect('eraser')}
                className={`p-2 rounded ${selectedTool === 'eraser' ? 'bg-blue-500 text-white' : 'hover:bg-gray-200'}`}
                title="지우개"
              >
                <Eraser className="w-5 h-5" />
              </button>
            </div>

            {/* Colors */}
            <div className="flex flex-col gap-1">
              <div className="grid grid-cols-8 gap-1">
                {colors.slice(0, 8).map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-7 h-7 rounded border-2 transition-all hover:scale-110 ${
                      selectedColor === color ? 'border-gray-800 ring-2 ring-blue-400' : 'border-gray-300'
                    }`}
                    style={{ 
                      backgroundColor: color,
                      boxShadow: color === '#FFFFFF' ? 'inset 0 0 0 1px #e5e5e5' : 'none'
                    }}
                    title={color}
                  />
                ))}
              </div>
              <div className="grid grid-cols-8 gap-1">
                {colors.slice(8, 16).map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-7 h-7 rounded border-2 transition-all hover:scale-110 ${
                      selectedColor === color ? 'border-gray-800 ring-2 ring-blue-400' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <div className="grid grid-cols-8 gap-1">
                {colors.slice(16, 24).map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-7 h-7 rounded border-2 transition-all hover:scale-110 ${
                      selectedColor === color ? 'border-gray-800 ring-2 ring-blue-400' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <div className="grid grid-cols-8 gap-1">
                {colors.slice(24, 32).map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-7 h-7 rounded border-2 transition-all hover:scale-110 ${
                      selectedColor === color ? 'border-gray-800 ring-2 ring-blue-400' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              
              {/* Custom color picker and pen width */}
              <div className="flex items-center gap-2 pt-1 border-t">
                <div className="relative">
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => {
                      setCustomColor(e.target.value)
                      setSelectedColor(e.target.value)
                    }}
                    className="w-8 h-8 border-2 border-gray-300 rounded cursor-pointer"
                    title="커스텀 색상 선택"
                  />
                </div>
                
                {/* Pen width slider */}
                {(selectedTool === 'pen' || selectedTool === 'rectangle' || selectedTool === 'circle') && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600">굵기:</span>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={penWidth}
                      onChange={(e) => setPenWidth(Number(e.target.value))}
                      className="w-20 h-2"
                    />
                    <span className="text-xs text-gray-600 w-4">{penWidth}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Clear button */}
            <button
              onClick={clearCanvas}
              className="px-3 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-700 rounded"
            >
              전체 지우기
            </button>

            {/* Zoom controls */}
            <div className="flex items-center gap-2 border-l pl-4">
              <button
                onClick={() => setScale(prev => Math.max(0.5, prev - 0.1))}
                className="p-2 hover:bg-gray-200 rounded"
              >
                <ZoomOut className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium">{Math.round(scale * 100)}%</span>
              <button
                onClick={() => setScale(prev => Math.min(2, prev + 0.1))}
                className="p-2 hover:bg-gray-200 rounded"
              >
                <ZoomIn className="w-5 h-5" />
              </button>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PDF Display */}
        <div className="flex-1 overflow-auto bg-gray-50 relative">
          <div className="flex justify-center py-8">
            <div 
              ref={pageRef}
              className="relative bg-white shadow-lg"
              onClick={handlePageClick}
              onMouseUp={handleTextSelection}
            >
              <Document
                file={file}
                onLoadSuccess={onDocumentLoadSuccess}
                className="relative"
              >
                <Page 
                  pageNumber={pageNumber} 
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  onLoadSuccess={onPageLoadSuccess}
                />
              </Document>

              {/* Canvas overlay for drawing */}
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 pointer-events-auto"
                style={{ 
                  zIndex: ['pen', 'rectangle', 'circle', 'eraser', 'lasso'].includes(selectedTool) ? 20 : 0,
                  cursor: ['pen', 'rectangle', 'circle', 'eraser', 'lasso'].includes(selectedTool) ? 'crosshair' : 'default',
                  pointerEvents: ['pen', 'rectangle', 'circle', 'eraser', 'lasso'].includes(selectedTool) ? 'auto' : 'none'
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />

              {/* Render highlight annotations */}
              <div ref={overlayRef} className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {annotations
                  .filter(a => a.page === pageNumber && a.type === 'highlight')
                  .map(annotation => (
                    <div
                      key={annotation.id}
                      className="absolute"
                      style={{
                        left: annotation.position.x,
                        top: annotation.position.y,
                        width: annotation.position.width,
                        height: annotation.position.height,
                        backgroundColor: `${annotation.color}66`,
                      }}
                    />
                  ))}
                  
                {annotations
                  .filter(a => a.page === pageNumber && a.type === 'text')
                  .map(annotation => (
                    <div
                      key={annotation.id}
                      className="absolute"
                      style={{
                        left: annotation.position.x,
                        top: annotation.position.y,
                        color: annotation.color
                      }}
                    >
                      <div className="text-sm font-medium">
                        {annotation.content}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Page navigation */}
        <div className="bg-white border-t p-4 flex items-center justify-center gap-4">
          <button
            onClick={() => setPageNumber(prev => Math.max(1, prev - 1))}
            disabled={pageNumber <= 1}
            className="p-2 hover:bg-gray-100 rounded disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <span className="text-sm">
            페이지 {pageNumber} / {numPages}
          </span>
          
          <button
            onClick={() => setPageNumber(prev => Math.min(numPages, prev + 1))}
            disabled={pageNumber >= numPages}
            className="p-2 hover:bg-gray-100 rounded disabled:opacity-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Note creation dialog */}
      {showNoteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">오답노트 생성</h3>
            
            {selectedText && (
              <div className="mb-4 p-3 bg-yellow-50 rounded">
                <p className="text-sm text-gray-600 mb-1">선택한 텍스트:</p>
                <p className="text-sm">{selectedText}</p>
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">문제</label>
                <textarea
                  value={noteContent.question}
                  onChange={(e) => setNoteContent(prev => ({ ...prev, question: e.target.value }))}
                  className="w-full p-2 border rounded-lg resize-none"
                  rows={3}
                  placeholder="문제를 입력하세요..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">답</label>
                <textarea
                  value={noteContent.answer}
                  onChange={(e) => setNoteContent(prev => ({ ...prev, answer: e.target.value }))}
                  className="w-full p-2 border rounded-lg resize-none"
                  rows={3}
                  placeholder="답을 입력하세요..."
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => {
                  setShowNoteDialog(false)
                  setNoteContent({ question: '', answer: '' })
                  setSelectedText('')
                }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                취소
              </button>
              <button
                onClick={handleCreateNote}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                노트 생성
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}