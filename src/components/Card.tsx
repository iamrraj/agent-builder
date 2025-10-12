import { ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

const Card = ({ className, children, onClick }: CardProps) => (
  <div
    onClick={onClick}
    className={clsx(
      'rounded-2xl border border-surface-border bg-surface-muted p-6 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl',
      onClick && 'cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

export default Card;
