import { useState } from 'react';
import { useTimer } from '../hooks/useTimer';
import { Play, Square, Plus, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from '../components/ui/Button';
import ManualEntryModal from '../components/timer/ManualEntryModal';

export default function Work() {
  const { isTracking, hours, minutes, seconds, currentAmount, toggleTimer, isOvertime } = useTimer();
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  const formatTime = (val: number) => val.toString().padStart(2, '0');
  
  const handleToggle = () => {
    if (window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(50);
    }
    toggleTimer();
  };

  return (
    <div className="flex flex-col h-full fade-in pt-2">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-foreground">Công việc</h1>
        <Button 
          onClick={() => setIsManualModalOpen(true)}
          variant="secondary"
          size="icon"
          className="rounded-full shadow-sm"
          aria-label="Thêm ca làm thủ công"
        >
          <Plus size={22} />
        </Button>
      </div>

      {isOvertime && (
        <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive flex items-start gap-3">
          <AlertCircle className="shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Cảnh báo thời gian dài</p>
            <p>Bộ đếm đã chạy hơn 10 tiếng. Hãy kiểm tra lại xem bạn có quên tắt không nhé.</p>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center -mt-10">
        <div className="relative flex items-center justify-center w-72 h-72 mb-10">
          <div className={cn(
            "absolute inset-0 rounded-full border-[14px] transition-colors duration-1000",
            isTracking ? "border-primary/20 animate-[spin_10s_linear_infinite]" : "border-muted"
          )} />
          <div className={cn(
            "absolute inset-4 rounded-full border-[10px] transition-colors duration-700",
            isTracking ? "border-primary/40 animate-[spin_15s_linear_infinite_reverse]" : "border-muted/50"
          )} />
          
          <div className="z-10 flex flex-col items-center">
            <span className="text-[3.5rem] font-bold tracking-tighter tabular-nums text-foreground leading-none">
              {formatTime(hours)}:{formatTime(minutes)}:{formatTime(seconds)}
            </span>
            <div className="mt-4 text-muted-foreground font-medium text-lg uppercase tracking-wider">
              Tạm tính
            </div>
            <div className="text-3xl font-bold text-primary tabular-nums mt-1">
              {Math.floor(currentAmount).toLocaleString('vi-VN')} đ
            </div>
          </div>
        </div>

        <button
          onClick={handleToggle}
          className={cn(
            "group relative flex items-center justify-center w-48 h-48 rounded-full shadow-2xl transition-all duration-300 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
            isTracking 
              ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-destructive/30" 
              : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/30"
          )}
        >
          <div className="flex flex-col items-center gap-2">
            {isTracking ? (
              <>
                <Square className="w-12 h-12 fill-current" />
                <span className="font-bold text-xl tracking-wide uppercase mt-1">Kết thúc</span>
              </>
            ) : (
              <>
                <Play className="w-12 h-12 fill-current translate-x-1" />
                <span className="font-bold text-xl tracking-wide uppercase mt-1">Bắt đầu</span>
              </>
            )}
          </div>
        </button>
      </div>

      <ManualEntryModal isOpen={isManualModalOpen} onClose={() => setIsManualModalOpen(false)} />
    </div>
  );
}
