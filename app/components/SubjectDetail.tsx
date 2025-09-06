'use client'

import React, { useState } from 'react'
import { 
  ArrowLeft,
  Plus,
  MoreHorizontal,
  Edit2,
  Trash2,
  FolderOpen,
  FileText,
  Upload
} from 'lucide-react'
import { Subject, Chapter, Question } from '../lib/types'

interface SubjectDetailProps {
  subject: Subject
  chapters: Chapter[]
  notes: Question[]
  onBack: () => void
  onAddChapter: (name: string) => void
  onSelectChapter: (chapterId: string) => void
  onDeleteChapter: (chapterId: string) => void
  onUploadPDF: (chapterId?: string) => void
}

export default function SubjectDetail({
  subject,
  chapters,
  notes,
  onBack,
  onAddChapter,
  onSelectChapter,
  onDeleteChapter,
  onUploadPDF
}: SubjectDetailProps) {
  const [isAddingChapter, setIsAddingChapter] = useState(false)
  const [newChapterName, setNewChapterName] = useState('')
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null)
  const [hoveredChapter, setHoveredChapter] = useState<string | null>(null)

  const handleAddChapter = () => {
    if (newChapterName.trim()) {
      onAddChapter(newChapterName.trim())
      setNewChapterName('')
      setIsAddingChapter(false)
    }
  }

  const gradients = {
    blue: 'from-blue-400 to-blue-600',
    purple: 'from-purple-400 to-purple-600',
    green: 'from-green-400 to-green-600',
    red: 'from-red-400 to-red-600',
    yellow: 'from-yellow-400 to-yellow-600',
    pink: 'from-pink-400 to-pink-600',
    indigo: 'from-indigo-400 to-indigo-600',
    teal: 'from-teal-400 to-teal-600',
  }

  const gradient = gradients[subject.color as keyof typeof gradients] || gradients.blue

  return (
    <div className="min-h-screen bg-[#fbfbfa]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${gradient} rounded-lg flex items-center justify-center`}>
                  <span className="text-xl">{subject.emoji}</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">{subject.name}</h1>
                  <p className="text-sm text-gray-500">
                    {chapters.length}개 단원 • {notes.length}개 노트
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => onUploadPDF(selectedChapter || undefined)}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <Upload className="w-4 h-4" />
              PDF 업로드
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          {/* Chapters Grid */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">단원</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {/* Add Chapter Card */}
              {isAddingChapter ? (
                <div className="bg-white rounded-lg border-2 border-blue-400 p-4">
                  <input
                    type="text"
                    value={newChapterName}
                    onChange={(e) => setNewChapterName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddChapter()}
                    onBlur={() => {
                      if (!newChapterName.trim()) {
                        setIsAddingChapter(false)
                      }
                    }}
                    placeholder="단원 이름..."
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleAddChapter}
                      className="flex-1 px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                    >
                      추가
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingChapter(false)
                        setNewChapterName('')
                      }}
                      className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors"
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsAddingChapter(true)}
                  className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md hover:scale-[1.02] transition-all flex items-center justify-center min-h-[120px] group"
                >
                  <div className="text-center">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2 group-hover:bg-gray-200 transition-colors">
                      <Plus className="w-5 h-5 text-gray-500" />
                    </div>
                    <span className="text-sm text-gray-600">새 단원</span>
                  </div>
                </button>
              )}

              {/* Chapter Cards */}
              {chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  className="relative group"
                  onMouseEnter={() => setHoveredChapter(chapter.id)}
                  onMouseLeave={() => setHoveredChapter(null)}
                >
                  <div
                    onClick={() => {
                      setSelectedChapter(chapter.id)
                      onSelectChapter(chapter.id)
                    }}
                    className={`bg-white rounded-lg border p-4 cursor-pointer transition-all ${
                      selectedChapter === chapter.id
                        ? 'border-blue-400 shadow-md'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <FolderOpen className="w-5 h-5 text-gray-400" />
                      {hoveredChapter === chapter.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onDeleteChapter(chapter.id)
                          }}
                          className="p-1 hover:bg-gray-100 rounded transition-colors"
                        >
                          <Trash2 className="w-3 h-3 text-gray-400" />
                        </button>
                      )}
                    </div>
                    
                    <h3 className="font-medium text-gray-800 mb-1">{chapter.name}</h3>
                    <p className="text-sm text-gray-500">{chapter.noteCount}개 노트</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes Section */}
          {selectedChapter && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  {chapters.find(c => c.id === selectedChapter)?.name} - 오답노트
                </h2>
              </div>

              <div className="bg-white rounded-lg border border-gray-200">
                {notes.filter(note => note.chapterId === selectedChapter).length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {notes
                      .filter(note => note.chapterId === selectedChapter)
                      .map((note) => (
                        <div key={note.id} className="p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <FileText className="w-4 h-4 text-gray-400 mt-1" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-800 mb-1">
                                {note.question}
                              </p>
                              <p className="text-sm text-gray-600">
                                답: {note.answer}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">이 단원에 노트가 없습니다</p>
                    <button
                      onClick={() => onUploadPDF(selectedChapter)}
                      className="mt-3 text-sm text-blue-500 hover:text-blue-600 transition-colors"
                    >
                      PDF 업로드하여 시작하기
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}