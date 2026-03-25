export interface Student {
  id: string;
  name: string;
  birthDate: string;
  parentName: string;
  parentPhone: string;
  address: string;
  classId: string;
  status: 'active' | 'inactive';
  joinedDate: string;
  notes: string;
}

export interface Class {
  id: string;
  name: string;
  subject: string;
  schedule: string[]; // e.g., ["Monday 18:00", "Thursday 18:00"]
  feePerSession: number;
}

export interface Attendance {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  prepared: boolean; // Đã chuẩn bị đồ dùng/bài vở chưa
  notes: string;
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  type: 'classwork' | 'homework' | 'test';
  score: number;
  maxScore: number;
  comment: string;
}

export interface TuitionFee {
  id: string;
  studentId: string;
  month: string; // YYYY-MM
  amount: number;
  status: 'paid' | 'unpaid';
  paidDate?: string;
}

export interface AppData {
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
  academicRecords: AcademicRecord[];
  tuitionFees: TuitionFee[];
}
