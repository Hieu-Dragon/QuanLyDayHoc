import React from 'react';
import { cn } from '../../lib/utils';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  trend?: string;
}

export const StatCard = ({ label, value, icon: Icon, color, trend }: StatCardProps) => (
  <Card className="flex items-center gap-4">
    <div className={cn("p-3 rounded-xl text-white", color)}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <div className="flex items-baseline gap-2">
        <h4 className="text-2xl font-bold text-slate-800">{value}</h4>
        {trend && <span className="text-xs font-medium text-success">{trend}</span>}
      </div>
    </div>
  </Card>
);
