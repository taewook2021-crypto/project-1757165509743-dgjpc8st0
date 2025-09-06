export interface PDFContent {
  text: string
  pages: number
  fileName: string
}

export interface Question {
  id: string
  question: string
  answer: string
  userAnswer?: string
  isCorrect?: boolean
  category?: string
  pageNumber?: number
  selected?: boolean
}

export interface FlashCard {
  id: string
  front: string
  back: string
  isFlipped: boolean
  mastered: boolean
  reviewCount: number
}

export type StudyMode = 'flashcard' | 'quiz' | 'write'