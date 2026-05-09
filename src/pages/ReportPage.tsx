import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { ProgressRing } from '../components/charts/ProgressRing';
import { SUBJECTS_BY_GRADE, GRADE_OPTIONS } from '../utils/constants';
import { formatDate, getWeekDays } from '../utils/helpers';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Target, BookOpen, Clock, Calendar, Award } from 'lucide-react';

export default function ReportPage() {
  const { students, currentStudentId, mistakes, practices } = useAppStore();
  
  const currentStudent = students.find(s => s.id === currentStudentId);
  const studentMistakes = currentStudent ? mistakes.filter(m => m.studentId === currentStudent.id) : [];
  const studentPractices = currentStudent ? practices.filter(p => p.studentId === currentStudent.id) : [];
  
  const subjects = currentStudent ? SUBJECTS_BY_GRADE[currentStudent.grade] : [];
  
  const totalMistakes = studentMistakes.length;
  const masteredMistakes = studentMistakes.filter(m => m.mastered).length;
  const unmasteredMistakes = studentMistakes.filter(m => !m.mastered).length;
  
  const errorTypeData = Object.entries(
    studentMistakes.reduce((acc, m) => {
      acc[m.errorType] = (acc[m.errorType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({
    name: name === 'calculation' ? '计算错误' : name === 'concept' ? '概念不清' : name === 'reading' ? '审题问题' : '逻辑错误',
    value
  }));

  const weeklyData = getWeekDays().map((day, idx) => {
    const dayPractices = studentPractices.filter(p => {
      const d = new Date(p.completedAt);
      const target = new Date();
      target.setDate(target.getDate() - (6 - idx));
      return d.toDateString() === target.toDateString();
    });
    const dayMistakes = studentMistakes.filter(m => {
      const d = new Date(m.createdAt);
      const target = new Date();
      target.setDate(target.getDate() - (6 - idx));
      return d.toDateString() === target.toDateString();
    });
    const correct = dayPractices.reduce((acc, p) => acc + p.correctCount, 0);
    const total = dayPractices.reduce((acc, p) => acc + p.totalCount, 0);
    return {
      day,
      练习: dayPractices.length,
      正确率: total > 0 ? Math.round(correct / total * 100) : 0,
      新错题: dayMistakes.length
    };
  });

  const subjectMastery = subjects.map(s => {
    const subjectMistakes = studentMistakes.filter(m => m.subjectId === s.name);
    const mastered = subjectMistakes.filter(m => m.mastered).length;
    return {
      name: s.name,
      掌握度: subjectMistakes.length > 0 ? Math.round(mastered / subjectMistakes.length * 100) : 100,
      color: s.color
    };
  });

  const recentImprovement = (() => {
    if (studentPractices.length < 2) return null;
    const recent = studentPractices.slice(-5);
    const older = studentPractices.slice(-10, -5);
    
    if (older.length === 0) return null;
    
    const recentRate = recent.reduce((acc, p) => acc + p.correctCount / p.totalCount, 0) / recent.length * 100;
    const olderRate = older.reduce((acc, p) => acc + p.correctCount / p.totalCount, 0) / older.length * 100;
    
    return Math.round(recentRate - olderRate);
  })();

  if (!currentStudent) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Calendar className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">暂无学习报告</h3>
        <p className="text-gray-500">请先选择一位学生，开始记录学习数据</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">学习报告</h2>
          <p className="text-gray-500 mt-1">
            {currentStudent.avatar} {currentStudent.name} 的学习情况分析
          </p>
        </div>
        <Badge variant="info" size="md">{GRADE_OPTIONS.find(g => g.value === currentStudent.grade)?.label}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-blue-100 text-sm">累计错题</p>
              <p className="text-2xl font-bold">{totalMistakes}</p>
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
        
        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-orange-100 text-sm">待解决</p>
              <p className="text-2xl font-bold">{unmasteredMistakes}</p>
            </div>
          </CardBody>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardBody className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-purple-100 text-sm">进步趋势</p>
              <p className="text-2xl font-bold">
                {recentImprovement !== null ? (recentImprovement > 0 ? `+${recentImprovement}%` : `${recentImprovement}%`) : '-'}
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardBody>
            <h3 className="text-lg font-bold text-gray-800 mb-4">本周学习数据</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
                  <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={12} />
                  <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" fontSize={12} />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="练习" stroke="#4A90D9" strokeWidth={2} dot={{ fill: '#4A90D9' }} />
                  <Line yAxisId="right" type="monotone" dataKey="正确率" stroke="#4CAF50" strokeWidth={2} dot={{ fill: '#4CAF50' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h3 className="text-lg font-bold text-gray-800 mb-4">错题类型分布</h3>
            {errorTypeData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={errorTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {errorTypeData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={['#FF6B6B', '#4ECDC4', '#FFE66D', '#9B59B6'][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <p className="text-gray-400">暂无错题数据</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody>
          <h3 className="text-lg font-bold text-gray-800 mb-6">学科掌握情况</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {subjectMastery.map((subject, idx) => (
              <div key={idx} className="text-center">
                <ProgressRing
                  progress={subject.掌握度}
                  size={80}
                  strokeWidth={8}
                  color={subject.color}
                />
                <p className="mt-3 font-bold text-gray-800">{subject.name}</p>
                <p className="text-sm text-gray-500">
                  {studentMistakes.filter(m => m.subjectId === subject.name).length > 0
                    ? `${studentMistakes.filter(m => m.subjectId === subject.name && m.mastered).length}/${studentMistakes.filter(m => m.subjectId === subject.name).length}`
                    : '无错题'}
                </p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardBody>
            <h3 className="text-lg font-bold text-gray-800 mb-4">最近表现</h3>
            {studentPractices.length === 0 ? (
              <p className="text-gray-400 text-center py-8">暂无练习记录</p>
            ) : (
              <div className="space-y-3">
                {studentPractices.slice(-5).reverse().map((practice, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-800">{practice.title}</p>
                      <p className="text-sm text-gray-400">{formatDate(practice.completedAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${practice.correctCount / practice.totalCount >= 0.7 ? 'text-green-600' : 'text-orange-600'}`}>
                        {Math.round(practice.correctCount / practice.totalCount * 100)}%
                      </p>
                      <p className="text-sm text-gray-400">{practice.correctCount}/{practice.totalCount}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h3 className="text-lg font-bold text-gray-800 mb-4">学习建议</h3>
            <div className="space-y-4">
              {unmasteredMistakes > 0 ? (
                <>
                  <div className="p-4 bg-orange-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="w-5 h-5 text-orange-600" />
                      <span className="font-medium text-orange-800">近期目标</span>
                    </div>
                    <p className="text-orange-700">
                      还有 {unmasteredMistakes} 道错题需要攻克，建议每天复习2-3道
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-800">提升建议</span>
                    </div>
                    <p className="text-blue-700">
                      {recentImprovement !== null && recentImprovement > 0
                        ? `继续保持！最近正确率提升了${recentImprovement}%，做得很好！`
                        : '坚持练习，注意总结错题原因，一定能进步！'}
                    </p>
                  </div>
                </>
              ) : (
                <div className="p-6 bg-green-50 rounded-xl text-center">
                  <span className="text-4xl mb-3 block">🎉</span>
                  <p className="font-medium text-green-800">太棒了！</p>
                  <p className="text-green-700 mt-1">所有错题都已掌握，继续保持！</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
