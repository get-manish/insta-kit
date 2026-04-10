import React from 'react';
import { X } from 'lucide-react';

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  disableClose?: boolean;
}

export function Dialog({ isOpen, onClose, title, children, disableClose }: DialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={() => !disableClose && onClose()}
      />
      <div className="bg-zinc-950 border border-white/10 w-full max-w-sm rounded-[2rem] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {(title || !disableClose) && (
          <div className="p-5 text-center border-b border-white/5 relative bg-zinc-900/50">
            {title && <h3 className="font-semibold text-zinc-200">{title}</h3>}
            {!disableClose && (
              <div className="absolute right-5 top-1/2 -translate-y-1/2">
                <button 
                  onClick={onClose} 
                  className="text-zinc-500 hover:text-white transition-colors flex items-center justify-center p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}
        <div className="p-8 flex flex-col items-center">
          {children}
        </div>
      </div>
    </div>
  );
}
