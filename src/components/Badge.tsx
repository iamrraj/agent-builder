import { ReactNode } from 'react';
import clsx from 'clsx';

type BadgeTone = 'neutral' | 'success' | 'warning';

const toneStyles: Record<BadgeTone, string> = {
  neutral: 'bg-slate-800 text-slate-200 border border-surface-border',
  success: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/40',
  warning: 'bg-amber-500/10 text-amber-300 border border-amber-500/40',
};

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const Badge = ({ tone = 'neutral', children, className }: BadgeProps) => (
  <span className={clsx('inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide', toneStyles[tone], className)}>
    {children}
  </span>
);

export default Badge;
