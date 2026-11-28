import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/data/messages";

// Shared app state for the logged-in user. It lives above every screen in
// src/app/_layout.tsx. The data is saved in Supabase, and the login is kept
// on the phone with AsyncStorage (see src/lib/supabase.ts).

export type CaseInfo = {
  state: string;
  county: string;
  caseType: string;
};

type UserContextValue = {
  session: Session | null;
  loading: boolean; // true until we know whether someone is logged in
  username: string;
  setUsername: (username: string) => void;
  caseInfo: CaseInfo | null;
  setCaseInfo: (caseInfo: CaseInfo) => void;
  joinedGroupIds: string[];
  joinGroup: (groupId: string) => void;
  // Group chat (demo): messages you sent, by group id. Kept in memory only.
  sentMessages: Record<string, ChatMessage[]>;
  sendMessage: (groupId: string, text: string) => void;
  signOut: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [caseInfo, setCaseInfoState] = useState<CaseInfo | null>(null);
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([]);
  const [sentMessages, setSentMessages] = useState<Record<string, ChatMessage[]>>({});

  // 1. On launch, check for a saved login, then listen for log in / log out.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. Whenever a user is logged in, load their profile and joined groups.
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) {
      setUsername("");
      setCaseInfoState(null);
      setJoinedGroupIds([]);
      return;
    }

    const loadUserData = async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, state, county, case_type")
        .eq("id", userId)
        .single();

      if (profile) {
        setUsername(profile.username);
        if (profile.state && profile.county && profile.case_type) {
          setCaseInfoState({
            state: profile.state,
            county: profile.county,
            caseType: profile.case_type,
          });
        }
      }

      const { data: memberships } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", userId);
      setJoinedGroupIds((memberships ?? []).map((row) => row.group_id));
    };

    loadUserData();
  }, [userId]);

  // Update the screen right away, then save to Supabase in the background.
  const setCaseInfo = (info: CaseInfo) => {
    setCaseInfoState(info);
    if (!userId) return;
    supabase
      .from("profiles")
      .update({
        state: info.state,
        county: info.county,
        case_type: info.caseType,
      })
      .eq("id", userId)
      .then(({ error }) => {
        if (error) console.warn("Saving case info failed:", error.message);
      });
  };

  const joinGroup = (groupId: string) => {
    // Immutable update (lecture 4b): make a new array instead of pushing.
    setJoinedGroupIds((prev) =>
      prev.includes(groupId) ? prev : [...prev, groupId],
    );
    if (!userId) return;
    supabase
      .from("group_members")
      .upsert({ user_id: userId, group_id: groupId })
      .then(({ error }) => {
        if (error) console.warn("Joining group failed:", error.message);
      });
  };

  // Demo chat: not saved to Supabase yet, so messages reset when the app closes.
  const sendMessage = (groupId: string, text: string) => {
    const message: ChatMessage = {
      id: `${groupId}-${Date.now()}`,
      username: username || "flower64",
      text,
    };
    setSentMessages((prev) => ({
      ...prev,
      [groupId]: [...(prev[groupId] ?? []), message],
    }));
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <UserContext.Provider
      value={{
        session,
        loading,
        username,
        setUsername,
        caseInfo,
        setCaseInfo,
        joinedGroupIds,
        joinGroup,
        sentMessages,
        sendMessage,
        signOut,
      }}>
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
