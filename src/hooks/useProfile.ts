import { useLiveQuery } from 'dexie-react-hooks';
import db, { type UserProfile } from '../db/database';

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
