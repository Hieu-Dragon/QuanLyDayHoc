import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  key?: React.Key;
}

export const Card = ({ children, className, title, subtitle, action }: CardProps) => (
  <div className={cn("bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden", className)}>
    {(title || action) && (
      <div className="px-6 py-4 border-b border-slate-50 flex justify-between items-center">
        <div>
          {title && <h3 className="text-lg font-semibold text-slate-800">{title}</h3>}
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="p-6">{children}</div>
  </div>
);
