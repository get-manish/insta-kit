import React from 'react';
import { X } from 'lucide-react';

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  disableClose?: boolean;
  fullScreen?: boolean;
}

export function Dialog({ isOpen, onClose, title, children, disableClose, fullScreen }: DialogProps) {
  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${fullScreen ? 'p-0' : 'p-4'}`}>
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity cursor-pointer"
        onClick={() => !disableClose && onClose()}
      />
      <div className={`${fullScreen ? 'w-full h-full max-w-none rounded-none bg-transparent flex flex-col justify-center items-center' : 'w-full max-w-sm rounded-[2rem] bg-zinc-950 border border-white/10'} shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200 pointer-events-none`}>
        <div className="pointer-events-auto w-full h-full flex flex-col items-center justify-center">
          {(title || (!disableClose && !fullScreen)) && (
            <div className="p-5 text-center border-b border-white/5 relative bg-zinc-900/50 w-full shrink-0">
              {title && <h3 className="font-semibold text-zinc-200">{title}</h3>}
              {!disableClose && !fullScreen && (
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

          {fullScreen && !disableClose && (
            <button
              onClick={onClose}
              className="absolute right-4 top-4 text-white/50 hover:text-white transition-colors flex items-center justify-center p-3 rounded-full hover:bg-white/10 cursor-pointer z-50 pointer-events-auto shadow-2xl bg-black/20 backdrop-blur-md"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className={`${fullScreen ? 'w-full h-full p-0 flex items-center justify-center relative' : 'p-8 flex flex-col items-center'}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
