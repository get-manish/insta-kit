import React, { InputHTMLAttributes, forwardRef } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", icon, ...props }, ref) => {
    return (
      <div className="group relative w-full">
        {icon && (
          <div className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-pink-500">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          className={`w-full rounded-xl border border-white/10 bg-black/40 py-3 ${icon ? "pl-12" : "pl-4"} pr-4 text-sm transition-all placeholder:text-zinc-600 focus:ring-2 focus:ring-pink-500/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
          {...props}
        />
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
