import { useState } from 'react';
import dayjs from 'dayjs';
import { Calendar, Clock, DollarSign, Share2, Trash2, Edit2 } from 'lucide-react';
import { useShifts } from '../hooks/useShifts';
import { useProfile } from '../hooks/useProfile';
import { exportToZalo } from '../utils/exportBiller';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { cn } from '../lib/utils';

export default function Statistics() {
  const [filter, setFilter] = useState<'week' | 'month' | 'all'>('month');
  
  const { shifts, stats, deleteShift } = useShifts(filter);
  const { profile } = useProfile();

  const handleExport = () => {
    if (!profile) return;
    const periodText = filter === 'week' ? '7 ngày qua' : (filter === 'month' ? 'Tháng này' : 'Tất cả');
    exportToZalo(shifts, profile, periodText);
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (confirm('Bạn có chắc chắn muốn xóa ca làm này?')) {
      await deleteShift(id);
    }
  };

  return (
    <div className="flex flex-col h-full fade-in pt-2">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-foreground">Thống kê</h1>
        <Button 
          onClick={handleExport}
          variant="secondary"
          size="sm"
          className="rounded-full flex gap-2 font-medium"
        >
          <Share2 size={16} />
          Xuất Zalo
        </Button>
      </div>

      {/* Filter */}
      <div className="flex p-1 bg-muted rounded-lg mb-6">
        {(['week', 'month', 'all'] as const).map((f) => (
          <button 
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
              filter === f ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"
            )}
          >
            {f === 'week' ? '7 Ngày' : f === 'month' ? 'Tháng này' : 'Tất cả'}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <Card className="col-span-2 bg-primary text-primary-foreground border-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-primary-foreground/80 mb-1">
              <DollarSign size={18} />
              <span className="text-sm font-medium">Tổng thu nhập</span>
            </div>
            <div className="text-3xl font-bold">
              {Math.floor(stats.totalAmount).toLocaleString('vi-VN')} đ
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar size={16} />
              <span className="text-xs font-medium uppercase tracking-wider">Tổng ca</span>
            </div>
            <div className="text-xl font-bold">{stats.totalShifts} ca</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock size={16} />
              <span className="text-xs font-medium uppercase tracking-wider">Thời gian</span>
            </div>
            <div className="text-xl font-bold">{stats.hours}h {stats.minutes}p</div>
          </CardContent>
        </Card>
      </div>

      {/* List */}
      <div>
        <h2 className="text-lg font-semibold mb-4 text-foreground">Lịch sử ca làm</h2>
        <div className="space-y-3 pb-20">
          {shifts.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              Chưa có dữ liệu cho khoảng thời gian này
            </div>
          ) : (
            shifts.map((shift) => (
              <Card key={shift.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-semibold text-base">{dayjs(shift.startTime).format('DD/MM/YYYY')}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">
                        {dayjs(shift.startTime).format('HH:mm')} - {shift.endTime ? dayjs(shift.endTime).format('HH:mm') : 'Đang chạy'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary text-lg">
                        {Math.floor(shift.totalAmount).toLocaleString('vi-VN')} đ
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {shift.rate.toLocaleString('vi-VN')} đ/h
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
                    <div className="text-sm font-medium bg-muted px-2.5 py-1 rounded-md">
                      {Math.floor(shift.durationMinutes / 60)}h {shift.durationMinutes % 60}m
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => alert('Chức năng sửa đang được phát triển')}>
                        <Edit2 size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(shift.id)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                  {shift.note && (
                    <div className="mt-2 text-sm text-muted-foreground italic">
                      Ghi chú: {shift.note}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
