import { DEMO_USERS, loginWithDemoRole, type DemoUser, type UserRole } from '@/data/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// Which society the demo president runs. Staff can change it from the dashboard.
const PRESIDENT_SOCIETY_KEY = 'ucasu:president-society';
const DEFAULT_PRESIDENT_SOCIETY = DEMO_USERS.president.societyId;

type AuthContextValue = {
  currentUser: DemoUser;
  hasEnteredApp: boolean;
  loginAs: (role: UserRole) => Promise<void>;
  enterApp: (role?: UserRole) => Promise<void>;
  signOut: () => void;
  presidentSocietyId?: string;
  setPresidentSocietyId: (societyId: string) => void;
};

const AuthContext = createContext<AuthContextValue>({
  currentUser: DEMO_USERS.student,
  hasEnteredApp: false,
  loginAs: async () => {},
  enterApp: async () => {},
  signOut: () => {},
  presidentSocietyId: DEFAULT_PRESIDENT_SOCIETY,
  setPresidentSocietyId: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser>(DEMO_USERS.student);
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(false);
  const [presidentSocietyId, setPresidentSocietyIdState] = useState<string | undefined>(DEFAULT_PRESIDENT_SOCIETY);

  // Load the saved choice once, so it survives reloads
  useEffect(() => {
    AsyncStorage.getItem(PRESIDENT_SOCIETY_KEY)
      .then((saved) => {
        if (saved) setPresidentSocietyIdState(saved);
      })
      .catch((error) => console.warn('Failed to load president society:', error));
  }, []);

  // The president account always gets the society staff picked
  const withPresidentSociety = (user: DemoUser, societyId = presidentSocietyId): DemoUser =>
    user.role === 'president' ? { ...user, societyId } : user;

  const loginAs = async (role: UserRole) => {
    const user = await loginWithDemoRole(role);
    setCurrentUser(withPresidentSociety(user));
  };

  const enterApp = async (role?: UserRole) => {
    if (role) {
      await loginAs(role);
    }
    setHasEnteredApp(true);
  };

  const signOut = () => {
    setHasEnteredApp(false);
  };

  const setPresidentSocietyId = (societyId: string) => {
    setPresidentSocietyIdState(societyId);
    // If someone is signed in as president right now, switch them straight away
    setCurrentUser((user) => withPresidentSociety(user, societyId));
    AsyncStorage.setItem(PRESIDENT_SOCIETY_KEY, societyId).catch((error) =>
      console.warn('Failed to save president society:', error)
    );
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        hasEnteredApp,
        loginAs,
        enterApp,
        signOut,
        presidentSocietyId,
        setPresidentSocietyId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
