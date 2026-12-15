import React from 'react';

/**
 * PocketWise Badge Primitive
 * Subtle semantic tags with muted pastel backgrounds and deep legible text.
 * No saturated neon glow or oversized pills.
 */
const BADGE_VARIANTS = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200/80',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  expense: 'bg-rose-50 text-rose-800 border-rose-200/80',
  warning: 'bg-amber-50 text-amber-800 border-amber-200/80',
  info: 'bg-blue-50 text-blue-800 border-blue-200/80',
  purple: 'bg-purple-50 text-purple-800 border-purple-200/80',
};

const BADGE_SIZES = {
  sm: 'px-1.5 py-0.5 text-[10px] leading-tight',
  md: 'px-2 py-0.5 text-xs',
};

export function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  dot = false,
  ...props
}) {
  const variantClass = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;
  const sizeClass = BADGE_SIZES[size] || BADGE_SIZES.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium border rounded-md whitespace-nowrap select-none ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            variant === 'success'
              ? 'bg-emerald-500'
              : variant === 'expense'
                ? 'bg-rose-500'
                : variant === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-slate-400'
          }`}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
