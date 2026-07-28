import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { X } from 'lucide-react';
import { useShifts } from '../../hooks/useShifts';
import { Button, Input } from '../ui';
import { formatCurrency } from '../../lib/utils';
import type { Shift } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  shift: Shift | null;
}

export default function EditShiftModal({ isOpen, onClose, shift }: Props) {
  const { updateShift, allShifts } = useShifts('all');
  
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [rate, setRate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (shift && isOpen) {
      const sStart = dayjs(shift.startTime);
      const sEnd = shift.endTime ? dayjs(shift.endTime) : dayjs();
      
      setDate(sStart.format('YYYY-MM-DD'));
      setStartTime(sStart.format('HH:mm'));
      setEndTime(sEnd.format('HH:mm'));
      setRate(shift.rate.toString());
      setNote(shift.note || '');
      setError('');
    }
  }, [shift, isOpen]);

  if (!isOpen || !shift) return null;

  const adjustTime = (minutes: number, field: 'start' | 'end') => {
    if (field === 'start') {
      const current = dayjs(`${date} ${startTime}`);
      setStartTime(current.add(minutes, 'minute').format('HH:mm'));
    } else {
      const current = dayjs(`${date} ${endTime}`);
      setEndTime(current.add(minutes, 'minute').format('HH:mm'));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!shift.id) return;
    
    const startObj = dayjs(`${date} ${startTime}`);
    let endObj = dayjs(`${date} ${endTime}`);
    
    if (endObj.isBefore(startObj)) {
      endObj = endObj.add(1, 'day');
    }

    const durationMs = endObj.valueOf() - startObj.valueOf();
    if (durationMs <= 0) {
      setError('Khoảng thời gian không hợp lệ.');
      return;
    }
    if (durationMs > 24 * 60 * 60 * 1000) {
      setError('Một ca làm không thể vượt quá 24 giờ.');
      return;
    }

    // Check overlap
    const newStart = startObj.valueOf();
    const newEnd = endObj.valueOf();

    if (newStart > Date.now() || newEnd > Date.now()) {
      setError('Không thể lưu ca làm việc ở tương lai.');
      return;
    }
    
    const hasOverlap = allShifts.some(existing => {
      if (existing.id === shift.id) return false;
      const exStart = existing.startTime;
      const exEnd = existing.endTime || Date.now();
      return (newStart < exEnd) && (newEnd > exStart);
    });

    if (hasOverlap) {
      setError('Khoảng thời gian này bị trùng lặp với một ca làm khác!');
      return;
    }

    const durationMinutes = Math.floor(durationMs / 60000);
    const numericRate = Number(rate) || 0;
    const totalAmount = (durationMinutes / 60) * numericRate;

    await updateShift(shift.id, {
      startTime: startObj.valueOf(),
      endTime: endObj.valueOf(),
      durationMinutes,
      rate: numericRate,
      totalAmount,
      note
    });

    import('react-hot-toast').then(m => m.toast.success('Cập nhật ca làm thành công!'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm fade-in">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Sửa ca làm việc</h2>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:bg-muted rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSave} className="p-4 space-y-4">
          {error && (
            <div className="p-2 bg-destructive/15 text-destructive text-sm font-medium rounded-md">
              {error}
            </div>
          )}
          <div className="space-y-1">
            <label className="text-sm font-medium">Ngày làm việc</label>
            <Input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Giờ bắt đầu</label>
              <Input 
                type="time" 
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
              <div className="flex gap-1 mt-1">
                <Button type="button" variant="secondary" size="sm" onClick={() => adjustTime(-15, 'start')} className="flex-1 text-xs px-0 h-7">-15p</Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => adjustTime(15, 'start')} className="flex-1 text-xs px-0 h-7">+15p</Button>
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="text-sm font-medium">Giờ kết thúc</label>
              <Input 
                type="time" 
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
              <div className="flex gap-1 mt-1">
                <Button type="button" variant="secondary" size="sm" onClick={() => adjustTime(-15, 'end')} className="flex-1 text-xs px-0 h-7">-15p</Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => adjustTime(15, 'end')} className="flex-1 text-xs px-0 h-7">+15p</Button>
              </div>
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-sm font-medium">Đơn giá / giờ</label>
            <Input 
              type="text"
              inputMode="numeric"
              value={rate ? formatCurrency(rate) : ''}
              onChange={(e) => setRate(e.target.value.replace(/\D/g, ''))}
              required
            />
          </div>
          
          <div className="space-y-1">
            <label className="text-sm font-medium">Ghi chú (Tuỳ chọn)</label>
            <Input 
              type="text" 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Làm thêm dự án A"
            />
          </div>
          
          <div className="pt-2">
            <Button type="submit" className="w-full">
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
