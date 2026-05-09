export const STORAGE_KEYS = {
  STUDENTS: 'study_assistant_students',
  MISTAKES: 'study_assistant_mistakes',
  PRACTICES: 'study_assistant_practices',
  RECORDS: 'study_assistant_records',
  SETTINGS: 'study_assistant_settings',
};

export const ERROR_TYPES = {
  calculation: { label: '计算错误', color: '#FF6B6B', bg: '#FFE5E5' },
  concept: { label: '概念不清', color: '#4ECDC4', bg: '#E5F9F8' },
  reading: { label: '审题问题', color: '#FFE66D', bg: '#FFF9E5' },
  logic: { label: '逻辑错误', color: '#9B59B6', bg: '#F3E5F5' },
};

export const SUBJECTS_BY_GRADE: Record<number, { name: string; color: string; icon: string }[]> = {
  1: [
    { name: '语文', color: '#FF6B6B', icon: 'book-open' },
    { name: '数学', color: '#4ECDC4', icon: 'calculator' },
  ],
  2: [
    { name: '语文', color: '#FF6B6B', icon: 'book-open' },
    { name: '数学', color: '#4ECDC4', icon: 'calculator' },
  ],
  3: [
    { name: '语文', color: '#FF6B6B', icon: 'book-open' },
    { name: '数学', color: '#4ECDC4', icon: 'calculator' },
    { name: '英语', color: '#45B7D1', icon: 'languages' },
  ],
  4: [
    { name: '语文', color: '#FF6B6B', icon: 'book-open' },
    { name: '数学', color: '#4ECDC4', icon: 'calculator' },
    { name: '英语', color: '#45B7D1', icon: 'languages' },
    { name: '科学', color: '#95E65F', icon: 'flask-conical' },
  ],
  5: [
    { name: '语文', color: '#FF6B6B', icon: 'book-open' },
    { name: '数学', color: '#4ECDC4', icon: 'calculator' },
    { name: '英语', color: '#45B7D1', icon: 'languages' },
    { name: '科学', color: '#95E65F', icon: 'flask-conical' },
    { name: '道德与法治', color: '#FFB347', icon: 'scale' },
  ],
  6: [
    { name: '语文', color: '#FF6B6B', icon: 'book-open' },
    { name: '数学', color: '#4ECDC4', icon: 'calculator' },
    { name: '英语', color: '#45B7D1', icon: 'languages' },
    { name: '科学', color: '#95E65F', icon: 'flask-conical' },
    { name: '道德与法治', color: '#FFB347', icon: 'scale' },
    { name: '艺术', color: '#DDA0DD', icon: 'palette' },
  ],
};

export const GRADE_OPTIONS = [
  { value: 1, label: '一年级' },
  { value: 2, label: '二年级' },
  { value: 3, label: '三年级' },
  { value: 4, label: '四年级' },
  { value: 5, label: '五年级' },
  { value: 6, label: '六年级' },
];

export const AVATARS = [
  '🧒', '👧', '👦', '🦸', '🧙', '🧚', '🦊', '🐼', '🦁', '🐨',
  '🌟', '🚀', '⚽', '🎨', '🎸', '💻', '🔬', '📚', '🎭', '🏆'
];
