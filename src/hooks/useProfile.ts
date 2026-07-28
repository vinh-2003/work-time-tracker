import { useLiveQuery } from 'dexie-react-hooks';
import db from '../db/database';
import type { UserProfile } from '../types';

export function useProfile() {
  const profile = useLiveQuery(() => db.userProfile.get('me'));
  const isLoading = profile === undefined;

  const updateProfile = async (updates: Partial<UserProfile>) => {
    await db.userProfile.update('me', updates);
  };

  const updateTheme = async (theme: 'light' | 'dark' | 'senior') => {
    await updateProfile({ theme });
  };

  return {
    profile,
    isLoading,
    updateProfile,
    updateTheme
  };
}
