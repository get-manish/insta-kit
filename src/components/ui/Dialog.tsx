import React from "react";
import { X } from "lucide-react";

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  disableClose?: boolean;
  fullScreen?: boolean;
}

export function Dialog({
  isOpen,
  onClose,
  title,
  children,
  disableClose,
  fullScreen,
}: DialogProps) {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${fullScreen ? "p-0" : "p-4"}`}
    >
      <div
        className="absolute inset-0 cursor-pointer bg-black/80 backdrop-blur-md transition-opacity"
        onClick={() => !disableClose && onClose()}
      />
      <div
        className={`${fullScreen ? "flex h-full w-full max-w-none flex-col items-center justify-center rounded-none bg-transparent" : "w-full max-w-sm rounded-[2rem] border border-white/10 bg-zinc-950"} animate-in fade-in zoom-in-95 pointer-events-none relative z-10 overflow-hidden shadow-2xl duration-200`}
      >
        <div className="pointer-events-auto flex h-full w-full flex-col items-center justify-center">
          {(title || (!disableClose && !fullScreen)) && (
            <div className="relative w-full shrink-0 border-b border-white/5 bg-zinc-900/50 p-5 text-center">
              {title && <h3 className="font-semibold text-zinc-200">{title}</h3>}
              {!disableClose && !fullScreen && (
                <div className="absolute top-1/2 right-5 -translate-y-1/2">
                  <button
                    onClick={onClose}
                    className="flex cursor-pointer items-center justify-center rounded-full p-1.5 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {fullScreen && !disableClose && (
            <button
              onClick={onClose}
              className="pointer-events-auto absolute top-4 right-4 z-50 flex cursor-pointer items-center justify-center rounded-full bg-black/20 p-3 text-white/50 shadow-2xl backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          )}
          <div
            className={`${fullScreen ? "relative flex h-full w-full items-center justify-center p-0" : "flex flex-col items-center p-8"}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
