import React from 'react';

/**
 * PocketWise EmptyState Primitive
 * Restrained empty state without cartoon illustrations or AI cheerleader copy.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`py-12 px-6 flex flex-col items-center justify-center text-center max-w-sm mx-auto ${className}`.trim()}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mb-3 border border-slate-200/60">
          <Icon className="w-5 h-5" />
        </div>
      )}
      {title && (
        <h4 className="text-sm font-semibold text-slate-800 m-0 tracking-tight">
          {title}
        </h4>
      )}
      {description && (
        <p className="text-xs text-slate-500 mt-1 mb-0 leading-relaxed max-w-xs">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
