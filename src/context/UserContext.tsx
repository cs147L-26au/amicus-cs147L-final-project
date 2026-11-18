import { createContext, ReactNode, useContext, useState } from "react";

// Shared app state for the signed-up user. Several screens need it (sign up,
// case details, Home), so it lives above all of them in src/app/_layout.tsx.
// This is the "lift state to the closest common ancestor" idea from lecture 4b,
// with React context so we don't have to pass props through every route.
// Nothing is saved yet: restarting the app resets it. AsyncStorage or Supabase
// (lecture 8a) can be added here later.

export type CaseInfo = {
  state: string;
  county: string;
  caseType: string;
};

type UserContextValue = {
  username: string;
  setUsername: (username: string) => void;
  caseInfo: CaseInfo | null;
  setCaseInfo: (caseInfo: CaseInfo) => void;
  joinedGroupIds: string[];
  joinGroup: (groupId: string) => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState("");
  const [caseInfo, setCaseInfo] = useState<CaseInfo | null>(null);
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([]);

  const joinGroup = (groupId: string) => {
    // Immutable update (lecture 4b): make a new array instead of pushing.
    setJoinedGroupIds((prev) => (prev.includes(groupId) ? prev : [...prev, groupId]));
  };

  return (
    <UserContext.Provider
      value={{ username, setUsername, caseInfo, setCaseInfo, joinedGroupIds, joinGroup }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const value = useContext(UserContext);
  if (!value) {
    throw new Error("useUser must be used inside <UserProvider>");
  }
  return value;
}
