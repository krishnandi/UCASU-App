import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useAuth } from '@/context/auth-context';

// What one user has done in the app: societies they joined and events they saved.
// Kept separately from society data, because every user has their own list.
type MemberData = {
  joinedSocietyIds: string[];
  savedEventIds: string[];
};

const EMPTY: MemberData = { joinedSocietyIds: [], savedEventIds: [] };

type MemberContextValue = MemberData & {
  isJoined: (societyId: string) => boolean;
  toggleJoin: (societyId: string) => void;
  isSaved: (eventId: string) => boolean;
  toggleSaved: (eventId: string) => void;
};

const MemberContext = createContext<MemberContextValue | null>(null);

// Adds the id if it is missing, removes it if it is already there
const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export function MemberProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  // One key per user, so the demo student and president keep separate lists
  const storageKey = `ucasu:member:${currentUser.id}`;
  const [data, setData] = useState<MemberData>(EMPTY);

  // Load this user's list when the app starts and whenever the user changes
  useEffect(() => {
    let cancelled = false;
    setData(EMPTY);
    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (!cancelled) setData(raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY);
      })
      .catch((error) => console.warn('Failed to load member data:', error));
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // Update the screen straight away, then save to the phone
  const update = (change: (prev: MemberData) => MemberData) => {
    setData((prev) => {
      const next = change(prev);
      AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch((error) =>
        console.warn('Failed to save member data:', error)
      );
      return next;
    });
  };

  return (
    <MemberContext.Provider
      value={{
        ...data,
        isJoined: (id) => data.joinedSocietyIds.includes(id),
        toggleJoin: (id) =>
          update((prev) => ({ ...prev, joinedSocietyIds: toggle(prev.joinedSocietyIds, id) })),
        isSaved: (id) => data.savedEventIds.includes(id),
        toggleSaved: (id) =>
          update((prev) => ({ ...prev, savedEventIds: toggle(prev.savedEventIds, id) })),
      }}
    >
      {children}
    </MemberContext.Provider>
  );
}

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) throw new Error('useMember must be used inside MemberProvider');
  return ctx;
}
