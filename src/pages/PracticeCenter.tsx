import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { SUBJECTS_BY_GRADE, ERROR_TYPES } from '../utils/constants';
import { formatDate } from '../utils/helpers';
import { Target, Plus, CheckCircle, XCircle, Clock, TrendingUp, BookOpen } from 'lucide-react';

const PRACTICE_QUESTIONS: Record<string, { question: string; answer: string }[]> = {
  calculation: [
    { question: '56 + 37 = ?', answer: '93' },
    { question: '124 - 58 = ?', answer: '66' },
    { question: '15 × 7 = ?', answer: '105' },
    { question: '96 ÷ 8 = ?', answer: '12' },
    { question: '23 + 45 - 18 = ?', answer: '50' },
    { question: '12 × 6 ÷ 4 = ?', answer: '18' },
  ],
  concept: [
    { question: '什么是奇数？举例说明。', answer: '不能被2整除的数，如1、3、5、7、9' },
    { question: '什么是面积？请用自己的话说。', answer: '物体表面或平面图形所占空间的大小' },
    { question: '什么是分数？举一个例子。', answer: '把一个整体平均分成若干份，取其中的一份或几份，如1/2' },
  ],
  reading: [
    { question: '小明有12颗糖，给了小红5颗，又买了8颗，现在有几颗？', answer: '15' },
    { question: '找出"不正确"这个关键词在题目中的作用。', answer: '表示要选择与题目意思相反的选项' },
  ],
  logic: [
    { question: '如果 A > B，B > C，那么 A 和 C 谁大？', answer: 'A > C' },
    { question: '计算 2 + 3 × 4，第一步算什么？', answer: '先算乘法 3 × 4 = 12' },
  ],
};

