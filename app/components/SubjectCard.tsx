'use client'

import React, { useState } from 'react'
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Star,
  Clock,
  FileText,
  TrendingUp
} from 'lucide-react'
import { Subject } from '../lib/types'

interface SubjectCardProps {
  subject: Subject
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function SubjectCard({ subject, onSelect, onEdit, onDelete }: SubjectCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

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
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setShowMenu(false)
      }}
    >
      <div
        onClick={onSelect}
        className={`relative bg-white rounded-xl border border-gray-200 p-6 cursor-pointer transition-all duration-200 ${
          isHovered ? 'shadow-lg scale-[1.02] border-gray-300' : 'shadow-sm'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className={`w-14 h-14 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center shadow-md`}>
            <span className="text-2xl">{subject.emoji}</span>
          </div>
          
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowMenu(!showMenu)
              }}
              className={`p-2 rounded-lg transition-all ${
                showMenu ? 'bg-gray-100' : 'hover:bg-gray-100'
              } ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            >
              <MoreHorizontal className="w-4 h-4 text-gray-500" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-10 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onEdit()
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                >
                  <Edit className="w-4 h-4 text-gray-500" />
                  편집
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    // Add to favorites
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                >
                  <Star className="w-4 h-4 text-gray-500" />
                  즐겨찾기 추가
                </button>
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete()
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  삭제
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{subject.name}</h3>

        {/* Stats */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FileText className="w-4 h-4 text-gray-400" />
            <span>{subject.noteCount}개의 노트</span>
          </div>
          
          {subject.lastStudied && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>마지막 학습: {new Date(subject.lastStudied).toLocaleDateString('ko-KR')}</span>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}