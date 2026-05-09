import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge, ErrorTypeBadge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { ProgressRing } from '../components/charts/ProgressRing';
import { SUBJECTS_BY_GRADE, GRADE_OPTIONS, ERROR_TYPES } from '../utils/constants';
import { formatDate, getWeekDays } from '../utils/helpers';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, BookOpen, Plus, Check, MessageCircle, Trash2 } from 'lucide-react';

export default function StudentDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { students, mistakes, practices, markMistakeMastered, deleteMistake, updateMistake } = useAppStore();
  
  const student = students.find(s => s.id === id);
  const [selectedMistake, setSelectedMistake] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [newMistake, setNewMistake] = useState({
    subjectId: '',
    question: '',
    answer: '',
    userAnswer: '',
    errorType: 'calculation' as 'calculation' | 'concept' | 'reading' | 'logic'
  });

  if (!student) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">学生不存在</p>
        <Button onClick={() => navigate('/students')} className="mt-4">
          <ArrowLeft className="w-4 h-4" />
          返回学生列表
        </Button>
      </div>
    );
  }

  const subjects = SUBJECTS_BY_GRADE[student.grade];
  const studentMistakes = mistakes.filter(m => m.studentId === student.id);
  const studentPractices = practices.filter(p => p.studentId === student.id);
  
  const subjectStats = subjects.map(s => {
    const subjectMistakes = studentMistakes.filter(m => m.subjectId === s.name);
    const mastered = subjectMistakes.filter(m => m.mastered).length;
    return { ...s, total: subjectMistakes.length, mastered };
  });

  const unmasteredMistakes = studentMistakes.filter(m => !m.mastered);

  const weekData = getWeekDays().map((day, idx) => {
    const dayPractices = studentPractices.filter(p => {
      const practiceDate = new Date(p.completedAt).toLocaleDateString('zh-CN');
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - (6 - idx));
      return practiceDate === targetDate.toLocaleDateString('zh-CN');
    });
    const dayMistakes = studentMistakes.filter(m => {
      const mistakeDate = new Date(m.createdAt).toLocaleDateString('zh-CN');
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - (6 - idx));
      return mistakeDate === targetDate.toLocaleDateString('zh-CN');
    });
    return {
      day,
      练习: dayPractices.length,
      错题: dayMistakes.length
    };
  });

  const handleAddMistake = () => {
    if (!newMistake.subjectId || !newMistake.question || !newMistake.answer) return;
    
    useAppStore.getState().addMistake({
      ...newMistake,
      studentId: student.id,
      aiExplanation: '',
      mastered: false
    });
    
    setNewMistake({ subjectId: '', question: '', answer: '', userAnswer: '', errorType: 'calculation' });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/students')}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center text-4xl">
            {student.avatar}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{student.name}</h1>
            <p className="text-gray-500">{GRADE_OPTIONS.find(g => g.value === student.grade)?.label}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardBody>
              <h2 className="text-lg font-bold text-gray-800 mb-6">学科掌握情况</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {subjectStats.map((subject, idx) => {
                  const progress = subject.total > 0 ? (subject.mastered / subject.total) * 100 : 100;
                  return (
                    <div key={idx} className="text-center">
                      <ProgressRing
                        progress={progress}
                        size={80}
                        strokeWidth={8}
                        color={subject.color}
                      />
                      <p className="mt-3 font-bold text-gray-800">{subject.name}</p>
                      <p className="text-sm text-gray-500">
                        {subject.total > 0 ? `${subject.mastered}/${subject.total} 已掌握` : '暂无错题'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-800">本周学习趋势</h2>
                <Badge variant="info">{getWeekDays().length}天数据</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weekData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} />
                    <Tooltip />
                    <Line type="monotone" dataKey="练习" stroke="#4A90D9" strokeWidth={2} dot={{ fill: '#4A90D9' }} />
                    <Line type="monotone" dataKey="错题" stroke="#FF6B6B" strokeWidth={2} dot={{ fill: '#FF6B6B' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardBody>
              <h2 className="text-lg font-bold text-gray-800 mb-4">学习统计</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-xl">
                  <span className="text-gray-600">总错题数</span>
                  <span className="text-xl font-bold text-blue-600">{studentMistakes.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl">
                  <span className="text-gray-600">已掌握</span>
                  <span className="text-xl font-bold text-green-600">{studentMistakes.filter(m => m.mastered).length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-xl">
                  <span className="text-gray-600">待解决</span>
                  <span className="text-xl font-bold text-orange-600">{unmasteredMistakes.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-xl">
                  <span className="text-gray-600">练习次数</span>
                  <span className="text-xl font-bold text-purple-600">{studentPractices.length}</span>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h2 className="text-lg font-bold text-gray-800 mb-4">快速操作</h2>
              <div className="space-y-3">
                <Button onClick={() => setShowAddModal(true)} variant="primary" className="w-full">
                  <Plus className="w-4 h-4" />
                  添加错题
                </Button>
                <Button onClick={() => navigate('/ai-tutor')} variant="secondary" className="w-full">
                  <MessageCircle className="w-4 h-4" />
                  AI讲解
                </Button>
                <Button onClick={() => navigate('/mistakes')} variant="ghost" className="w-full">
                  <BookOpen className="w-4 h-4" />
                  查看全部错题
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {unmasteredMistakes.length > 0 && (
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold text-gray-800 mb-4">待解决错题</h2>
            <div className="space-y-3">
              {unmasteredMistakes.slice(0, 5).map(mistake => (
                <div key={mistake.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="text-xs" style={{ backgroundColor: subjects.find(s => s.name === mistake.subjectId)?.color + '20', color: subjects.find(s => s.name === mistake.subjectId)?.color }}>
                        {mistake.subjectId}
                      </Badge>
                      <ErrorTypeBadge type={mistake.errorType} />
                    </div>
                    <p className="text-gray-700 line-clamp-1">{mistake.question}</p>
                    <p className="text-sm text-gray-400 mt-1">添加于 {formatDate(mistake.createdAt)}</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => markMistakeMastered(mistake.id)}
                      className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                      title="标记已掌握"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSelectedMistake(mistake)}
                      className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                      title="查看详情"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {unmasteredMistakes.length > 5 && (
              <button
                onClick={() => navigate('/mistakes')}
                className="w-full mt-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                查看全部 {unmasteredMistakes.length} 道错题 →
              </button>
            )}
          </CardBody>
        </Card>
      )}

      <Modal
        isOpen={!!selectedMistake}
        onClose={() => setSelectedMistake(null)}
        title="错题详情"
        size="lg"
      >
        {selectedMistake && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Badge style={{ backgroundColor: subjects.find(s => s.name === selectedMistake.subjectId)?.color + '20', color: subjects.find(s => s.name === selectedMistake.subjectId)?.color }}>
                {selectedMistake.subjectId}
              </Badge>
              <ErrorTypeBadge type={selectedMistake.errorType} />
            </div>
            
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">题目</p>
              <p className="text-gray-800 font-medium">{selectedMistake.question}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-red-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">学生答案</p>
                <p className="text-red-600 font-medium">{selectedMistake.userAnswer || '未记录'}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">正确答案</p>
                <p className="text-green-600 font-medium">{selectedMistake.answer}</p>
              </div>
            </div>

            {selectedMistake.aiExplanation && (
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-2">AI讲解</p>
                <p className="text-gray-800 whitespace-pre-line">{selectedMistake.aiExplanation}</p>
              </div>
            )}
            
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setSelectedMistake(null)}>
                关闭
              </Button>
              {!selectedMistake.mastered && (
                <Button variant="success" onClick={() => { markMistakeMastered(selectedMistake.id); setSelectedMistake(null); }}>
                  <Check className="w-4 h-4" />
                  标记已掌握
                </Button>
              )}
              <Button variant="danger" onClick={() => { deleteMistake(selectedMistake.id); setSelectedMistake(null); }}>
                <Trash2 className="w-4 h-4" />
                删除
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="添加错题"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">科目</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setNewMistake({ ...newMistake, subjectId: s.name })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    newMistake.subjectId === s.name
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={newMistake.subjectId === s.name ? { backgroundColor: s.color } : {}}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">题目内容</label>
            <textarea
              value={newMistake.question}
              onChange={(e) => setNewMistake({ ...newMistake, question: e.target.value })}
              placeholder="请输入错题内容..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">学生答案</label>
              <input
                type="text"
                value={newMistake.userAnswer}
                onChange={(e) => setNewMistake({ ...newMistake, userAnswer: e.target.value })}
                placeholder="学生写的答案"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">正确答案</label>
              <input
                type="text"
                value={newMistake.answer}
                onChange={(e) => setNewMistake({ ...newMistake, answer: e.target.value })}
                placeholder="正确的答案"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">错误类型</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(ERROR_TYPES).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setNewMistake({ ...newMistake, errorType: key as any })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    newMistake.errorType === key
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={newMistake.errorType === key ? { backgroundColor: config.color } : {}}
                >
                  {config.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              取消
            </Button>
            <Button onClick={handleAddMistake} disabled={!newMistake.subjectId || !newMistake.question || !newMistake.answer}>
              添加错题
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
