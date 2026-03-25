import React from 'react';
import { format } from 'date-fns';
import { FileText } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../lib/utils';
import { Student, Class, Attendance } from '../../types';

interface AttendanceViewProps {
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
}

export const AttendanceView = ({ students, classes, attendance }: AttendanceViewProps) => (
  <Card title="Điểm danh & Chuẩn bị" subtitle={format(new Date(), 'dd/MM/yyyy')}>
    <div className="space-y-4">
      {students.map(student => {
        const todayAttendance = attendance.find(a => a.studentId === student.id && a.date === format(new Date(), 'yyyy-MM-dd'));
        return (
          <div key={student.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-primary/20 transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                {student.name.charAt(0)}
              </div>
              <div>
                <h5 className="font-semibold text-slate-800">{student.name}</h5>
                <p className="text-xs text-slate-500">{classes.find(c => c.id === student.classId)?.name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Đồ dùng:</span>
                <button 
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                    todayAttendance?.prepared ? "bg-success text-white" : "bg-slate-100 text-slate-400"
                  )}
                >
                  <FileText size={16} />
                </button>
              </div>
              
              <div className="flex bg-slate-100 p-1 rounded-lg">
                {['present', 'late', 'absent'].map((status) => (
                  <button
                    key={status}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-medium transition-all",
                      todayAttendance?.status === status 
                        ? status === 'present' ? "bg-success text-white shadow-sm" :
                          status === 'late' ? "bg-warning text-white shadow-sm" :
                          "bg-error text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    {status === 'present' ? 'Có mặt' : status === 'late' ? 'Muộn' : 'Vắng'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </Card>
);
