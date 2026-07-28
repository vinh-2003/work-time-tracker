import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import db from './db/database';
import MainLayout from './components/layout/MainLayout';
import Work from './pages/Work';
import Statistics from './pages/Statistics';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import { Toaster } from 'react-hot-toast';

function App() {
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    async function initDB() {
      const profileCount = await db.userProfile.count();
      if (profileCount === 0) {
        await db.userProfile.add({
          id: 'me',
          name: '',
          phone: '',
          bankInfo: '',
          defaultRate: 30000,
          theme: 'light',
          isOnboarded: false
        });
      }
      
      const stateCount = await db.appState.count();
      if (stateCount === 0) {
        await db.appState.add({
          id: 'current_timer',
          isTracking: false,
          currentStartTime: null
        });
      }
      
      setIsInitializing(false);
    }
    
    initDB();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data === 'RELOAD_DATA') {
          window.location.reload();
        }
      });
    }
  }, []);

  const userProfile = useLiveQuery(() => db.userProfile.get('me'));

  useEffect(() => {
    if (userProfile?.theme) {
      document.documentElement.classList.remove('light', 'dark', 'senior');
      if (userProfile.theme !== 'light') {
        document.documentElement.classList.add(userProfile.theme);
      }
    }
  }, [userProfile?.theme]);

  if (isInitializing || !userProfile) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Đang tải...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {!userProfile.isOnboarded ? (
          <Route path="*" element={<Onboarding />} />
        ) : (
          <Route element={<MainLayout />}>
            <Route path="/" element={<Work />} />
            <Route path="/stats" element={<Statistics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}
      </Routes>
      <Toaster position="top-center" toastOptions={{ className: 'text-sm font-medium rounded-xl shadow-lg' }} />
    </BrowserRouter>
  );
}

export default App;
