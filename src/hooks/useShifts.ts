import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import db from '../db/database';
import type { Shift } from '../types';
import dayjs from 'dayjs';

export function useShifts(filterType: 'week' | 'month' | 'all' = 'all') {
  const allShifts = useLiveQuery(() => db.shifts.orderBy('startTime').reverse().toArray());
  const isLoading = allShifts === undefined;

  const filteredShifts = useMemo(() => {
    if (!allShifts) return [];
    const now = dayjs();
    
    return allShifts.filter(shift => {
      const shiftDate = dayjs(shift.startTime);
      if (filterType === 'week') {
        return shiftDate.isAfter(now.subtract(7, 'day'));
      }
      if (filterType === 'month') {
        return shiftDate.isSame(now, 'month');
      }
      return true;
    });
  }, [allShifts, filterType]);

  const stats = useMemo(() => {
    let totalMinutes = 0;
    let totalAmount = 0;
    
    filteredShifts.forEach(shift => {
      totalMinutes += shift.durationMinutes;
      totalAmount += shift.totalAmount;
    });
    
    return {
      totalShifts: filteredShifts.length,
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
      totalAmount
    };
  }, [filteredShifts]);

  const addShift = async (shift: Omit<Shift, 'id'>) => {
    await db.shifts.add(shift);
  };

  const deleteShift = async (id: number) => {
    await db.shifts.delete(id);
  };

  const updateShift = async (id: number, updates: Partial<Shift>) => {
    await db.shifts.update(id, updates);
  };

  const clearAllShifts = async () => {
    await db.shifts.clear();
  };

  return {
    shifts: filteredShifts,
    allShifts: allShifts || [],
    stats,
    isLoading,
    addShift,
    updateShift,
    deleteShift,
    clearAllShifts
  };
}
