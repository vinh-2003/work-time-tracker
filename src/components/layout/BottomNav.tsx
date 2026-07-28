import { Link, useLocation } from 'react-router-dom';
import { Timer, BarChart3, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function BottomNav() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Công việc', icon: Timer },
    { path: '/stats', label: 'Thống kê', icon: BarChart3 },
    { path: '/settings', label: 'Cài đặt', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 w-full flex justify-center pointer-events-none z-50">
      <nav className="h-16 w-full max-w-md bg-card border-t border-border flex items-center justify-around px-2 pb-safe pointer-events-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
