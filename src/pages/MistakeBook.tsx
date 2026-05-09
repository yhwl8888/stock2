import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge, ErrorTypeBadge, MasteredBadge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { SUBJECTS_BY_GRADE, GRADE_OPTIONS, ERROR_TYPES } from '../utils/constants';
import { formatDate, getRelativeTime } from '../utils/helpers';
import { Search, Filter, BookOpen, Check, Trash2, MessageCircle, Plus } from 'lucide-react';

export default function MistakeBook() {
  const navigate = useNavigate();
  const { students, mistakes, currentStudentId, markMistakeMastered, deleteMistake } = useAppStore();
  
  const currentStudent = students.find(s => s.id === currentStudentId);
  const allMistakes = currentStudent 
    ? mistakes.filter(m => m.studentId === currentStudent.id)
    : mistakes;
  
  const [filter, setFilter] = useState<'all' | 'unmastered' | 'mastered'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [errorTypeFilter, setErrorTypeFilter] = useState<string>('all');
  const [selectedMistake, setSelectedMistake] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newMistake, setNewMistake] = useState({
    subjectId: '',
    question: '',
    answer: '',
    userAnswer: '',
    errorType: 'calculation' as 'calculation' | 'concept' | 'reading' | 'logic'
  });

  const subjects = currentStudent ? SUBJECTS_BY_GRADE[currentStudent.grade] : [];

  const filteredMistakes = allMistakes.filter(m => {
    if (filter === 'unmastered' && m.mastered) return false;
    if (filter === 'mastered' && !m.mastered) return false;
    if (subjectFilter !== 'all' && m.subjectId !== subjectFilter) return false;
    if (errorTypeFilter !== 'all' && m.errorType !== errorTypeFilter) return false;
    if (searchTerm && !m.question.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleAddMistake = () => {
    if (!newMistake.subjectId || !newMistake.question || !newMistake.answer || !currentStudent) return;
    
    useAppStore.getState().addMistake({
      ...newMistake,
      studentId: currentStudent.id,
      aiExplanation: '',
      mastered: false
    });
    
    setNewMistake({ subjectId: '', question: '', answer: '', userAnswer: '', errorType: 'calculation' });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">错题本</h2>
          <p className="text-gray-500 mt-1">
            共 {allMistakes.length} 道错题，{allMistakes.filter(m => !m.mastered).length} 道待解决
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)} disabled={!currentStudent}>
          <Plus className="w-4 h-4" />
          添加错题
        </Button>
      </div>

      {!currentStudent && students.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-yellow-800">
            请先在仪表盘选择一位学生，或前往学生管理添加学生
          </p>
        </div>
      )}

      <Card>
        <CardBody>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索错题内容..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
              >
                <option value="all">全部科目</option>
                {subjects.map(s => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
              
              <select
                value={errorTypeFilter}
                onChange={(e) => setErrorTypeFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
              >
                <option value="all">全部类型</option>
                {Object.entries(ERROR_TYPES).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            {[
              { key: 'all', label: '全部', count: allMistakes.length },
              { key: 'unmastered', label: '待解决', count: allMistakes.filter(m => !m.mastered).length },
              { key: 'mastered', label: '已掌握', count: allMistakes.filter(m => m.mastered).length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === tab.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </CardBody>
      </Card>

      {filteredMistakes.length === 0 ? (
        <Card>
          <CardBody className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              {searchTerm || filter !== 'all' || subjectFilter !== 'all' || errorTypeFilter !== 'all'
                ? '没有找到匹配的错题'
                : '还没有错题记录'}
            </h3>
            <p className="text-gray-400 mb-4">
              {searchTerm || filter !== 'all' || subjectFilter !== 'all' || errorTypeFilter !== 'all'
                ? '尝试调整筛选条件'
                : '开始添加第一道错题吧'}
            </p>
            {!searchTerm && filter === 'all' && subjectFilter === 'all' && errorTypeFilter === 'all' && (
              <Button onClick={() => setShowAddModal(true)} disabled={!currentStudent}>
                <Plus className="w-4 h-4" />
                添加错题
              </Button>
            )}
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredMistakes.map(mistake => {
            const subjectColor = subjects.find(s => s.name === mistake.subjectId)?.color || '#6B7280';
            
            return (
              <Card 
                key={mistake.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedMistake(mistake)}
              >
                <CardBody className="flex items-center gap-4">
                  <div 
                    className="w-1 h-16 rounded-full"
                    style={{ backgroundColor: subjectColor }}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge style={{ backgroundColor: subjectColor + '20', color: subjectColor }}>
                        {mistake.subjectId}
                      </Badge>
                      <ErrorTypeBadge type={mistake.errorType} />
                      <MasteredBadge mastered={mistake.mastered} />
                    </div>
                    <p className="text-gray-800 line-clamp-2">{mistake.question}</p>
                    <p className="text-sm text-gray-400 mt-1">{getRelativeTime(mistake.createdAt)}</p>
                  </div>

                  <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                    {!mistake.mastered && (
                      <button
                        onClick={() => markMistakeMastered(mistake.id)}
                        className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                        title="标记已掌握"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => navigate('/ai-tutor', { state: { mistake } })}
                      className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                      title="AI讲解"
                    >
                      <MessageCircle className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteMistake(mistake.id)}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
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
              <MasteredBadge mastered={selectedMistake.mastered} />
            </div>
            
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">题目</p>
              <p className="text-gray-800 font-medium whitespace-pre-line">{selectedMistake.question}</p>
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

            <div className="flex justify-between items-center pt-4 border-t">
              <p className="text-sm text-gray-400">添加于 {formatDate(selectedMistake.createdAt)}</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setSelectedMistake(null)}>
                  关闭
                </Button>
                <Button variant="secondary" onClick={() => { navigate('/ai-tutor', { state: { mistake: selectedMistake } }); setSelectedMistake(null); }}>
                  <MessageCircle className="w-4 h-4" />
                  AI讲解
                </Button>
                {!selectedMistake.mastered && (
                  <Button variant="success" onClick={() => { markMistakeMastered(selectedMistake.id); setSelectedMistake(null); }}>
                    <Check className="w-4 h-4" />
                    已掌握
                  </Button>
                )}
              </div>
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
