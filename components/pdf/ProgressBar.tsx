'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProgressBarProps {
  progress?: number;
  message: string;
  subMessage?: string;
}

export function ProgressBar({ progress, message, subMessage }: ProgressBarProps) {
  return (
    <div className="w-full max-w-md mx-auto p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl text-center space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-center gap-2 text-rose-400">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
        <span className="font-semibold text-sm sm:text-base text-white">{message}</span>
      </div>

      <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden relative">
        {progress !== undefined ? (
          <div
            className="bg-gradient-to-r from-indigo-500 via-rose-500 to-emerald-400 h-full rounded-full transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        ) : (
          <div className="bg-gradient-to-r from-rose-500 to-indigo-500 h-full rounded-full w-2/3 animate-pulse" />
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
        <span>{subMessage || (progress !== undefined ? `${progress}% uploaded` : 'Please wait...')}</span>
        {progress !== undefined && <span className="font-bold text-white">{progress}%</span>}
      </div>
    </div>
  );
}
