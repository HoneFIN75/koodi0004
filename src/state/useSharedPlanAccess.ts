import { useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { plannerStore } from './plannerStore';

export type SharedPlanAccess = 'checking' | 'allowed' | 'denied';

/**
 * Loads the shared regional plan only for signed-in Writer and Admin users.
 * The server refuses anonymous reads, so anonymous visitors never request it.
 * Development builds use browser storage without sign-in and are always allowed.
 */
export function useSharedPlanAccess(): SharedPlanAccess {
  const [access, setAccess] = useState<SharedPlanAccess>(import.meta.env.PROD ? 'checking' : 'allowed');

  useEffect(() => {
    if (!import.meta.env.PROD) {
      void plannerStore.getState().init();
      return;
    }
    let active = true;
    authService.getSession()
      .then((session) => {
        if (!active) return;
        if (session.role) {
          setAccess('allowed');
          void plannerStore.getState().init();
        } else {
          setAccess('denied');
        }
      })
      .catch(() => { if (active) setAccess('denied'); });
    return () => { active = false; };
  }, []);

  return access;
}
