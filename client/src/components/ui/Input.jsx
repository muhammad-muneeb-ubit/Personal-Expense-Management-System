import React, { forwardRef } from 'react';

/**
 * PocketWise Input & Form Control Primitives
 * Clean hairline border (#cbd5e1 / #e2e8f0), no neon focus glows.
 */

export const Input = forwardRef(function Input(
  { className = '', type = 'text', error = false, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      type={type}
      className={`w-full h-9.5 px-3 text-xs bg-white text-slate-900 border rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${
        error
          ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-500/10'
          : 'border-slate-200 hover:border-slate-300'
      } ${className}`.trim()}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select(
  { className = '', error = false, children, ...props },
  ref
) {
  return (
    <select
      ref={ref}
      className={`w-full h-9.5 px-3 text-xs bg-white text-slate-900 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer ${
        error
          ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-500/10'
          : 'border-slate-200 hover:border-slate-300'
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea(
  { className = '', rows = 3, error = false, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={`w-full p-3 text-xs bg-white text-slate-900 border rounded-lg transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed resize-y ${
        error
          ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-500/10'
          : 'border-slate-200 hover:border-slate-300'
      } ${className}`.trim()}
      {...props}
    />
  );
});

export function FormField({ label, hint, error, children, required, className = '' }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <span className="text-xs font-medium text-slate-700 flex items-center gap-1">
          {label}
          {required && <span className="text-rose-500">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="text-[11px] text-slate-500 leading-tight">{hint}</span>}
      {error && <span className="text-[11px] text-rose-600 font-medium leading-tight">{error}</span>}
    </label>
  );
}

export default Input;
