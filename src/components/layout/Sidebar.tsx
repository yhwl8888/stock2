import { LayoutDashboard, BookOpen, GraduationCap, MessageCircle, Dumbbell, BarChart3, Users, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import clsx from 'clsx';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: '仪表盘' },
  { path: '/students', icon: Users, label: '学生管理' },
  { path: '/mistakes', icon: BookOpen, label: '错题本' },
  { path: '/ai-tutor', icon: MessageCircle, label: 'AI伴侣' },
  { path: '/practice', icon: Dumbbell, label: '练习中心' },
  { path: '/reports', icon: BarChart3, label: '学习报告' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { students, mistakes } = useAppStore();
  
  const totalUnmastered = mistakes.filter(m => !m.mastered).length;
  
  return (
    <>
      <div 
        className={clsx(
          "fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      
      <aside className={clsx(
        "fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-blue-600 to-blue-800 text-white z-50 lg:z-30 transition-transform duration-300",
        "lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-8 h-8" />
            <div>
              <h1 className="font-bold text-lg">学习小助手</h1>
              <p className="text-xs text-blue-200">陪伴孩子成长</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const showBadge = item.path === '/mistakes' && totalUnmastered > 0;
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={clsx(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  isActive 
                    ? "bg-white text-blue-600 shadow-lg" 
                    : "hover:bg-white/10"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
                {showBadge && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                    {totalUnmastered}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-sm text-blue-200 mb-2">当前学生</p>
            <p className="font-medium">
              {students.length > 0 
                ? `${students.length} 位学生` 
                : '暂无学生'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
