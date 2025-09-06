'use client'

import React, { useState } from 'react'
import { Check, X, Plus, Trash2 } from 'lucide-react'
import { Question } from '../lib/types'

interface QuestionSelectorProps {
  questions: Question[]
  onSave: (selectedQuestions: Question[]) => void
}

export default function QuestionSelector({ questions: initialQuestions, onSave }: QuestionSelectorProps) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newQuestion, setNewQuestion] = useState({ question: '', answer: '', category: '' })

  const toggleSelection = (id: string) => {
    setQuestions(prev =>
      prev.map(q => q.id === id ? { ...q, selected: !q.selected } : q)
    )
  }

  const toggleAll = () => {
    const allSelected = questions.every(q => q.selected)
    setQuestions(prev =>
      prev.map(q => ({ ...q, selected: !allSelected }))
    )
  }

  const addCustomQuestion = () => {
    if (newQuestion.question && newQuestion.answer) {
      const customQuestion: Question = {
        id: `custom-${Date.now()}`,
        question: newQuestion.question,
        answer: newQuestion.answer,
        category: newQuestion.category || '사용자 추가',
        selected: true
      }
      setQuestions(prev => [...prev, customQuestion])
      setNewQuestion({ question: '', answer: '', category: '' })
      setShowAddForm(false)
    }
  }

  const deleteQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id))
  }

  const handleSave = () => {
    const selectedQuestions = questions.filter(q => q.selected)
    if (selectedQuestions.length > 0) {
      onSave(selectedQuestions)
    } else {
      alert('최소 1개 이상의 문제를 선택해주세요.')
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            오답노트 만들기
          </h2>
          <div className="flex gap-2">
            <button
              onClick={toggleAll}
              className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {questions.every(q => q.selected) ? '전체 해제' : '전체 선택'}
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 text-sm bg-blue-500 text-white hover:bg-blue-600 rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              문제 추가
            </button>
          </div>
        </div>

        {showAddForm && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-semibold mb-3">새 문제 추가</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="문제"
                value={newQuestion.question}
                onChange={(e) => setNewQuestion(prev => ({ ...prev, question: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="답"
                value={newQuestion.answer}
                onChange={(e) => setNewQuestion(prev => ({ ...prev, answer: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="카테고리 (선택)"
                value={newQuestion.category}
                onChange={(e) => setNewQuestion(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => {
                    setShowAddForm(false)
                    setNewQuestion({ question: '', answer: '', category: '' })
                  }}
                  className="px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={addCustomQuestion}
                  className="px-4 py-2 text-sm bg-blue-500 text-white hover:bg-blue-600 rounded-lg transition-colors"
                >
                  추가
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {questions.map((question) => (
            <div
              key={question.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                question.selected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleSelection(question.id)}
                  className={`mt-1 flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                    question.selected
                      ? 'bg-blue-500 border-blue-500'
                      : 'bg-white border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {question.selected && <Check className="w-4 h-4 text-white" />}
                </button>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 mb-2">{question.question}</p>
                      <p className="text-sm text-gray-600">답: {question.answer}</p>
                      {question.category && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                          {question.category}
                        </span>
                      )}
                      {question.pageNumber && (
                        <span className="inline-block mt-2 ml-2 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                          {question.pageNumber}페이지
                        </span>
                      )}
                    </div>
                    {question.id.startsWith('custom-') && (
                      <button
                        onClick={() => deleteQuestion(question.id)}
                        className="ml-2 p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            {questions.filter(q => q.selected).length}개 선택됨
          </p>
          <button
            onClick={handleSave}
            disabled={!questions.some(q => q.selected)}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              questions.some(q => q.selected)
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            오답노트 생성
          </button>
        </div>
      </div>
    </div>
  )
}