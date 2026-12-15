import React from 'react';

/**
 * PocketWise Button Primitive
 * Grounded slate design system: no floating saturated gradients, no rounded-full pills.
 *
 * Variants:
 * - primary: Deep navy (#1E3A5F / #162C48)
 * - secondary: Clean white surface with subtle hairline slate-200 border
 * - outline: Subtle border, transparent background, clean hover
 * - ghost: Plain text/icon button with hover background
 * - danger: Muted crimson action for destructive operations
 *
 * Sizes:
 * - sm: 32px height, 12px text, compact padding
 * - md: 38px height, 13px text, default button size
 * - lg: 44px height, 14px text, prominent actions
 */
const VARIANTS = {
  primary:
    'bg-[#1E3A5F] text-white border-transparent hover:bg-[#162C48] active:bg-[#102035] shadow-xs focus-visible:ring-[#1E3A5F]/25',
  secondary:
    'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 active:bg-slate-100 shadow-2xs focus-visible:ring-slate-400/20',
  outline:
    'bg-transparent text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 active:bg-slate-100 focus-visible:ring-slate-400/20',
  ghost:
    'bg-transparent text-slate-600 border-transparent hover:bg-slate-100/80 hover:text-slate-900 active:bg-slate-200/60 focus-visible:ring-slate-400/20',
  danger:
    'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 active:bg-rose-200/70 focus-visible:ring-rose-500/20',
};

const SIZES = {
  sm: 'h-8 px-2.5 text-xs gap-1.5 rounded-lg',
  md: 'h-9.5 px-3.5 text-xs font-semibold gap-2 rounded-lg',
  lg: 'h-11 px-4 text-sm font-semibold gap-2.5 rounded-lg',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  icon: Icon,
  ...props
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium border transition-colors select-none focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {Icon && <Icon className="shrink-0 w-4 h-4" />}
      {children}
    </button>
  );
}

export default Button;
