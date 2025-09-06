export interface PDFContent {
  text: string
  pages: number
  fileName: string
}

export interface Chapter {
  id: string
  name: string
  subjectId: string
  noteCount: number
  createdAt: string
  order: number
}

export interface Subject {
  id: string
  name: string
  emoji: string
  color: string
  noteCount: number
  chapterCount: number
  lastStudied?: string
  createdAt: string
  chapters?: Chapter[]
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
  subjectId?: string
  chapterId?: string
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
export type ViewMode = 'grid' | 'list' | 'board'