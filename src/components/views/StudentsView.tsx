import React, { useState } from 'react';
import { Plus, ChevronRight, Download, Loader2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../lib/utils';
import { Student, Class, Attendance, AcademicRecord, TuitionFee } from '../../types';
import { exportStudentReport } from '../../lib/exportDocx';

interface StudentsViewProps {
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
  academicRecords: AcademicRecord[];
  tuitionFees: TuitionFee[];
}

export const StudentsView = ({ students, classes, attendance, academicRecords, tuitionFees }: StudentsViewProps) => {
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleExport = async (student: Student) => {
    setExportingId(student.id);
    try {
      const studentClass = classes.find(c => c.id === student.classId);
      const studentAttendance = attendance.filter(a => a.studentId === student.id);
      const studentRecords = academicRecords.filter(r => r.studentId === student.id);
      const studentFees = tuitionFees.filter(f => f.studentId === student.id);
      
      await exportStudentReport(student, studentClass, studentAttendance, studentRecords, studentFees);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Xuất file thất bại. Vui lòng thử lại.");
    } finally {
      setExportingId(null);
    }
  };

  return (
    <Card title="Danh sách học sinh" action={
    <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
      <Plus size={16} />
      Thêm học sinh
    </button>
  }>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="pb-4 font-semibold text-slate-600">Họ tên</th>
            <th className="pb-4 font-semibold text-slate-600">Lớp</th>
            <th className="pb-4 font-semibold text-slate-600">Phụ huynh</th>
            <th className="pb-4 font-semibold text-slate-600">Số điện thoại</th>
            <th className="pb-4 font-semibold text-slate-600">Trạng thái</th>
            <th className="pb-4 font-semibold text-slate-600"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {students.map(student => (
            <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="py-4 font-medium text-slate-800">{student.name}</td>
              <td className="py-4 text-slate-600">{classes.find(c => c.id === student.classId)?.name}</td>
              <td className="py-4 text-slate-600">{student.parentName}</td>
              <td className="py-4 text-slate-600">{student.parentPhone}</td>
              <td className="py-4">
                <span className={cn(
                  "px-2 py-1 rounded-full text-xs font-medium",
                  student.status === 'active' ? "bg-success/10 text-success" : "bg-slate-100 text-slate-500"
                )}>
                  {student.status === 'active' ? 'Đang học' : 'Nghỉ học'}
                </span>
              </td>
              <td className="py-4 text-right flex justify-end gap-2">
                <button 
                  onClick={() => handleExport(student)}
                  disabled={exportingId === student.id}
                  title="Xuất Báo Cáo DOCX"
                  className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all disabled:opacity-50"
                >
                  {exportingId === student.id ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                </button>
                <button className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all">
                  <ChevronRight size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
  );
};
