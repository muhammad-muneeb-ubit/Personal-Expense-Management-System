import React from 'react';

/**
 * PocketWise Card Primitives
 * Clean surface cards with subtle borders (#e2e8f0) and restrained shadows.
 * Eliminates nested card-in-card clutter.
 */

export function Card({ children, className = '', as: Component = 'div', ...props }) {
  return (
    <Component
      className={`bg-white border border-slate-200/80 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', as: Component = 'h3', ...props }) {
  return (
    <Component
      className={`text-sm font-semibold text-slate-900 tracking-tight m-0 ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={`text-xs text-slate-500 m-0 mt-0.5 ${className}`.trim()} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={`p-5 ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={`px-5 py-3.5 bg-slate-50/50 border-t border-slate-100 rounded-b-xl flex items-center justify-between gap-3 text-xs text-slate-500 ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
