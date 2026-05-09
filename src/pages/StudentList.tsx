import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card, CardBody } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Modal } from '../components/shared/Modal';
import { Badge } from '../components/shared/Badge';
import { Plus, Edit2, Trash2, Users, BookOpen, GraduationCap } from 'lucide-react';
import { SUBJECTS_BY_GRADE, GRADE_OPTIONS, AVATARS } from '../utils/constants';
import { getRelativeTime } from '../utils/helpers';

export default function StudentList() {
  const navigate = useNavigate();
  const { students, addStudent, updateStudent, deleteStudent, setCurrentStudent, mistakes } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', grade: 1 as 1|2|3|4|5|6, avatar: '🧒' });
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!formData.name.trim()) return;
    
    if (editingStudent) {
      updateStudent(editingStudent.id, formData);
    } else {
      addStudent(formData);
    }
    
    setIsModalOpen(false);
    setEditingStudent(null);
    setFormData({ name: '', grade: 1, avatar: '🧒' });
  };

  const handleEdit = (student: any) => {
    setEditingStudent(student);
    setFormData({ name: student.name, grade: student.grade, avatar: student.avatar });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteStudent(id);
    setDeleteConfirmId(null);
  };

  const handleSelect = (student: any) => {
    setCurrentStudent(student.id);
    navigate('/');
  };

  const getStudentMistakeCount = (studentId: string) => {
    return mistakes.filter(m => m.studentId === studentId && !m.mastered).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">学生管理</h2>
          <p className="text-gray-500 mt-1">管理所有学生的信息</p>
        </div>
        <Button onClick={() => { setEditingStudent(null); setFormData({ name: '', grade: 1, avatar: '🧒' }); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4" />
          添加学生
        </Button>
      </div>

      {students.length === 0 ? (
        <Card>
          <CardBody className="text-center py-16">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="w-12 h-12 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">还没有添加学生</h3>
            <p className="text-gray-500 mb-6">点击上方按钮添加您的第一位学生，开始记录学习情况</p>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              立即添加
            </Button>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map(student => {
            const subjects = SUBJECTS_BY_GRADE[student.grade];
            const mistakeCount = getStudentMistakeCount(student.id);
            
            return (
              <Card key={student.id} className="overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-600" />
                <CardBody>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center text-3xl">
                        {student.avatar}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg">{student.name}</h3>
                        <p className="text-sm text-gray-500">{GRADE_OPTIONS.find(g => g.value === student.grade)?.label}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEdit(student)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4 text-gray-500" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(student.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <BookOpen className="w-4 h-4" />
                      <span>学习 {subjects?.length || 0} 门学科</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <GraduationCap className="w-4 h-4" />
                      <span>添加于 {getRelativeTime(student.createdAt)}</span>
                    </div>
                    {mistakeCount > 0 && (
                      <div className="flex items-center gap-2 text-sm text-orange-600">
                        <span className="w-2 h-2 bg-orange-500 rounded-full" />
                        <span>有 {mistakeCount} 道错题待解决</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {subjects?.map((s, idx) => (
                      <Badge key={idx} className="text-xs" style={{ backgroundColor: s.color + '20', color: s.color }}>
                        {s.name}
                      </Badge>
                    ))}
                  </div>

                  <Button onClick={() => handleSelect(student)} variant="secondary" className="w-full">
                    查看详情
                  </Button>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingStudent(null); }}
        title={editingStudent ? '编辑学生' : '添加学生'}
        size="md"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择头像</label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((avatar, idx) => (
                <button
                  key={idx}
                  onClick={() => setFormData({ ...formData, avatar })}
                  className={`w-12 h-12 text-2xl rounded-xl transition-all ${
                    formData.avatar === avatar 
                      ? 'bg-blue-100 ring-2 ring-blue-500 scale-110' 
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">学生姓名</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="请输入学生姓名"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">年级</label>
            <div className="grid grid-cols-3 gap-2">
              {GRADE_OPTIONS.map(option => (
                <button
                  key={option.value}
                  onClick={() => setFormData({ ...formData, grade: option.value as 1|2|3|4|5|6 })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    formData.grade === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => { setIsModalOpen(false); setEditingStudent(null); }}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={!formData.name.trim()}>
              {editingStudent ? '保存修改' : '添加学生'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="确认删除"
        size="sm"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-gray-600 mb-2">确定要删除这个学生吗？</p>
          <p className="text-sm text-gray-400">删除后，该学生的所有学习记录和错题都将被清除</p>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="secondary" onClick={() => setDeleteConfirmId(null)}>
            取消
          </Button>
          <Button variant="danger" onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}>
            确认删除
          </Button>
        </div>
      </Modal>
    </div>
  );
}
