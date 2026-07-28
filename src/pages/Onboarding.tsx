import { useState } from 'react';
import { ArrowRight, Wallet, User, Building2 } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { formatCurrency } from '../lib/utils';

export default function Onboarding() {
  const { updateProfile } = useProfile();
  
  const [name, setName] = useState('');
  const [rate, setRate] = useState('30000');
  const [bank, setBank] = useState('');

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rate) return;
    
    await updateProfile({
      name,
      defaultRate: Number(rate) || 0,
      bankInfo: bank,
      isOnboarded: true
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center p-6 max-w-md mx-auto fade-in">
      <div className="space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-primary">Work Time Tracker</h1>
          <p className="text-muted-foreground">Thiết lập hồ sơ để bắt đầu tính lương tự động.</p>
        </div>
        
        <form onSubmit={handleComplete} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Họ và tên</label>
            <Input
              icon={<User />}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên của bạn"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Đơn giá / giờ (VNĐ)</label>
            <Input
              icon={<Wallet />}
              type="text"
              inputMode="numeric"
              required
              value={rate ? formatCurrency(rate) : ''}
              onChange={(e) => setRate(e.target.value.replace(/\D/g, ''))}
              placeholder="Ví dụ: 45.000"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">STK Ngân hàng (Không bắt buộc)</label>
            <Input
              icon={<Building2 />}
              type="text"
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              placeholder="Tên NH - Số TK"
            />
            <p className="text-xs text-muted-foreground">Dùng để tạo bảng kê lương tự động gửi Zalo.</p>
          </div>
          
          <div className="pt-4">
            <Button type="submit" size="lg" className="w-full text-base font-semibold shadow-lg shadow-primary/25">
              Bắt đầu làm việc
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
