import { ButtonHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

const baseStyles =
  'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

const variants = {
  primary: 'bg-sky-500 text-white hover:bg-sky-400 focus-visible:outline-sky-300',
  secondary:
    'bg-surface-muted text-slate-200 hover:bg-surface focus-visible:outline-slate-400 border border-surface-border',
  ghost: 'bg-transparent text-slate-200 hover:bg-surface-muted focus-visible:outline-slate-300',
  destructive: 'bg-rose-500 text-white hover:bg-rose-400 focus-visible:outline-rose-300',
} as const;

type ButtonVariant = keyof typeof variants;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ variant = 'primary', className, ...props }, ref) => (
  <button ref={ref} className={clsx(baseStyles, variants[variant], className)} {...props} />
));

Button.displayName = 'Button';

export default Button;
