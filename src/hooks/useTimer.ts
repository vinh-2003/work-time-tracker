import { useState, useEffect } from 'react';
import db from '../db/database';
import { useLiveQuery } from 'dexie-react-hooks';

const sendTimerNotification = (isStarting: boolean) => {
  if (!('Notification' in window)) return;
  
  const title = isStarting ? '⏱️ Đang đếm giờ làm việc' : '✅ Đã kết thúc ca làm';
  const options: NotificationOptions = {
    body: isStarting ? 'Đồng hồ đang chạy, thu nhập của bạn đang được tự động tính toán.' : 'Ca làm việc đã được lưu lại thành công.',
    icon: '/pwa-192x192.png',
    tag: 'timer-status',
    requireInteraction: isStarting, // Keeps the notification visible until user interacts if supported
  } as NotificationOptions;

  if (Notification.permission === 'granted') {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification(title, options);
      }).catch(() => {
        new Notification(title, options);
      });
    } else {
      new Notification(title, options);
    }
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        sendTimerNotification(isStarting);
      }
    });
  }
};

export function useTimer() {
  const [elapsedMs, setElapsedMs] = useState(0);
  
  const appState = useLiveQuery(() => db.appState.get('current_timer'));
  const userProfile = useLiveQuery(() => db.userProfile.get('me'));

  useEffect(() => {
    let interval: number;

    if (appState?.isTracking && appState.currentStartTime) {
      // Initialize elapsed time
      setElapsedMs(Date.now() - appState.currentStartTime);
      
      // Update every second
      interval = window.setInterval(() => {
        setElapsedMs(Date.now() - appState.currentStartTime!);
      }, 1000);
    } else {
      setElapsedMs(0);
    }

    return () => clearInterval(interval);
  }, [appState?.isTracking, appState?.currentStartTime]);

  const toggleTimer = async () => {
    if (!appState || !userProfile) return;

    if (appState.isTracking) {
      // Stop tracking
      const endTime = Date.now();
      const startTime = appState.currentStartTime!;
      const durationMs = endTime - startTime;
      const durationMinutes = Math.floor(durationMs / 60000);
      const rate = userProfile.defaultRate;
      const totalAmount = (durationMinutes / 60) * rate;

      await db.shifts.add({
        startTime,
        endTime,
        durationMinutes,
        rate,
        totalAmount,
        note: ''
      });

      await db.appState.update('current_timer', {
        isTracking: false,
        currentStartTime: null
      });
      sendTimerNotification(false);
      import('react-hot-toast').then(m => m.toast.success('Đã lưu ca làm việc!'));
    } else {
      // Start tracking
      const now = Date.now();
      const allShifts = await db.shifts.toArray();
      const hasOverlap = allShifts.some(existing => {
        const exStart = existing.startTime;
        const exEnd = existing.endTime || now;
        return (now <= exEnd) && (now >= exStart); // If currently overlapping
      });

      if (hasOverlap) {
        import('react-hot-toast').then(m => m.toast.error('Thời điểm hiện tại đang bị trùng với một ca làm trước đó!'));
        return;
      }

      await db.appState.update('current_timer', {
        isTracking: true,
        currentStartTime: now
      });
      sendTimerNotification(true);
    }
  };

  const hours = Math.floor(elapsedMs / 3600000);
  const minutes = Math.floor((elapsedMs % 3600000) / 60000);
  const seconds = Math.floor((elapsedMs % 60000) / 1000);

  const currentRate = userProfile?.defaultRate || 0;
  const currentAmount = (Math.floor(elapsedMs / 60000) / 60) * currentRate;

  return {
    isTracking: appState?.isTracking || false,
    hours,
    minutes,
    seconds,
    currentAmount,
    toggleTimer,
    isOvertime: hours >= 10
  };
}
