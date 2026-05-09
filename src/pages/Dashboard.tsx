import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { ProgressRing } from '../components/charts/ProgressRing';
import { Users, BookOpen, Target, TrendingUp, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SUBJECTS_BY_GRADE, GRADE_OPTIONS } from '../utils/constants';
import { getRelativeTime } from '../utils/helpers';

export default function Dashboard() {
  const navigate = useNavigate();
  const { students, mistakes, practices, currentStudentId, setCurrentStudent } = useAppStore();
  
  const currentStudent = students.find(s => s.id === currentStudentId);
  
  const totalMistakes = currentStudent ? mistakes.filter(m => m.studentId === currentStudent.id).length : 0;
  const unmasteredMistakes = currentStudent ? mistakes.filter(m => m.studentId === currentStudent.id && !m.mastered).length : 0;
  const totalPractices = currentStudent ? practices.filter(p => p.studentId === currentStudent.id).length : 0;
  const masteredMistakes = currentStudent ? mistakes.filter(m => m.studentId === currentStudent.id && m.mastered).length : 0;
  
  const subjects = currentStudent ? SUBJECTS_BY_GRADE[currentStudent.grade] : [];
  const mistakeStats = subjects.map(s => {
    const subjectMistakes = currentStudent ? mistakes.filter(m => m.studentId === currentStudent.id && m.subjectId === s.name) : [];
    const mastered = subjectMistakes.filter(m => m.mastered).length;
    return { ...s, total: subjectMistakes.length, mastered };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-blue-100 text-sm">学生数量</p>
              <p className="text-2xl font-bold">{students.length}</p>
            </div>
          </CardBody>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-orange-100 text-sm">未解决错题</p>
              <p className="text-2xl font-bold">{unmasteredMistakes}</p>
            </div>
          </CardBody>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <p className="text-green-100 text-sm">已掌握</p>
              <p className="text-2xl font-bold">{masteredMistakes}</p>
            </div>
          </CardBody>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-purple-100 text-sm">完成练习</p>
              <p className="text-2xl font-bold">{totalPractices}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardBody>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800">学习概览</h2>
              <Badge variant={currentStudent ? 'success' : 'warning'}>
                {currentStudent ? GRADE_OPTIONS.find(g => g.value === currentStudent.grade)?.label : '请选择学生'}
              </Badge>
            </div>
            
            {currentStudent ? (
              <div className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center text-4xl">
                    {currentStudent.avatar}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{currentStudent.name}</h3>
                    <p className="text-gray-500">{GRADE_OPTIONS.find(g => g.value === currentStudent.grade)?.label}</p>
                    <p className="text-sm text-gray-400">添加于 {getRelativeTime(currentStudent.createdAt)}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <p className="text-2xl font-bold text-blue-600">{totalMistakes}</p>
                    <p className="text-sm text-gray-500">总错题数</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <p className="text-2xl font-bold text-orange-600">{unmasteredMistakes}</p>
                    <p className="text-sm text-gray-500">待解决</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <p className="text-2xl font-bold text-green-600">{masteredMistakes}</p>
                    <p className="text-sm text-gray-500">已掌握</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <p className="text-2xl font-bold text-purple-600">{totalPractices}</p>
                    <p className="text-sm text-gray-500">练习次数</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate('/ai-tutor')}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    AI讲解
                  </button>
                  <button
                    onClick={() => navigate('/mistakes')}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-xl hover:bg-orange-200 transition-colors"
                  >
                    <AlertCircle className="w-4 h-4" />
                    查看错题
                  </button>
                  <button
                    onClick={() => navigate('/practice')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-colors"
                  >
                    <Target className="w-4 h-4" />
                    开始练习
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-600 mb-2">还没有添加学生</h3>
                <p className="text-gray-400 mb-4">点击下方按钮添加您的第一位学生</p>
                <button
                  onClick={() => navigate('/students')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                >
                  添加学生
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h2 className="text-lg font-bold text-gray-800 mb-4">选择学生</h2>
            <div className="space-y-3">
              {students.length === 0 ? (
                <p className="text-gray-400 text-center py-4">暂无学生</p>
              ) : (
                students.map(student => (
                  <button
                    key={student.id}
                    onClick={() => setCurrentStudent(student.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                      currentStudentId === student.id 
                        ? 'bg-blue-50 border-2 border-blue-500' 
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <span className="text-2xl">{student.avatar}</span>
                    <div className="text-left flex-1">
                      <p className="font-medium text-gray-800">{student.name}</p>
                      <p className="text-sm text-gray-500">
                        {GRADE_OPTIONS.find(g => g.value === student.grade)?.label}
                      </p>
                    </div>
                    {currentStudentId === student.id && (
                      <Badge variant="info" size="sm">当前</Badge>
                    )}
                  </button>
                ))
              )}
            </div>
            <button
              onClick={() => navigate('/students')}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors"
            >
              <Users className="w-4 h-4" />
              管理学生
            </button>
          </CardBody>
        </Card>
      </div>

      {currentStudent && subjects.length > 0 && (
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold text-gray-800 mb-6">学科掌握情况</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {mistakeStats.map((subject, idx) => {
                const progress = subject.total > 0 ? (subject.mastered / subject.total) * 100 : 100;
                return (
                  <div key={idx} className="text-center">
                    <ProgressRing
                      progress={progress}
                      size={70}
                      strokeWidth={6}
                      color={subject.color}
                    />
                    <p className="mt-2 font-medium text-gray-800 text-sm">{subject.name}</p>
                    <p className="text-xs text-gray-400">
                      {subject.total > 0 ? `${subject.mastered}/${subject.total}` : '无错题'}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
