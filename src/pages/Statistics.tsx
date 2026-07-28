import { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { Calendar, Clock, DollarSign, FileText, Trash2, Edit2 } from 'lucide-react';
import { useShifts } from '../hooks/useShifts';
import { useProfile } from '../hooks/useProfile';
import { Button, Card, CardContent, ConfirmModal, Input } from '../components/ui';
import { cn, formatCurrency } from '../lib/utils';
import EditShiftModal from '../components/timer/EditShiftModal';
import StatisticsCharts from '../components/timer/StatisticsCharts';
import ExportPDFModal from '../components/timer/ExportPDFModal';
import { Search } from 'lucide-react';
import type { Shift } from '../types';

export default function Statistics() {
  const [filter, setFilter] = useState<'week' | 'month' | 'all'>('month');
  
  const { shifts, allShifts, stats, deleteShift } = useShifts(filter);
  const { profile } = useProfile();

  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [shiftToDelete, setShiftToDelete] = useState<number | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleExport = () => {
    setIsExportModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!shiftToDelete) return;
    await deleteShift(shiftToDelete);
    import('react-hot-toast').then(m => m.toast.success('Đã xoá ca làm!'));
    setShiftToDelete(null);
  };

  // Filter shifts based on search query
  const displayShifts = useMemo(() => {
    if (!searchQuery.trim()) return shifts;
    const query = searchQuery.toLowerCase();
    return shifts.filter(s => 
      (s.note || '').toLowerCase().includes(query) ||
      formatCurrency(s.totalAmount).includes(query) ||
      formatCurrency(s.rate).includes(query)
    );
  }, [shifts, searchQuery]);

  // Recalculate stats for displayShifts (if search is active)
  const displayStats = useMemo(() => {
    if (!searchQuery.trim()) return stats;
    let totalMinutes = 0;
    let totalAmount = 0;
    displayShifts.forEach(shift => {
      totalMinutes += shift.durationMinutes;
      totalAmount += shift.totalAmount;
    });
    return {
      totalShifts: displayShifts.length,
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
      totalAmount
    };
  }, [displayShifts, stats, searchQuery]);

  // Group shifts by Date (e.g. '28/07/2026')
  const groupedShifts = useMemo(() => {
    const groups: Record<string, Shift[]> = {};
    displayShifts.forEach(shift => {
      const dateStr = dayjs(shift.startTime).format('DD/MM/YYYY');
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(shift);
    });
    return groups;
  }, [displayShifts]);

  const groupKeys = Object.keys(groupedShifts);

  return (
    <div className="flex flex-col h-full fade-in pt-2">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-foreground">Thống kê</h1>
        <Button 
          onClick={handleExport}
          variant="secondary"
          size="sm"
          className="rounded-full flex gap-2 font-medium bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 hover:text-emerald-700 border-emerald-500/20"
        >
          <FileText size={16} />
          Xuất PDF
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
              {formatCurrency(displayStats.totalAmount)} đ
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar size={16} />
              <span className="text-xs font-medium uppercase tracking-wider">Tổng ca</span>
            </div>
            <div className="text-xl font-bold">{displayStats.totalShifts} ca</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock size={16} />
              <span className="text-xs font-medium uppercase tracking-wider">Thời gian</span>
            </div>
            <div className="text-xl font-bold">{displayStats.hours}h {displayStats.minutes}p</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {!searchQuery.trim() && <StatisticsCharts shifts={shifts} filter={filter} />}

      {/* List Grouped by Date */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Lịch sử ca làm</h2>
        </div>
        
        {/* Search Bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
            <Search size={18} />
          </div>
          <Input 
            type="text" 
            placeholder="Tìm kiếm theo ghi chú, số tiền..." 
            className="pl-10 h-11 bg-card border-border shadow-sm rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="space-y-6 pb-20">
          {groupKeys.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              Chưa có dữ liệu cho khoảng thời gian này
            </div>
          ) : (
            groupKeys.map((dateStr) => {
              const dayShifts = groupedShifts[dateStr];
              
              // Caculate day totals
              let dayTotal = 0;
              let dayDuration = 0;
              dayShifts.forEach(s => {
                dayTotal += s.totalAmount;
                dayDuration += s.durationMinutes;
              });

              return (
                <div key={dateStr} className="space-y-3">
                  <div className="flex justify-between items-end border-b border-border pb-1">
                    <h3 className="font-semibold text-foreground">{dateStr}</h3>
                    <div className="text-xs font-medium text-muted-foreground">
                      {Math.floor(dayDuration / 60)}h {dayDuration % 60}m • <span className="text-primary font-bold">{formatCurrency(dayTotal)}đ</span>
                    </div>
                  </div>
                  
                  {dayShifts.map((shift) => (
                    <Card key={shift.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-semibold text-base text-foreground">
                              {dayjs(shift.startTime).format('HH:mm')} - {shift.endTime ? dayjs(shift.endTime).format('HH:mm') : 'Đang chạy'}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {Math.floor(shift.durationMinutes / 60)}h {shift.durationMinutes % 60}m
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-primary text-lg">
                              {formatCurrency(shift.totalAmount)} đ
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {formatCurrency(shift.rate)} đ/h
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
                          <div className="text-sm font-medium text-muted-foreground italic truncate flex-1 pr-2">
                            {shift.note ? `Ghi chú: ${shift.note}` : 'Không có ghi chú'}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => setEditingShift(shift)}>
                              <Edit2 size={16} />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => setShiftToDelete(shift.id!)}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              );
            })
          )}
        </div>
      </div>

      <EditShiftModal 
        isOpen={!!editingShift} 
        onClose={() => setEditingShift(null)} 
        shift={editingShift} 
      />

      <ConfirmModal
        isOpen={!!shiftToDelete}
        onClose={() => setShiftToDelete(null)}
        onConfirm={confirmDelete}
        title="Xóa ca làm việc"
        description="Bạn có chắc chắn muốn xóa ca làm này? Hành động này không thể hoàn tác."
        confirmText="Xóa ca"
        isDanger={true}
      />

      <ExportPDFModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        allShifts={allShifts}
        profile={profile || null}
      />
    </div>
  );
}
