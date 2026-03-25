import { AppData } from './types';

export const MOCK_DATA: AppData = {
  classes: [
    { id: 'c1', name: 'Toán 9A', subject: 'Toán', schedule: ['Thứ 2 18:00', 'Thứ 5 18:00'], feePerSession: 150000 },
    { id: 'c2', name: 'Văn 9B', subject: 'Ngữ Văn', schedule: ['Thứ 3 17:30', 'Thứ 6 17:30'], feePerSession: 120000 },
  ],
  students: [
    { id: 's1', name: 'Nguyễn Văn An', birthDate: '2010-05-15', parentName: 'Nguyễn Văn Bình', parentPhone: '0901234567', address: '123 Lê Lợi, Quận 1', classId: 'c1', status: 'active', joinedDate: '2023-09-01', notes: 'Học khá, cần tập trung hơn phần hình học.' },
    { id: 's2', name: 'Trần Thị Bích', birthDate: '2010-08-20', parentName: 'Trần Văn Cường', parentPhone: '0912345678', address: '456 Nguyễn Huệ, Quận 1', classId: 'c1', status: 'active', joinedDate: '2023-09-05', notes: 'Chăm chỉ, chuẩn bị bài tốt.' },
    { id: 's3', name: 'Lê Hoàng Long', birthDate: '2010-03-10', parentName: 'Lê Thị Dung', parentPhone: '0923456789', address: '789 CMT8, Quận 3', classId: 'c2', status: 'active', joinedDate: '2023-09-10', notes: 'Có năng khiếu viết lách.' },
  ],
  attendance: [
    { id: 'a1', studentId: 's1', classId: 'c1', date: '2024-03-18', status: 'present', prepared: true, notes: '' },
    { id: 'a2', studentId: 's2', classId: 'c1', date: '2024-03-18', status: 'present', prepared: true, notes: '' },
    { id: 'a3', studentId: 's1', classId: 'c1', date: '2024-03-21', status: 'late', prepared: false, notes: 'Quên mang sách bài tập' },
    { id: 'a4', studentId: 's2', classId: 'c1', date: '2024-03-21', status: 'present', prepared: true, notes: '' },
  ],
  academicRecords: [
    { id: 'r1', studentId: 's1', classId: 'c1', date: '2024-03-15', type: 'test', score: 8.5, maxScore: 10, comment: 'Làm bài tốt phần đại số' },
    { id: 'r2', studentId: 's2', classId: 'c1', date: '2024-03-15', type: 'test', score: 9.0, maxScore: 10, comment: 'Rất tốt' },
    { id: 'r3', studentId: 's1', classId: 'c1', date: '2024-03-20', type: 'homework', score: 7.0, maxScore: 10, comment: 'Cần trình bày sạch sẽ hơn' },
  ],
  tuitionFees: [
    { id: 'f1', studentId: 's1', month: '2024-03', amount: 1200000, status: 'paid', paidDate: '2024-03-05' },
    { id: 'f2', studentId: 's2', month: '2024-03', amount: 1200000, status: 'unpaid' },
  ]
};
