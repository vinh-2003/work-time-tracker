import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';
import type { Shift, UserProfile } from '../types';
import { formatCurrency } from './utils';
import { robotoBase64 } from './fonts/Roboto-Regular';

export const exportToPDF = async (shifts: Shift[], profile: UserProfile, periodText: string) => {
  try {
    const doc = new jsPDF('p', 'pt', 'a4');
    
    // Add Font for Vietnamese support
    doc.addFileToVFS('Roboto-Regular.ttf', robotoBase64);
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
    doc.setFont('Roboto');

    // Title
    doc.setFontSize(22);
    doc.text('BẢNG KÊ THU NHẬP', 40, 50);

    // Profile info
    doc.setFontSize(11);
    doc.text(`Họ tên: ${profile.name}`, 40, 85);
    doc.text(`STK Ngân hàng: ${profile.bankInfo || 'Chưa cung cấp'}`, 40, 105);
    doc.text(`Kỳ công: ${periodText}`, 40, 125);

    // Summary
    const totalShifts = shifts.length;
    let totalMinutes = 0;
    let totalIncome = 0;
    
    shifts.forEach(shift => {
      totalMinutes += shift.durationMinutes;
      totalIncome += shift.totalAmount;
    });
    
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    doc.text(`Tổng số ca: ${totalShifts} ca`, 350, 85);
    doc.text(`Tổng thời gian: ${hours} giờ ${minutes} phút`, 350, 105);
    
    doc.setFontSize(13);
    doc.setTextColor(220, 38, 38); // Red for total amount
    doc.text(`TỔNG TIỀN: ${formatCurrency(totalIncome)} VNĐ`, 350, 125);
    doc.setTextColor(0, 0, 0); // Reset

    // Table Data
    const tableColumn = ["Ngày", "Bắt đầu", "Kết thúc", "Thời lượng", "Đơn giá", "Thành tiền", "Ghi chú"];
    const tableRows: any[][] = [];

    shifts.forEach(shift => {
      const sDate = dayjs(shift.startTime);
      const eDate = shift.endTime ? dayjs(shift.endTime) : dayjs();
      
      tableRows.push([
        sDate.format('DD/MM'),
        sDate.format('HH:mm'),
        eDate.format('HH:mm'),
        `${Math.floor(shift.durationMinutes / 60)}h ${shift.durationMinutes % 60}m`,
        formatCurrency(shift.rate),
        formatCurrency(shift.totalAmount),
        shift.note || ''
      ]);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 155,
      styles: { font: 'Roboto', fontStyle: 'normal' },
      headStyles: { fillColor: [15, 23, 42] }, // Tailwind slate-900
    });

    const blob = doc.output('blob');
    const file = new File([blob], `Bang_Ke_Thu_Nhap_${dayjs().format('YYYYMMDD')}.pdf`, { type: 'application/pdf' });

    // Share logic
    let isShared = false;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Bảng kê thu nhập',
          text: `Gửi bảng kê thu nhập - ${periodText}`
        });
        isShared = true;
      } catch (e) {
        console.warn('Share API failed, falling back to download', e);
      }
    }

    if (!isShared) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Lỗi khi xuất PDF:', error);
    import('react-hot-toast').then(m => m.toast.error('Có lỗi xảy ra khi tạo PDF!'));
  }
};
