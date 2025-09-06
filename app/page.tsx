'use client'

import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Grid3x3, 
  List, 
  Search,
  Upload
} from 'lucide-react'
import Sidebar from './components/Sidebar'
import SubjectCard from './components/SubjectCard'
import SubjectDetail from './components/SubjectDetail'
// Removed AddSubjectModal - using inline creation instead
import PDFUploader from './components/PDFUploader'
import PDFViewer from './components/PDFViewerWrapper'
import QuestionSelector from './components/QuestionSelector'
import StudyMode from './components/StudyMode'
import { Subject, Chapter, Question, StudyMode as StudyModeType, ViewMode } from './lib/types'

type AppMode = 'dashboard' | 'subject-detail' | 'upload' | 'select' | 'study' | 'pdf-viewer'

export default function Home() {
  const [appMode, setAppMode] = useState<AppMode>('dashboard')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  // PDF and Study related states
  const [studyMode, setStudyMode] = useState<StudyModeType>('flashcard')
  const [questions, setQuestions] = useState<Question[]>([])
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([])
  const [savedNotes, setSavedNotes] = useState<Question[]>([])
  const [currentPDF, setCurrentPDF] = useState<File | null>(null)

  // Load subjects from localStorage on mount
  useEffect(() => {
    const savedSubjects = localStorage.getItem('subjects')
    if (savedSubjects) {
      try {
        const parsed = JSON.parse(savedSubjects)
        // Clear any demo data if it exists
        const filtered = parsed.filter((s: Subject) => 
          !['1', '2', '3', '4'].includes(s.id)
        )
        setSubjects(filtered)
      } catch (e) {
        console.error('Failed to parse saved subjects:', e)
        setSubjects([])
      }
    }
  }, [])

  // Save subjects to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('subjects', JSON.stringify(subjects))
  }, [subjects])


  const handleAddChapter = (name: string) => {
    if (!selectedSubject) return
    
    const newChapter: Chapter = {
      id: Date.now().toString(),
      name,
      subjectId: selectedSubject,
      noteCount: 0,
      createdAt: new Date().toISOString(),
      order: chapters.length
    }
    
    const updatedChapters = [...chapters, newChapter]
    setChapters(updatedChapters)
    localStorage.setItem(`chapters-${selectedSubject}`, JSON.stringify(updatedChapters))
    
    // Update subject chapter count
    setSubjects(prev => prev.map(s => 
      s.id === selectedSubject 
        ? { ...s, chapterCount: updatedChapters.length }
        : s
    ))
  }

  const handleDeleteChapter = (chapterId: string) => {
    const updatedChapters = chapters.filter(c => c.id !== chapterId)
    setChapters(updatedChapters)
    if (selectedSubject) {
      localStorage.setItem(`chapters-${selectedSubject}`, JSON.stringify(updatedChapters))
      
      // Update subject chapter count
      setSubjects(prev => prev.map(s => 
        s.id === selectedSubject 
          ? { ...s, chapterCount: updatedChapters.length }
          : s
      ))
    }
  }

  const handleSelectChapter = (chapterId: string) => {
    setSelectedChapter(chapterId)
  }

  const handleEditSubject = (id: string) => {
    // Implement edit functionality
    console.log('Edit subject:', id)
  }

  const handleDeleteSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  const handleSelectSubject = (id: string) => {
    setSelectedSubject(id)
    setAppMode('subject-detail')
    // Load chapters for this subject
    const savedChapters = localStorage.getItem(`chapters-${id}`)
    if (savedChapters) {
      try {
        setChapters(JSON.parse(savedChapters))
      } catch (e) {
        console.error('Failed to parse chapters:', e)
        setChapters([])
      }
    } else {
      setChapters([])
    }
  }

  const handlePDFUpload = async (file: File) => {
    setCurrentPDF(file)
    setAppMode('pdf-viewer')
  }

  const handleAnnotationNote = (annotation: any) => {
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
        selected: true,
        subjectId: selectedSubject || undefined,
        chapterId: selectedChapter || undefined
      }
      
      setQuestions(prev => [...prev, newQuestion])
      setSavedNotes(prev => [...prev, newQuestion])
      
      // Update subject note count
      if (selectedSubject) {
        setSubjects(prev => prev.map(s => 
          s.id === selectedSubject 
            ? { ...s, noteCount: s.noteCount + 1, lastStudied: new Date().toISOString() }
            : s
        ))
      }
      
      // Update chapter note count
      if (selectedChapter) {
        setChapters(prev => prev.map(c => 
          c.id === selectedChapter 
            ? { ...c, noteCount: c.noteCount + 1 }
            : c
        ))
        // Save updated chapters to localStorage
        if (selectedSubject) {
          const updatedChapters = chapters.map(c => 
            c.id === selectedChapter 
              ? { ...c, noteCount: c.noteCount + 1 }
              : c
          )
          localStorage.setItem(`chapters-${selectedSubject}`, JSON.stringify(updatedChapters))
        }
      }
    }
  }

  const closePDFViewer = () => {
    setAppMode('select')
    if (questions.length === 0) {
      handleFetchQuestionsFromPDF()
    }
  }

  const handleFetchQuestionsFromPDF = async () => {
    if (!currentPDF) return
    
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
    }
  }

  const handleQuestionsSave = (selected: Question[]) => {
    setSelectedQuestions(selected)
    setSavedNotes(prev => [...prev, ...selected])
    setAppMode('study')
  }

  const handleStudyComplete = (results: any) => {
    console.log('Study completed:', results)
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

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (appMode === 'pdf-viewer' && currentPDF) {
    return (
      <PDFViewer
        file={currentPDF}
        onCreateNote={handleAnnotationNote}
        onClose={closePDFViewer}
      />
    )
  }

  if (appMode === 'select' && questions.length > 0) {
    return (
      <div className="min-h-screen bg-[#fbfbfa]">
        <QuestionSelector questions={questions} onSave={handleQuestionsSave} />
      </div>
    )
  }

  if (appMode === 'study' && selectedQuestions.length > 0) {
    return (
      <div className="min-h-screen bg-[#fbfbfa]">
        <StudyMode
          questions={selectedQuestions}
          mode={studyMode}
          onComplete={handleStudyComplete}
        />
      </div>
    )
  }

  if (appMode === 'subject-detail' && selectedSubject) {
    const subject = subjects.find(s => s.id === selectedSubject)
    if (subject) {
      return (
        <SubjectDetail
          subject={subject}
          chapters={chapters}
          notes={savedNotes.filter(n => n.subjectId === selectedSubject)}
          onBack={() => {
            setAppMode('dashboard')
            setSelectedSubject(null)
            setSelectedChapter(null)
          }}
          onAddChapter={handleAddChapter}
          onSelectChapter={handleSelectChapter}
          onDeleteChapter={handleDeleteChapter}
          onUploadPDF={(chapterId) => {
            if (chapterId) {
              setSelectedChapter(chapterId)
            }
            setAppMode('upload')
          }}
        />
      )
    }
  }

  return (
    <div className="flex h-screen bg-[#fbfbfa]">
      {/* Sidebar */}
      <Sidebar
        subjects={subjects}
        selectedSubject={selectedSubject}
        onSelectSubject={setSelectedSubject}
        onAddSubject={() => {
          const colors = ['blue', 'purple', 'green', 'red', 'yellow', 'pink', 'indigo', 'teal']
          const emojis = ['📚', '📖', '📝', '✏️', '🎓', '💡', '🔬', '🧮', '🌍', '🎨', '🎵', '⚖️']
          const randomColor = colors[Math.floor(Math.random() * colors.length)]
          const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)]
          
          const subject: Subject = {
            id: Date.now().toString(),
            name: `새 과목 ${subjects.length + 1}`,
            emoji: randomEmoji,
            color: randomColor,
            noteCount: 0,
            chapterCount: 0,
            createdAt: new Date().toISOString()
          }
          setSubjects(prev => [...prev, subject])
          // Immediately open the new subject
          handleSelectSubject(subject.id)
        }}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-sm border-b border-gray-200 z-10">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {selectedSubject 
                    ? subjects.find(s => s.id === selectedSubject)?.name 
                    : '모든 과목'}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {filteredSubjects.length}개의 과목 • {savedNotes.length}개의 오답노트
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="과목 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 transition-colors"
                  />
                </div>

                {/* View Mode */}
                <div className="flex items-center bg-gray-50 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded transition-all ${
                      viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-100'
                    }`}
                  >
                    <Grid3x3 className="w-4 h-4 text-gray-600" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded transition-all ${
                      viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-100'
                    }`}
                  >
                    <List className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                {/* Actions */}
                <button
                  onClick={() => setAppMode('upload')}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 text-sm font-medium"
                >
                  <Upload className="w-4 h-4" />
                  PDF 업로드
                </button>
              </div>
            </div>

          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {appMode === 'upload' ? (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">
                  PDF 파일 업로드
                </h2>
                <PDFUploader onUpload={handlePDFUpload} />
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Add New Subject Card - Simple + button */}
              <button
                onClick={() => {
                  const colors = ['blue', 'purple', 'green', 'red', 'yellow', 'pink', 'indigo', 'teal']
                  const emojis = ['📚', '📖', '📝', '✏️', '🎓', '💡', '🔬', '🧮', '🌍', '🎨', '🎵', '⚖️']
                  const randomColor = colors[Math.floor(Math.random() * colors.length)]
                  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)]
                  
                  const subject: Subject = {
                    id: Date.now().toString(),
                    name: `새 과목 ${subjects.length + 1}`,
                    emoji: randomEmoji,
                    color: randomColor,
                    noteCount: 0,
                    chapterCount: 0,
                    createdAt: new Date().toISOString()
                  }
                  setSubjects(prev => [...prev, subject])
                  // Immediately open the new subject
                  handleSelectSubject(subject.id)
                }}
                className="group bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:scale-[1.02] transition-all duration-200 flex flex-col items-center justify-center min-h-[240px]"
              >
                <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-gray-200 transition-colors">
                  <Plus className="w-6 h-6 text-gray-500" />
                </div>
              </button>

              {/* Subject Cards */}
              {filteredSubjects.map(subject => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  onSelect={() => handleSelectSubject(subject.id)}
                  onEdit={() => handleEditSubject(subject.id)}
                  onDelete={() => handleDeleteSubject(subject.id)}
                />
              ))}
            </div>
          ) : (
            // List View
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">과목</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">노트 수</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">마지막 학습</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">생성일</th>
                    <th className="px-6 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredSubjects.map(subject => (
                    <tr key={subject.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{subject.emoji}</span>
                          <span className="font-medium text-gray-900">{subject.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{subject.noteCount}개</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {subject.lastStudied ? new Date(subject.lastStudied).toLocaleDateString('ko-KR') : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(subject.createdAt).toLocaleDateString('ko-KR')}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleSelectSubject(subject.id)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          열기
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}