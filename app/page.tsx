'use client'

import React, { useState } from 'react'
import { FileText, BookOpen, PenTool, BarChart, Home as HomeIcon, Plus } from 'lucide-react'
import PDFUploader from './components/PDFUploader'
import PDFViewer from './components/PDFViewer'
import QuestionSelector from './components/QuestionSelector'
import StudyMode from './components/StudyMode'
import Dashboard from './components/Dashboard'
import { Question, StudyMode as StudyModeType } from './lib/types'

type AppMode = 'dashboard' | 'upload' | 'select' | 'study' | 'pdf-viewer'

export default function Home() {
  const [appMode, setAppMode] = useState<AppMode>('dashboard')
  const [studyMode, setStudyMode] = useState<StudyModeType>('flashcard')
  const [questions, setQuestions] = useState<Question[]>([])
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([])
  const [savedNotes, setSavedNotes] = useState<Question[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentPDF, setCurrentPDF] = useState<File | null>(null)

  const handlePDFUpload = async (file: File) => {
    setCurrentPDF(file)
    setAppMode('pdf-viewer')
    setIsLoading(false)
  }

  const handleAnnotationNote = (annotation: any) => {
    // Parse annotation content to create question
    const lines = annotation.content?.split('\n') || []
    const question = lines.find((l: string) => l.startsWith('Q:'))?.replace('Q:', '').trim() || ''
    const answer = lines.find((l: string) => l.startsWith('A:'))?.replace('A:', '').trim() || ''
    
    if (question && answer) {
      const newQuestion: Question = {
        id: `annotation-${Date.now()}`,
        question,
        answer,
        pageNumber: annotation.page,
        category: 'PDF 주석',
        selected: true
      }
      
      setQuestions(prev => [...prev, newQuestion])
      setSavedNotes(prev => [...prev, newQuestion])
    }
  }

  const closePDFViewer = () => {
    setAppMode('select')
    if (questions.length === 0) {
      // If no questions were created from annotations, fetch from API
      handleFetchQuestionsFromPDF()
    }
  }

  const handleFetchQuestionsFromPDF = async () => {
    if (!currentPDF) return
    
    setIsLoading(true)
    try {
      const formData = new FormData()
      formData.append('file', currentPDF)

      const response = await fetch('/api/pdf', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to process PDF')
      }

      const data = await response.json()
      setQuestions(prev => [...prev, ...data.questions])
    } catch (error) {
      console.error('Error processing PDF:', error)
      alert('PDF 처리 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuestionsSave = (selected: Question[]) => {
    setSelectedQuestions(selected)
    setSavedNotes(prev => [...prev, ...selected])
    setAppMode('study')
  }

  const handleStudyComplete = (results: any) => {
    console.log('Study completed:', results)
    // Update saved notes with study results
    setSavedNotes(prev => 
      prev.map(note => {
        const result = results.userAnswers[note.id]
        if (result) {
          return { ...note, userAnswer: result }
        }
        return note
      })
    )
    setAppMode('dashboard')
  }

  const startNewStudy = () => {
    setQuestions([])
    setSelectedQuestions([])
    setAppMode('upload')
  }

  const studyExistingNotes = () => {
    if (savedNotes.length > 0) {
      setSelectedQuestions(savedNotes)
      setAppMode('study')
    } else {
      alert('저장된 오답노트가 없습니다.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-500" />
              <h1 className="text-xl font-bold text-gray-800">스마트 오답노트</h1>
            </div>
            
            <nav className="flex gap-4">
              <button
                onClick={() => setAppMode('dashboard')}
                className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                  appMode === 'dashboard'
                    ? 'bg-blue-100 text-blue-600'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <HomeIcon className="w-4 h-4" />
                대시보드
              </button>
              <button
                onClick={startNewStudy}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                새 PDF 업로드
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {appMode === 'dashboard' && (
          <>
            <Dashboard savedNotes={savedNotes} />
            {savedNotes.length > 0 && (
              <div className="mt-8 flex justify-center gap-4">
                <button
                  onClick={studyExistingNotes}
                  className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all font-medium"
                >
                  저장된 노트 복습하기
                </button>
              </div>
            )}
          </>
        )}

        {appMode === 'upload' && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              PDF 파일 업로드
            </h2>
            <PDFUploader onUpload={handlePDFUpload} isLoading={isLoading} />
          </div>
        )}

        {appMode === 'select' && questions.length > 0 && (
          <QuestionSelector questions={questions} onSave={handleQuestionsSave} />
        )}

        {appMode === 'study' && selectedQuestions.length > 0 && (
          <>
            {/* Study Mode Selector */}
            <div className="mb-6 flex justify-center gap-4">
              <button
                onClick={() => setStudyMode('flashcard')}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  studyMode === 'flashcard'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className="w-5 h-5" />
                플래시카드
              </button>
              <button
                onClick={() => setStudyMode('write')}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  studyMode === 'write'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <PenTool className="w-5 h-5" />
                직접 작성
              </button>
            </div>

            <StudyMode
              questions={selectedQuestions}
              mode={studyMode}
              onComplete={handleStudyComplete}
            />
          </>
        )}

        {appMode === 'pdf-viewer' && currentPDF && (
          <PDFViewer
            file={currentPDF}
            onCreateNote={handleAnnotationNote}
            onClose={closePDFViewer}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 text-center text-sm text-gray-500">
        <p>PDF 학습 도우미 - 효율적인 오답노트 관리 시스템</p>
      </footer>
    </div>
  )
}