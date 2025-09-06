'use client'

import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, RotateCw, Check, X, Eye, EyeOff } from 'lucide-react'
import { Question, StudyMode as StudyModeType } from '../lib/types'

interface StudyModeProps {
  questions: Question[]
  mode: StudyModeType
  onComplete?: (results: any) => void
}

export default function StudyMode({ questions, mode, onComplete }: StudyModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [showAnswer, setShowAnswer] = useState(false)
  const [masteredCards, setMasteredCards] = useState<Set<string>>(new Set())
  const [incorrectCards, setIncorrectCards] = useState<Set<string>>(new Set())

  const currentQuestion = questions[currentIndex]

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setIsFlipped(false)
      setShowAnswer(false)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setIsFlipped(false)
      setShowAnswer(false)
    }
  }

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleAnswerSubmit = (answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answer
    }))
  }

  const markAsMastered = () => {
    setMasteredCards(prev => new Set(prev).add(currentQuestion.id))
    setIncorrectCards(prev => {
      const newSet = new Set(prev)
      newSet.delete(currentQuestion.id)
      return newSet
    })
  }

  const markAsIncorrect = () => {
    setIncorrectCards(prev => new Set(prev).add(currentQuestion.id))
    setMasteredCards(prev => {
      const newSet = new Set(prev)
      newSet.delete(currentQuestion.id)
      return newSet
    })
  }

  const getProgress = () => {
    return ((currentIndex + 1) / questions.length) * 100
  }

  const handleComplete = () => {
    if (onComplete) {
      onComplete({
        totalQuestions: questions.length,
        masteredCount: masteredCards.size,
        incorrectCount: incorrectCards.size,
        userAnswers,
        mode
      })
    }
  }

  if (mode === 'flashcard') {
    return (
      <div className="w-full max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>진행률</span>
              <span>{currentIndex + 1} / {questions.length}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgress()}%` }}
              />
            </div>
          </div>

          {/* Flashcard */}
          <div className="relative h-80 mb-6">
            <div
              className={`absolute inset-0 w-full h-full transition-all duration-500 transform-gpu ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              } [transform-style:preserve-3d]`}
            >
              {/* Front */}
              <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 flex items-center justify-center cursor-pointer"
                onClick={handleFlip}>
                <div className="text-center">
                  <p className="text-lg font-medium text-gray-800">
                    {currentQuestion.question}
                  </p>
                  <p className="mt-4 text-sm text-gray-500">클릭하여 답 확인</p>
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 flex items-center justify-center cursor-pointer"
                onClick={handleFlip}>
                <div className="text-center">
                  <p className="text-lg font-medium text-gray-800">
                    {currentQuestion.answer}
                  </p>
                  <p className="mt-4 text-sm text-gray-500">클릭하여 문제로 돌아가기</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={markAsIncorrect}
              className={`px-4 py-2 rounded-lg transition-all ${
                incorrectCards.has(currentQuestion.id)
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 hover:bg-red-100 text-gray-700'
              }`}
            >
              <X className="w-5 h-5 inline mr-1" />
              모름
            </button>
            <button
              onClick={handleFlip}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
            >
              <RotateCw className="w-5 h-5 inline mr-1" />
              뒤집기
            </button>
            <button
              onClick={markAsMastered}
              className={`px-4 py-2 rounded-lg transition-all ${
                masteredCards.has(currentQuestion.id)
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 hover:bg-green-100 text-gray-700'
              }`}
            >
              <Check className="w-5 h-5 inline mr-1" />
              암기완료
            </button>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className={`p-2 rounded-lg transition-all ${
                currentIndex === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex gap-2">
              {questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentIndex(idx)
                    setIsFlipped(false)
                  }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === currentIndex
                      ? 'bg-blue-500 w-8'
                      : masteredCards.has(questions[idx].id)
                      ? 'bg-green-400'
                      : incorrectCards.has(questions[idx].id)
                      ? 'bg-red-400'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={currentIndex === questions.length - 1}
              className={`p-2 rounded-lg transition-all ${
                currentIndex === questions.length - 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Complete Button */}
          {currentIndex === questions.length - 1 && (
            <button
              onClick={handleComplete}
              className="w-full mt-6 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all font-medium"
            >
              학습 완료
            </button>
          )}
        </div>
      </div>
    )
  }

  if (mode === 'write') {
    return (
      <div className="w-full max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>진행률</span>
              <span>{currentIndex + 1} / {questions.length}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgress()}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              문제 {currentIndex + 1}
            </h3>
            <p className="text-gray-700 mb-6">{currentQuestion.question}</p>

            {/* Answer Input */}
            <textarea
              placeholder="답을 입력하세요..."
              value={userAnswers[currentQuestion.id] || ''}
              onChange={(e) => handleAnswerSubmit(e.target.value)}
              className="w-full p-4 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
              rows={4}
            />

            {/* Show/Hide Answer */}
            <button
              onClick={() => setShowAnswer(!showAnswer)}
              className="mt-4 flex items-center gap-2 text-blue-500 hover:text-blue-600 transition-colors"
            >
              {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showAnswer ? '답 숨기기' : '답 보기'}
            </button>

            {showAnswer && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-800 mb-1">정답:</p>
                <p className="text-gray-700">{currentQuestion.answer}</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                currentIndex === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              이전
            </button>

            {currentIndex === questions.length - 1 ? (
              <button
                onClick={handleComplete}
                className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all font-medium"
              >
                학습 완료
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all flex items-center gap-2"
              >
                다음
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return null
}