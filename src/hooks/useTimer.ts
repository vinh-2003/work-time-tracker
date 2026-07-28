import { useState, useEffect } from 'react';
import db from '../db/database';
import { useLiveQuery } from 'dexie-react-hooks';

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
    } else {
      // Start tracking
      await db.appState.update('current_timer', {
        isTracking: true,
        currentStartTime: Date.now()
      });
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
