import { useState } from 'react';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { X, FileText } from 'lucide-react';
import { Button, Input } from '../ui';
import { exportToPDF } from '../../lib/exportBiller';
import type { Shift, UserProfile } from '../../types';

dayjs.extend(isBetween);

interface Props {
  isOpen: boolean;
  onClose: () => void;
  allShifts: Shift[];
  profile: UserProfile | null;
}

export default function ExportPDFModal({ isOpen, onClose, allShifts, profile }: Props) {
  const [option, setOption] = useState<'today' | 'week' | 'month' | 'custom'>('month');
  const [startDate, setStartDate] = useState(dayjs().startOf('month').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(dayjs().endOf('month').format('YYYY-MM-DD'));

  if (!isOpen) return null;

  const handleExport = () => {
    if (!profile) {
      import('react-hot-toast').then(m => m.toast.error('Không tìm thấy hồ sơ người dùng!'));
      return;
    }

    const now = dayjs();
    let filteredShifts: Shift[] = [];
    let periodText = '';

    if (option === 'today') {
      filteredShifts = allShifts.filter(s => dayjs(s.startTime).isSame(now, 'day'));
      periodText = `Ngày ${now.format('DD/MM/YYYY')}`;
    } else if (option === 'week') {
      filteredShifts = allShifts.filter(s => dayjs(s.startTime).isAfter(now.subtract(7, 'day')));
      periodText = '7 ngày qua';
    } else if (option === 'month') {
      filteredShifts = allShifts.filter(s => dayjs(s.startTime).isSame(now, 'month'));
      periodText = `Tháng ${now.format('MM/YYYY')}`;
    } else if (option === 'custom') {
      const startObj = dayjs(startDate).startOf('day');
      const endObj = dayjs(endDate).endOf('day');
      
      if (startObj.isAfter(endObj)) {
        import('react-hot-toast').then(m => m.toast.error('Ngày bắt đầu không được lớn hơn ngày kết thúc!'));
        return;
      }
      
      filteredShifts = allShifts.filter(s => {
        const d = dayjs(s.startTime);
        return d.isAfter(startObj) && d.isBefore(endObj);
      });
      periodText = `Từ ${startObj.format('DD/MM')} đến ${endObj.format('DD/MM/YYYY')}`;
    }

    if (filteredShifts.length === 0) {
      import('react-hot-toast').then(m => m.toast.error('Không có ca làm nào trong khoảng thời gian này!'));
      return;
    }

    exportToPDF(filteredShifts, profile, periodText);
    
    // Đóng modal sau khi xuất xong
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm fade-in">
      <div className="w-full max-w-sm bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FileText size={18} className="text-primary" />
            Tùy chọn xuất PDF
          </h2>
          <button onClick={onClose} className="p-1 text-muted-foreground hover:bg-muted rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Khoảng thời gian</label>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant={option === 'today' ? 'default' : 'secondary'} 
                size="sm" 
                onClick={() => setOption('today')}
              >
                Hôm nay
              </Button>
              <Button 
                variant={option === 'week' ? 'default' : 'secondary'} 
                size="sm" 
                onClick={() => setOption('week')}
              >
                7 Ngày qua
              </Button>
              <Button 
                variant={option === 'month' ? 'default' : 'secondary'} 
                size="sm" 
                onClick={() => setOption('month')}
              >
                Tháng này
              </Button>
              <Button 
                variant={option === 'custom' ? 'default' : 'secondary'} 
                size="sm" 
                onClick={() => setOption('custom')}
              >
                Tùy chỉnh
              </Button>
            </div>
          </div>

          {option === 'custom' && (
            <div className="grid grid-cols-2 gap-3 pt-2 fade-in border-t border-border mt-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Từ ngày</label>
                <Input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Đến ngày</label>
                <Input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
            </div>
          )}

          <div className="pt-4">
            <Button className="w-full" onClick={handleExport}>
              Xuất Báo Cáo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