export default function PracticeCenter() {
  const navigate = useNavigate();
  const { students, currentStudentId, mistakes, practices, addPractice, updateMistake } = useAppStore();
  
  const currentStudent = students.find(s => s.id === currentStudentId);
  const allPractices = currentStudent ? practices.filter(p => p.studentId === currentStudent.id) : [];
  
  const [showPracticeModal, setShowPracticeModal] = useState(false);
  const [currentPractice, setCurrentPractice] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [selectedErrorType, setSelectedErrorType] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');

  const subjects = currentStudent ? SUBJECTS_BY_GRADE[currentStudent.grade] : [];
  
  const studentMistakes = currentStudent ? mistakes.filter(m => m.studentId === currentStudent.id) : [];
  const unmasteredMistakes = studentMistakes.filter(m => !m.mastered);
  
  const weakSubjects = subjects.map(s => {
    const subjectMistakes = unmasteredMistakes.filter(m => m.subjectId === s.name);
    return { ...s, count: subjectMistakes.length };
  }).filter(s => s.count > 0).sort((a, b) => b.count - a.count);

  const recommendedPractice = (() => {
    if (selectedErrorType !== 'all') {
      const questions = PRACTICE_QUESTIONS[selectedErrorType] || [];
      return {
        title: `${ERROR_TYPES[selectedErrorType as keyof typeof ERROR_TYPES]?.label || '综合'}练习`,
        questions: questions.slice(0, 5),
        type: selectedErrorType
      };
    }
    
    if (unmasteredMistakes.length > 0) {
      const errorTypeCounts = unmasteredMistakes.reduce((acc, m) => {
        acc[m.errorType] = (acc[m.errorType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const topType = Object.entries(errorTypeCounts).sort((a, b) => b[1] - a[1])[0];
      if (topType) {
        const questions = PRACTICE_QUESTIONS[topType[0]] || [];
        return {
          title: `针对练习：${ERROR_TYPES[topType[0] as keyof typeof ERROR_TYPES]?.label || '综合'}`,
          questions: questions.slice(0, 5),
          type: topType[0]
        };
      }
    }
    
    return {
      title: '综合练习',
      questions: PRACTICE_QUESTIONS.calculation.slice(0, 5),
      type: 'calculation'
    };
  })();

  const startPractice = (practice?: any) => {
    const practiceData = practice || recommendedPractice;
    setCurrentPractice(practiceData);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setShowResult(false);
    setShowPracticeModal(true);
  };

  const handleAnswer = (answer: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < currentPractice.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const submitPractice = () => {
    if (!currentPractice || !currentStudent) return;
    
    let correctCount = 0;
    currentPractice.questions.forEach((q: any, idx: number) => {
      if (userAnswers[idx]?.trim().toLowerCase() === q.answer.toLowerCase()) {
        correctCount++;
      }
    });

    addPractice({
      studentId: currentStudent.id,
      subjectId: '综合',
      title: currentPractice.title,
      questions: currentPractice.questions.map((q: any, idx: number) => ({
        question: q.question,
        answer: q.answer,
        userAnswer: userAnswers[idx] || '',
        correct: userAnswers[idx]?.trim().toLowerCase() === q.answer.toLowerCase()
      })),
      correctCount,
      totalCount: currentPractice.questions.length
    });

    setShowResult(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">练习中心</h2>
          <p className="text-gray-500 mt-1">
            已完成 {allPractices.length} 次练习，继续加油！
          </p>
        </div>
        <Button onClick={() => startPractice()} disabled={!currentStudent}>
          <Plus className="w-4 h-4" />
          开始练习
        </Button>
      </div>

      {!currentStudent && students.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-yellow-800">请先在仪表盘选择一位学生</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <Target className="w-5 h-5 text-orange-500" />
                  推荐练习
                </h3>
                <Badge variant="warning">基于错题分析</Badge>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl mb-4">
                <p className="font-medium text-gray-800 mb-2">{recommendedPractice.title}</p>
                <p className="text-sm text-gray-500">
                  共 {recommendedPractice.questions.length} 道题 · 
                  预计用时 {recommendedPractice.questions.length * 2} 分钟
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <select
                  value={selectedErrorType}
                  onChange={(e) => setSelectedErrorType(e.target.value)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="all">全部类型</option>
                  {Object.entries(ERROR_TYPES).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="all">全部科目</option>
                  {subjects.map(s => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <Button onClick={() => startPractice()} className="w-full" disabled={!currentStudent}>
                <Target className="w-4 h-4" />
                开始推荐练习
              </Button>
            </CardBody>
          </Card>

          {weakSubjects.length > 0 && (
            <Card>
              <CardBody>
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-red-500" />
                  薄弱科目
                </h3>
                <div className="space-y-3">
                  {weakSubjects.map((subject, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: subject.color }}
                        >
                          {subject.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{subject.name}</p>
                          <p className="text-sm text-gray-500">{subject.count} 道待解决错题</p>
                        </div>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => {}}>
                        针对性练习
                      </Button>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardBody>
              <h3 className="font-bold text-gray-800 mb-4">练习统计</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">总练习次数</span>
                  <span className="text-xl font-bold text-blue-600">{allPractices.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">本周练习</span>
                  <span className="text-xl font-bold text-green-600">
                    {allPractices.filter(p => {
                      const practiceDate = new Date(p.completedAt);
                      const now = new Date();
                      const weekAgo = new Date(now.setDate(now.getDate() - 7));
                      return practiceDate >= weekAgo;
                    }).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">平均正确率</span>
                  <span className="text-xl font-bold text-purple-600">
                    {allPractices.length > 0
                      ? Math.round(allPractices.reduce((acc, p) => acc + (p.correctCount / p.totalCount), 0) / allPractices.length * 100)
                      : 0}%
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h3 className="font-bold text-gray-800 mb-4">最近练习</h3>
              {allPractices.length === 0 ? (
                <p className="text-gray-400 text-center py-4">还没有练习记录</p>
              ) : (
                <div className="space-y-3">
                  {allPractices.slice(-5).reverse().map((practice) => (
                    <div key={practice.id} className="p-3 bg-gray-50 rounded-xl">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-gray-800 text-sm">{practice.title}</p>
                        <Badge 
                          variant={practice.correctCount / practice.totalCount >= 0.7 ? 'success' : 'warning'}
                          size="sm"
                        >
                          {Math.round(practice.correctCount / practice.totalCount * 100)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-400">
                        {practice.correctCount}/{practice.totalCount} 正确 · {formatDate(practice.completedAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showPracticeModal}
        onClose={() => { setShowPracticeModal(false); setCurrentPractice(null); }}
        title={showResult ? '练习结果' : currentPractice?.title || '练习'}
        size="lg"
      >
        {!showResult && currentPractice && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                题目 {currentQuestionIndex + 1} / {currentPractice.questions.length}
              </span>
              <div className="flex gap-1">
                {currentPractice.questions.map((_: any, idx: number) => (
                  <div
                    key={idx}
                    className={`w-3 h-3 rounded-full ${
                      idx === currentQuestionIndex 
                        ? 'bg-blue-500' 
                        : userAnswers[idx]
                        ? 'bg-green-500'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="p-6 bg-gray-50 rounded-xl">
              <p className="text-lg font-medium text-gray-800">
                {currentPractice.questions[currentQuestionIndex].question}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">你的答案</label>
              <input
                type="text"
                value={userAnswers[currentQuestionIndex] || ''}
                onChange={(e) => handleAnswer(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && currentQuestionIndex < currentPractice.questions.length - 1 && nextQuestion()}
                placeholder="输入你的答案..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-lg"
              />
            </div>

            <div className="flex justify-between pt-4 border-t">
              <Button variant="secondary" onClick={prevQuestion} disabled={currentQuestionIndex === 0}>
                上一题
              </Button>
              {currentQuestionIndex < currentPractice.questions.length - 1 ? (
                <Button onClick={nextQuestion}>
                  下一题
                </Button>
              ) : (
                <Button onClick={submitPractice} disabled={userAnswers.filter(Boolean).length < currentPractice.questions.length}>
                  提交答案
                </Button>
              )}
            </div>
          </div>
        )}

        {showResult && currentPractice && (
          <div className="space-y-6">
            <div className="text-center py-8">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
                userAnswers.filter((a, i) => a?.trim().toLowerCase() === currentPractice.questions[i].answer.toLowerCase()).length >= currentPractice.questions.length * 0.7
                  ? 'bg-green-100'
                  : 'bg-orange-100'
              }`}>
                <span className="text-4xl">
                  {userAnswers.filter((a, i) => a?.trim().toLowerCase() === currentPractice.questions[i].answer.toLowerCase()).length >= currentPractice.questions.length * 0.7 ? '🎉' : '💪'}
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-800 mb-2">
                {userAnswers.filter((a, i) => a?.trim().toLowerCase() === currentPractice.questions[i].answer.toLowerCase()).length} / {currentPractice.questions.length}
              </p>
              <p className="text-gray-500">
                正确率 {Math.round(userAnswers.filter((a, i) => a?.trim().toLowerCase() === currentPractice.questions[i].answer.toLowerCase()).length / currentPractice.questions.length * 100)}%
              </p>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto">
              {currentPractice.questions.map((q: any, idx: number) => {
                const isCorrect = userAnswers[idx]?.trim().toLowerCase() === q.answer.toLowerCase();
                return (
                  <div key={idx} className={`p-4 rounded-xl ${isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-medium text-gray-800 text-sm mb-1">第{idx + 1}题: {q.question}</p>
                        <p className="text-sm">
                          <span className="text-gray-500">你的答案：</span>
                          <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>{userAnswers[idx] || '(未作答)'}</span>
                        </p>
                        {!isCorrect && (
                          <p className="text-sm">
                            <span className="text-gray-500">正确答案：</span>
                            <span className="text-green-600">{q.answer}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => { setShowPracticeModal(false); setCurrentPractice(null); }}>
                完成
              </Button>
              <Button onClick={() => { setShowResult(false); startPractice(); }}>
                再练一次
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
