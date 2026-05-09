export interface Student {
  id: string;
  name: string;
  grade: 1 | 2 | 3 | 4 | 5 | 6;
  avatar: string;
  createdAt: string;
}

export interface Mistake {
  id: string;
  studentId: string;
  subjectId: string;
  question: string;
  answer: string;
  userAnswer: string;
  errorType: 'calculation' | 'concept' | 'reading' | 'logic';
  aiExplanation: string;
  mastered: boolean;
  createdAt: string;
  masteredAt?: string;
}

export interface PracticeQuestion {
  question: string;
  answer: string;
  userAnswer?: string;
  correct?: boolean;
}

export interface Practice {
  id: string;
  studentId: string;
  subjectId: string;
  title: string;
  questions: PracticeQuestion[];
  correctCount: number;
  totalCount: number;
  completedAt: string;
}

export interface LearningRecord {
  id: string;
  studentId: string;
  durationMinutes: number;
  mistakesAdded: number;
  mistakesMastered: number;
  recordDate: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
