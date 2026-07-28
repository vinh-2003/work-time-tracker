import type { Shift, UserProfile } from '../db/database';
import { formatCurrency } from '../lib/utils';

export const exportToZalo = async (shifts: Shift[], profile: UserProfile, periodText: string) => {
  const totalShifts = shifts.length;
  
  let totalMinutes = 0;
  let totalIncome = 0;
  
  shifts.forEach(shift => {
    totalMinutes += shift.durationMinutes;
    totalIncome += shift.totalAmount;
  });
  
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  const text = `📝 BẢNG KÊ CÔNG LÀM VIỆC
👤 Họ tên: ${profile.name}
💳 STK: ${profile.bankInfo || 'Chưa cung cấp'}
📅 Kỳ công: ${periodText}
-------------------------------------------
• Tổng số ca: ${totalShifts} ca
• Tổng thời gian: ${hours} giờ ${minutes} phút
💰 TỔNG TIỀN: ${formatCurrency(totalIncome)} VNĐ
-------------------------------------------`;

  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      alert('Đã sao chép bảng kê vào khay nhớ tạm! Mở Zalo để dán và gửi.');
    } else {
      // Fallback to Zalo scheme if clipboard not available
      window.location.href = `zalo://share?text=${encodeURIComponent(text)}`;
    }
  } catch (err) {
    console.error('Failed to copy', err);
    window.location.href = `zalo://share?text=${encodeURIComponent(text)}`;
  }
};
