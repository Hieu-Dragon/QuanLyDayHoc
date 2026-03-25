import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';
import { saveAs } from 'file-saver';
import { Student, Class, Attendance, AcademicRecord, TuitionFee } from '../types';

export const exportStudentReport = async (
  student: Student,
  studentClass: Class | undefined,
  attendance: Attendance[],
  records: AcademicRecord[],
  fees: TuitionFee[]
) => {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: `Báo Cáo Học Tập: ${student.name}`,
          heading: HeadingLevel.HEADING_1,
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Lớp: ", bold: true }),
            new TextRun(studentClass?.name || 'Không xác định'),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Phụ huynh: ", bold: true }),
            new TextRun(student.parentName),
            new TextRun({ text: ` (${student.parentPhone})` }),
          ],
        }),
        new Paragraph({ text: "", spacing: { after: 200 } }),
        
        new Paragraph({
          text: "1. Thống Kê Điểm Danh",
          heading: HeadingLevel.HEADING_2,
        }),
        new Paragraph({
          text: `Tổng số buổi: ${attendance.length}. Có mặt: ${attendance.filter(a => a.status === 'present').length}, Vắng: ${attendance.filter(a => a.status === 'absent').length}, Đi muộn: ${attendance.filter(a => a.status === 'late').length}.`,
        }),
        new Paragraph({ text: "", spacing: { after: 200 } }),

        new Paragraph({
          text: "2. Kết Quả Học Tập",
          heading: HeadingLevel.HEADING_2,
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ text: "Ngày" })] }),
                new TableCell({ children: [new Paragraph({ text: "Loại bài" })] }),
                new TableCell({ children: [new Paragraph({ text: "Điểm" })] }),
                new TableCell({ children: [new Paragraph({ text: "Nhận xét" })] }),
              ],
            }),
            ...records.map(record => new TableRow({
              children: [
                new TableCell({ children: [new Paragraph(record.date)] }),
                new TableCell({ children: [new Paragraph(record.type === 'test' ? 'Kiểm tra' : record.type === 'homework' ? 'Bài tập' : 'Tại lớp')] }),
                new TableCell({ children: [new Paragraph(`${record.score}/${record.maxScore}`)] }),
                new TableCell({ children: [new Paragraph(record.comment)] }),
              ]
            }))
          ],
        }),
        new Paragraph({ text: "", spacing: { after: 200 } }),

        new Paragraph({
          text: "3. Tình Trạng Học Phí",
          heading: HeadingLevel.HEADING_2,
        }),
        ...fees.map(fee => new Paragraph({
          text: `Tháng ${fee.month}: ${fee.amount.toLocaleString()} VNĐ - Trạng thái: ${fee.status === 'paid' ? 'Đã đóng' : 'Chưa đóng'}`
        })),
        new Paragraph({ text: "", spacing: { after: 400 } }),

        new Paragraph({
          text: `Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')}`,
          alignment: "right"
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Bao_Cao_${student.name.replace(/\s+/g, '_')}.docx`);
};
