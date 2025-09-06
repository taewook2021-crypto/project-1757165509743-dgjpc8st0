'use client'

import React, { useState } from 'react'
import { X } from 'lucide-react'
import { Subject } from '../lib/types'

interface AddSubjectModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (subject: Omit<Subject, 'id' | 'noteCount' | 'createdAt'>) => void
}

const emojis = ['📚', '📖', '📝', '🎓', '💡', '🔬', '🧮', '🎨', '🌍', '💻', '🏃', '🎵', '🧬', '⚗️', '📐', '🗣️']
const colors = ['blue', 'purple', 'green', 'red', 'yellow', 'pink', 'indigo', 'teal']

export default function AddSubjectModal({ isOpen, onClose, onAdd }: AddSubjectModalProps) {
  const [name, setName] = useState('')
  const [selectedEmoji, setSelectedEmoji] = useState('📚')
  const [selectedColor, setSelectedColor] = useState('blue')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      onAdd({
        name: name.trim(),
        emoji: selectedEmoji,
        color: selectedColor,
        lastStudied: undefined
      })
      setName('')
      setSelectedEmoji('📚')
      setSelectedColor('blue')
      onClose()
    }
  }

  if (!isOpen) return null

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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">새 과목 추가</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Preview */}
          <div className="flex justify-center">
            <div className={`w-20 h-20 bg-gradient-to-br ${gradients[selectedColor as keyof typeof gradients]} rounded-2xl flex items-center justify-center shadow-lg`}>
              <span className="text-4xl">{selectedEmoji}</span>
            </div>
          </div>

          {/* Name Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              과목 이름
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 한국사, 수학, 영어"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 transition-colors"
              autoFocus
            />
          </div>

          {/* Emoji Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              아이콘 선택
            </label>
            <div className="grid grid-cols-8 gap-2">
              {emojis.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedEmoji === emoji
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-xl">{emoji}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              색상 선택
            </label>
            <div className="grid grid-cols-4 gap-2">
              {colors.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`h-12 rounded-lg border-2 transition-all bg-gradient-to-r ${
                    gradients[color as keyof typeof gradients]
                  } ${
                    selectedColor === color
                      ? 'border-gray-800 scale-105'
                      : 'border-transparent'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-700"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className={`flex-1 px-4 py-2 rounded-lg font-medium text-white transition-all ${
                name.trim()
                  ? 'bg-blue-500 hover:bg-blue-600'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              추가
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}