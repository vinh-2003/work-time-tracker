import { useState, useEffect, useRef } from 'react';
import { Save, Download, Upload, Moon, Sun, MonitorSmartphone } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { useShifts } from '../hooks/useShifts';
import { Button, Input, ConfirmModal } from '../components/ui';
import { cn, formatCurrency } from '../lib/utils';
import db from '../db/database';

export default function Settings() {
  const { profile, updateProfile, updateTheme } = useProfile();
  const { allShifts, clearAllShifts } = useShifts();
  
  const [name, setName] = useState('');
  const [rate, setRate] = useState('');
  const [bank, setBank] = useState('');
  const [isRestoreConfirmOpen, setIsRestoreConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setRate(profile.defaultRate.toString());
      setBank(profile.bankInfo || '');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name,
      defaultRate: Number(rate) || 0,
      bankInfo: bank,
    });
    import('react-hot-toast').then(m => m.toast.success('Đã lưu cài đặt!'));
  };

  const exportData = async () => {
    try {
      const data = {
        version: 1,
        exportDate: new Date().toISOString(),
        shifts: allShifts,
        profile
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      // Use .txt extension for better Android Web Share compatibility, or fallback to download
      const file = new File([blob], `WorkTimeTracker_Backup_${new Date().getTime()}.json`, { type: 'application/json' });
      
      let isShared = false;
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Sao lưu Dữ liệu',
            text: 'Dữ liệu đếm giờ làm việc của tôi'
          });
          isShared = true;
        } catch (shareErr) {
          console.warn('Share API failed or user cancelled, falling back to download', shareErr);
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
    } catch (err) {
      console.error('Error exporting data', err);
      alert('Đã xảy ra lỗi khi sao lưu dữ liệu.');
    }
  };

  const importData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      if (data.shifts && Array.isArray(data.shifts)) {
        await clearAllShifts();
        await db.shifts.bulkAdd(data.shifts);
      }
      
      if (data.profile) {
        await updateProfile(data.profile);
      }
      
      import('react-hot-toast').then(m => m.toast.success('Đã khôi phục dữ liệu thành công!'));
      setTimeout(() => {
        window.location.reload(); 
      }, 1000);
    } catch (err) {
      console.error('Error importing data', err);
      import('react-hot-toast').then(m => m.toast.error('File không hợp lệ hoặc bị lỗi!'));
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full fade-in pt-2 pb-20">
      <h1 className="text-2xl font-bold mb-6 text-foreground">Cài đặt</h1>

      <div className="space-y-8">
        {/* Profile Settings */}
        <section>
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Thông tin cá nhân</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Họ và tên</label>
              <Input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Đơn giá mặc định / giờ (VNĐ)</label>
              <Input 
                type="text"
                inputMode="numeric"
                value={rate ? formatCurrency(rate) : ''}
                onChange={(e) => setRate(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium">STK Ngân hàng</label>
              <Input 
                type="text" 
                value={bank}
                onChange={(e) => setBank(e.target.value)}
              />
            </div>
            
            <Button type="submit" className="w-full mt-2">
              <Save size={18} className="mr-2" />
              Lưu thay đổi
            </Button>
          </form>
        </section>

        {/* Theme Settings */}
        <section>
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Giao diện (Theme)</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'light', icon: Sun, label: 'Sáng' },
              { id: 'dark', icon: Moon, label: 'Tối' },
              { id: 'senior', icon: MonitorSmartphone, label: 'Chữ to' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => updateTheme(t.id as any)}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                  profile?.theme === t.id ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted"
                )}
              >
                <t.icon size={24} className={profile?.theme === t.id ? "text-primary" : "text-muted-foreground"} />
                <span className="text-sm font-medium">{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Data Management */}
        <section>
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Dữ liệu</h2>
          <div className="space-y-3">
            <button 
              onClick={exportData}
              className="flex items-center justify-between w-full p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10 text-primary">
                  <Upload size={20} />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm text-foreground">Sao lưu dữ liệu</div>
                  <div className="text-xs text-muted-foreground">Xuất ra file JSON / Gửi Zalo</div>
                </div>
              </div>
            </button>
            
            <button 
              onClick={() => setIsRestoreConfirmOpen(true)}
              className="flex items-center justify-between w-full p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-500">
                  <Download size={20} />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm text-foreground">Khôi phục dữ liệu</div>
                  <div className="text-xs text-muted-foreground">Nạp từ file JSON</div>
                </div>
              </div>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={importData} 
              accept=".json" 
              className="hidden" 
            />
          </div>
        </section>
      </div>

      <ConfirmModal
        isOpen={isRestoreConfirmOpen}
        onClose={() => setIsRestoreConfirmOpen(false)}
        onConfirm={() => fileInputRef.current?.click()}
        title="Cảnh báo Khôi phục dữ liệu"
        description="Việc khôi phục sẽ XÓA TOÀN BỘ dữ liệu hiện tại của bạn và thay thế bằng dữ liệu từ file. Bạn có chắc chắn muốn tiếp tục?"
        confirmText="Vẫn Khôi phục"
        isDanger={true}
      />
    </div>
  );
}
