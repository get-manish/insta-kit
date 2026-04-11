import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'gradient';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', isLoading, children, disabled, ...props }, ref) => {

    let variantStyles = '';

    if (variant === 'gradient') {
      variantStyles = 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.5)] border-0';
    } else if (variant === 'primary') {
      variantStyles = 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-[0_0_20px_rgba(37,99,235,0.2)] border-0';
    } else if (variant === 'secondary') {
      variantStyles = 'bg-white/10 hover:bg-white/20 text-white border border-white/5 disabled:hover:bg-white/10';
    }

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={`group relative flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-all overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantStyles} ${className}`}
        {...props}
      >
        {variant === 'gradient' && (
          <div className="absolute inset-0 w-full h-full bg-white/20 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"></div>
        )}
        <span className="relative z-10 flex items-center gap-2">
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {children}
        </span>
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button };
