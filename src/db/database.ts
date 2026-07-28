import Dexie, { type EntityTable } from 'dexie';

import type { Shift, UserProfile, AppState } from '../types';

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
