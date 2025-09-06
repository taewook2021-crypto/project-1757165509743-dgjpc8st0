'use client'

import React from 'react'
import { BookOpen, Clock, TrendingUp, Award } from 'lucide-react'
import { Question } from '../lib/types'

interface DashboardProps {
  savedNotes: Question[]
  studyHistory?: any[]
}

export default function Dashboard({ savedNotes, studyHistory = [] }: DashboardProps) {
  const stats = {
    totalNotes: savedNotes.length,
    studiedToday: studyHistory.filter(s => {
      const today = new Date().toDateString()
      return new Date(s.date).toDateString() === today
    }).length,
    masteredNotes: savedNotes.filter(n => n.isCorrect).length,
    averageAccuracy: savedNotes.length > 0
      ? Math.round((savedNotes.filter(n => n.isCorrect).length / savedNotes.length) * 100)
      : 0
  }

  const recentNotes = savedNotes.slice(0, 5)

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">학습 대시보드</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">전체 오답노트</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalNotes}</p>
            </div>
            <BookOpen className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">오늘 학습</p>
              <p className="text-2xl font-bold text-gray-800">{stats.studiedToday}</p>
            </div>
            <Clock className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">마스터한 카드</p>
              <p className="text-2xl font-bold text-gray-800">{stats.masteredNotes}</p>
            </div>
            <Award className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">정답률</p>
              <p className="text-2xl font-bold text-gray-800">{stats.averageAccuracy}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Recent Notes */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">최근 오답노트</h2>
        {recentNotes.length > 0 ? (
          <div className="space-y-3">
            {recentNotes.map((note) => (
              <div key={note.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 mb-1">{note.question}</p>
                    <p className="text-sm text-gray-600">답: {note.answer}</p>
                    {note.category && (
                      <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded">
                        {note.category}
                      </span>
                    )}
                  </div>
                  {note.isCorrect !== undefined && (
                    <span className={`px-2 py-1 text-xs rounded ${
                      note.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {note.isCorrect ? '정답' : '오답'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            아직 저장된 오답노트가 없습니다. PDF를 업로드하여 시작해보세요!
          </p>
        )}
      </div>
    </div>
  )
}