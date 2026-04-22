import { cn } from '@/lib/utils';
import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs text-text-secondary font-medium uppercase tracking-wide">{label}</label>}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">{leftIcon}</div>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-text-muted',
            'focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:border-accent-primary/50',
            'transition-colors',
            leftIcon && 'pl-9',
            error && 'border-accent-danger/50',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-accent-danger">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
