import clsx from 'clsx';
import { ERROR_TYPES } from '../../utils/constants';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  className?: string;
  style?: React.CSSProperties;
}

const variants = {
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export function Badge({ children, variant = 'default', size = 'sm', className, style }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full',
        sizes[size],
        variants[variant],
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}

interface ErrorTypeBadgeProps {
  type: 'calculation' | 'concept' | 'reading' | 'logic';
  className?: string;
}

export function ErrorTypeBadge({ type, className }: ErrorTypeBadgeProps) {
  const config = ERROR_TYPES[type];
  
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        className
      )}
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      {config.label}
    </span>
  );
}

interface MasteredBadgeProps {
  mastered: boolean;
  className?: string;
}

export function MasteredBadge({ mastered, className }: MasteredBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
        mastered ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700',
        className
      )}
    >
      {mastered ? '✓ 已掌握' : '⏳ 待巩固'}
    </span>
  );
}
