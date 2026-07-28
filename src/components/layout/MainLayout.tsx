import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col pb-16">
      <main className="flex-1 w-full max-w-md mx-auto relative p-4">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
