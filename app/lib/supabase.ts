import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface StudyNote {
  id: string
  question: string
  answer: string
  user_answer?: string
  is_correct?: boolean
  category?: string
  created_at: string
  updated_at: string
  pdf_name?: string
  page_number?: number
  review_count: number
  last_reviewed?: string
}

export interface StudySession {
  id: string
  name: string
  notes: string[] // Array of note IDs
  created_at: string
  updated_at: string
}