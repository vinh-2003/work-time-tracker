import Dexie, { type EntityTable } from 'dexie';

export interface Shift {
  id?: number;
  startTime: number; // timestamp in ms
  endTime: number | null; // null if currently tracking
  durationMinutes: number;
  rate: number; // rate per hour at that time
  totalAmount: number;
  note: string;
}

export interface UserProfile {
  id: string; // Will just be 'me'
  name: string;
  phone: string;
  bankInfo: string;
  defaultRate: number;
  theme: 'light' | 'dark' | 'senior';
  isOnboarded: boolean;
}

export interface AppState {
  id: string; // 'current_timer'
  isTracking: boolean;
  currentStartTime: number | null;
}

const db = new Dexie('WorkTimeTrackerDB') as Dexie & {
  shifts: EntityTable<Shift, 'id'>;
  userProfile: EntityTable<UserProfile, 'id'>;
  appState: EntityTable<AppState, 'id'>;
};

// Schema declaration
db.version(1).stores({
  shifts: '++id, startTime, endTime', // Primary key and indexed props
  userProfile: 'id',
  appState: 'id'
});

export type { db };
export default db;
