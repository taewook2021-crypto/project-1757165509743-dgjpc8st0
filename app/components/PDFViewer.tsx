'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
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
  X
} from 'lucide-react'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

// PDF.js worker 설정
if (typeof window !== 'undefined') {
  pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
}

interface Annotation {
  id: string
  type: 'highlight' | 'text' | 'drawing' | 'rectangle' | 'circle'
  page: number
  position: { x: number; y: number; width?: number; height?: number }
  content?: string
  color: string
  points?: { x: number; y: number }[]
}

interface PDFViewerProps {
  file: File
  onCreateNote: (annotation: Annotation) => void
  onClose: () => void
}

export default function PDFViewer({ file, onCreateNote, onClose }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [scale, setScale] = useState<number>(1.0)
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [selectedTool, setSelectedTool] = useState<string>('highlight')
  const [selectedColor, setSelectedColor] = useState<string>('#FFFF00')
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentAnnotation, setCurrentAnnotation] = useState<Partial<Annotation> | null>(null)
  const [selectedText, setSelectedText] = useState<string>('')
  const [showNoteDialog, setShowNoteDialog] = useState(false)
  const [noteContent, setNoteContent] = useState({ question: '', answer: '' })
  const pageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
  }

  const handleTextSelection = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().trim()) {
      setSelectedText(selection.toString().trim())
      
      if (selectedTool === 'highlight') {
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
          setCurrentAnnotation(annotation)
          setShowNoteDialog(true)
        }
      }
    }
  }

  const handleToolSelect = (tool: string) => {
    setSelectedTool(tool)
    if (tool === 'eraser') {
      // Clear selected annotations
      setCurrentAnnotation(null)
    }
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
    '#FFFF00', // Yellow
    '#00FF00', // Green
    '#00FFFF', // Cyan
    '#FF00FF', // Magenta
    '#FFA500', // Orange
    '#FF0000', // Red
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex">
      <div className="flex-1 bg-white flex flex-col">
        {/* Toolbar */}
        <div className="bg-gray-100 border-b p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Tools */}
            <div className="flex gap-2 border-r pr-4">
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
            <div className="flex gap-1">
              {colors.map(color => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded border-2 ${
                    selectedColor === color ? 'border-gray-800' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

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
                />
              </Document>

              {/* Render annotations */}
              {annotations
                .filter(a => a.page === pageNumber)
                .map(annotation => (
                  <div
                    key={annotation.id}
                    className="absolute pointer-events-none"
                    style={{
                      left: annotation.position.x,
                      top: annotation.position.y,
                      width: annotation.position.width,
                      height: annotation.position.height,
                      backgroundColor: annotation.type === 'highlight' 
                        ? `${annotation.color}66` 
                        : 'transparent',
                      border: annotation.type === 'rectangle' 
                        ? `2px solid ${annotation.color}` 
                        : 'none',
                      borderRadius: annotation.type === 'circle' ? '50%' : '0'
                    }}
                  >
                    {annotation.type === 'text' && (
                      <div 
                        style={{ color: annotation.color }}
                        className="text-sm font-medium"
                      >
                        {annotation.content}
                      </div>
                    )}
                  </div>
                ))}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 z-60 flex items-center justify-center">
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