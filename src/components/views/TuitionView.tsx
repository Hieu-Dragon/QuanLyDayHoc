import React from 'react';
import { CreditCard, Bell } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../lib/utils';
import { Student, TuitionFee } from '../../types';

interface TuitionViewProps {
  students: Student[];
  tuitionFees: TuitionFee[];
}

export const TuitionView = ({ students, tuitionFees }: TuitionViewProps) => (
  <Card title="Quản lý học phí" subtitle="Tháng 03/2024">
    <div className="space-y-4">
      {students.map(student => {
        const fee = tuitionFees.find(f => f.studentId === student.id && f.month === '2024-03');
        return (
          <div key={student.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-white font-bold",
                fee?.status === 'paid' ? "bg-success" : "bg-error"
              )}>
                <CreditCard size={18} />
              </div>
              <div>
                <h5 className="font-semibold text-slate-800">{student.name}</h5>
                <p className="text-xs text-slate-500">{fee?.amount.toLocaleString()} VNĐ</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {fee?.status === 'paid' ? (
                <div className="text-right">
                  <span className="text-xs text-success font-medium block">Đã đóng</span>
                  <span className="text-[10px] text-slate-400">{fee.paidDate}</span>
                </div>
              ) : (
                <button className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors">
                  Xác nhận đóng
                </button>
              )}
              <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                <Bell size={18} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  </Card>
);
