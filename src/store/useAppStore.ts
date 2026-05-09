import { create } from 'zustand';
import { Student, Mistake, Practice, LearningRecord } from '../types';
import { loadFromStorage, saveToStorage, generateId } from '../utils/helpers';
import { STORAGE_KEYS } from '../utils/constants';

interface AppState {
  students: Student[];
  mistakes: Mistake[];
  practices: Practice[];
  records: LearningRecord[];
  currentStudentId: string | null;
  
  addStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  setCurrentStudent: (id: string | null) => void;
  
  addMistake: (mistake: Omit<Mistake, 'id' | 'createdAt'>) => void;
  updateMistake: (id: string, data: Partial<Mistake>) => void;
  deleteMistake: (id: string) => void;
  markMistakeMastered: (id: string) => void;
  
  addPractice: (practice: Omit<Practice, 'id' | 'completedAt'>) => void;
  
  addRecord: (record: Omit<LearningRecord, 'id'>) => void;
  
  getStudentMistakes: (studentId: string) => Mistake[];
  getStudentPractices: (studentId: string) => Practice[];
  getUnmasteredMistakes: (studentId: string) => Mistake[];
  getSubjectStats: (studentId: string) => Record<string, { total: number; mastered: number }>;
}

export const useAppStore = create<AppState>((set, get) => ({
  students: loadFromStorage<Student[]>(STORAGE_KEYS.STUDENTS, []),
  mistakes: loadFromStorage<Mistake[]>(STORAGE_KEYS.MISTAKES, []),
  practices: loadFromStorage<Practice[]>(STORAGE_KEYS.PRACTICES, []),
  records: loadFromStorage<LearningRecord[]>(STORAGE_KEYS.RECORDS, []),
  currentStudentId: null,

  addStudent: (studentData) => {
    const newStudent: Student = {
      ...studentData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const updated = [...state.students, newStudent];
      saveToStorage(STORAGE_KEYS.STUDENTS, updated);
      return { students: updated };
    });
  },

  updateStudent: (id, data) => {
    set((state) => {
      const updated = state.students.map((s) =>
        s.id === id ? { ...s, ...data } : s
      );
      saveToStorage(STORAGE_KEYS.STUDENTS, updated);
      return { students: updated };
    });
  },

  deleteStudent: (id) => {
    set((state) => {
      const updated = state.students.filter((s) => s.id !== id);
      saveToStorage(STORAGE_KEYS.STUDENTS, updated);
      return { students: updated, currentStudentId: state.currentStudentId === id ? null : state.currentStudentId };
    });
  },

  setCurrentStudent: (id) => set({ currentStudentId: id }),

  addMistake: (mistakeData) => {
    const newMistake: Mistake = {
      ...mistakeData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const updated = [...state.mistakes, newMistake];
      saveToStorage(STORAGE_KEYS.MISTAKES, updated);
      return { mistakes: updated };
    });
  },

  updateMistake: (id, data) => {
    set((state) => {
      const updated = state.mistakes.map((m) =>
        m.id === id ? { ...m, ...data } : m
      );
      saveToStorage(STORAGE_KEYS.MISTAKES, updated);
      return { mistakes: updated };
    });
  },

  deleteMistake: (id) => {
    set((state) => {
      const updated = state.mistakes.filter((m) => m.id !== id);
      saveToStorage(STORAGE_KEYS.MISTAKES, updated);
      return { mistakes: updated };
    });
  },

  markMistakeMastered: (id) => {
    set((state) => {
      const updated = state.mistakes.map((m) =>
        m.id === id ? { ...m, mastered: true, masteredAt: new Date().toISOString() } : m
      );
      saveToStorage(STORAGE_KEYS.MISTAKES, updated);
      return { mistakes: updated };
    });
  },

  addPractice: (practiceData) => {
    const newPractice: Practice = {
      ...practiceData,
      id: generateId(),
      completedAt: new Date().toISOString(),
    };
    set((state) => {
      const updated = [...state.practices, newPractice];
      saveToStorage(STORAGE_KEYS.PRACTICES, updated);
      return { practices: updated };
    });
  },

  addRecord: (recordData) => {
    const newRecord: LearningRecord = {
      ...recordData,
      id: generateId(),
    };
    set((state) => {
      const updated = [...state.records, newRecord];
      saveToStorage(STORAGE_KEYS.RECORDS, updated);
      return { records: updated };
    });
  },

  getStudentMistakes: (studentId) => get().mistakes.filter((m) => m.studentId === studentId),
  
  getStudentPractices: (studentId) => get().practices.filter((p) => p.studentId === studentId),
  
  getUnmasteredMistakes: (studentId) => 
    get().mistakes.filter((m) => m.studentId === studentId && !m.mastered),
  
  getSubjectStats: (studentId) => {
    const mistakes = get().getStudentMistakes(studentId);
    const stats: Record<string, { total: number; mastered: number }> = {};
    
    mistakes.forEach((m) => {
      if (!stats[m.subjectId]) {
        stats[m.subjectId] = { total: 0, mastered: 0 };
      }
      stats[m.subjectId].total++;
      if (m.mastered) {
        stats[m.subjectId].mastered++;
      }
    });
    
    return stats;
  },
}));
