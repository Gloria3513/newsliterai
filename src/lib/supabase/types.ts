export type UserRole = 'teacher' | 'student'

export type DiagnosisArea =
  | 'fact_opinion'
  | 'source_credibility'
  | 'bias_detection'
  | 'info_verification'
  | 'media_ethics'
  | 'data_interpretation'

export type GradeLevel = '초급' | '중급' | '고급' | '전문가'

export interface AreaScores {
  fact_opinion: number
  source_credibility: number
  bias_detection: number
  info_verification: number
  media_ethics: number
  data_interpretation: number
}

export interface NewsIQUser {
  id: string
  email: string
  name: string
  role: UserRole
  school: string | null
  grade: string | null
  created_at: string
}

export interface NewsIQClass {
  id: string
  name: string
  teacher_id: string
  join_code: string
  grade: string
  school: string | null
  created_at: string
}

export interface NewsIQQuiz {
  id: string
  title: string
  description: string | null
  grade: string
  topic: string
  questions: QuizQuestion[]
  teacher_id: string | null
  class_id: string | null
  is_published: boolean
  created_at: string
}

export interface QuizQuestion {
  question: string
  options: string[]
  correct: number
  explanation: string
  category: DiagnosisArea
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface NewsIQQuizResult {
  id: string
  quiz_id: string
  student_id: string
  answers: number[]
  score: number
  total: number
  area_scores: AreaScores | null
  completed_at: string
}

export interface NewsIQCertificate {
  id: string
  student_id: string
  quiz_result_id: string
  certificate_number: string
  area_scores: AreaScores
  overall_score: number
  grade_level: GradeLevel
  issued_at: string
  qr_verification_url: string | null
}

export const AREA_LABELS: Record<DiagnosisArea, string> = {
  fact_opinion: '사실과 의견 구별',
  source_credibility: '출처 신뢰도 평가',
  bias_detection: '편향 감지',
  info_verification: '정보 검증 능력',
  media_ethics: '미디어 윤리',
  data_interpretation: '데이터 해석',
}

export const AREA_COLORS: Record<DiagnosisArea, string> = {
  fact_opinion: '#14b8a6',
  source_credibility: '#06b6d4',
  bias_detection: '#8b5cf6',
  info_verification: '#f59e0b',
  media_ethics: '#ef4444',
  data_interpretation: '#10b981',
}
