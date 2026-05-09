import { Menu } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface HeaderProps {
  onMenuClick: () => void;
  title: string;
}

export function Header({ onMenuClick, title }: HeaderProps) {
  const { students, currentStudentId } = useAppStore();
  const currentStudent = students.find(s => s.id === currentStudentId);
  
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center justify-between px-4 lg:px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-xl lg:text-2xl font-bold text-gray-800">{title}</h1>
        </div>
        
        <div className="flex items-center gap-3">
          {currentStudent && (
            <div className="hidden sm:flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-full">
              <span className="text-lg">{currentStudent.avatar}</span>
              <span className="text-sm font-medium text-blue-700">{currentStudent.name}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
