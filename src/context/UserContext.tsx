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
import { describeSchedule, GROUPS, Group } from "@/data/groups";
import { fetchGroupsById } from "@/lib/groups";

// Builds the card for a group the person is starting (Task 4). Used when they
// apply, when they tap Create, and when the app loads it back from Supabase.
function buildNewGroup(
  id: string,
  name: string,
  city: string,
  time: string | null,
  location: string | null,
  leader: string,
): Group {
  const schedule = time
    ? describeSchedule(time)
    : { scheduleShort: "Set your time", firstSessionLabel: null };
  const place = location || city;
  return {
    id,
    name,
    scheduleShort: schedule.scheduleShort,
    scheduleLong: time || "Set your time",
    city,
    location: place,
    address: place,
    memberCount: 1,
    leader,
    about: `A new peer group in ${city}.`,
    tags: ["Nearby"],
    photo: GROUPS[0].photo, // reuse the courthouse photo for now
    firstSession: schedule.firstSessionLabel ?? "",
    sessions: schedule.firstSessionLabel
      ? [{ id: `${id}-first`, label: schedule.firstSessionLabel }]
      : [],
  };
}

// Shared app state for the logged-in user. It lives above every screen in
// src/app/_layout.tsx. The data is saved in Supabase, and the login is kept
// on the phone with AsyncStorage (see src/lib/supabase.ts).

export type CaseInfo = {
  state: string;
  county: string;
  caseType: string;
};

// The leader application waiting for the person to act on it.
// New group: they still need to set it up (Figma 5 -> 6).
// Existing group: they still need to accept or reject (Figma 8 -> 9).
export type LeaderApplication = {
  groupId: string;
  groupName: string;
  isNewGroup: boolean;
};

type UserContextValue = {
  session: Session | null;
  loading: boolean; // true until we know whether someone is logged in
  username: string;
  setUsername: (username: string) => void;
  updateUsername: (newName: string) => Promise<string | null>;
  avatarId: string | null; // profile photo, an id from src/data/avatars.ts
  updateAvatar: (avatarId: string) => Promise<string | null>;
  caseInfo: CaseInfo | null;
  setCaseInfo: (caseInfo: CaseInfo) => void;
  joinedGroupIds: string[];
  joinGroup: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  // Messages that couldn't be saved to Supabase, by "groupId/channelId".
  // Kept in memory only, so they reset when the app closes.
  sentMessages: Record<string, ChatMessage[]>;
  sendMessage: (key: string, text: string) => void;
  // Channel icons people picked on Channel info, by "groupId/channelId".
  // Kept in memory only, so they reset when the app closes.
  channelIcons: Record<string, string>;
  setChannelIcon: (groupId: string, channelId: string, icon: string) => void;
  // Group leader (Task 4). Saved in the Supabase "leader_applications" table.
  leaderApplication: LeaderApplication | null;
  ledGroupIds: string[];
  findGroup: (groupId: string | undefined) => Group | undefined;
  // Keeps groups loaded from Supabase (Search), so findGroup knows them.
  rememberGroups: (groups: Group[]) => void;
  submitLeaderApplication: (application: {
    groupName: string;
    groupId?: string; // an existing group you're in (leave out for a new group)
    isNewGroup: boolean;
    city: string;
    referrals: string;
    contactEmail: string;
  }) => void;
  finishNewGroup: (details: {
    name: string;
    time: string;
    location: string;
  }) => void;
  deleteNewGroup: () => void;
  acceptLeaderStatus: () => void;
  rejectLeaderStatus: () => void;
  signOut: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [avatarId, setAvatarId] = useState<string | null>(null);
  const [caseInfo, setCaseInfoState] = useState<CaseInfo | null>(null);
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([]);
  const [sentMessages, setSentMessages] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [channelIcons, setChannelIcons] = useState<Record<string, string>>(
    {},
  );
  const [leaderApplication, setLeaderApplication] =
    useState<LeaderApplication | null>(null);
  const [ledGroupIds, setLedGroupIds] = useState<string[]>([]);
  // Groups the person started. The built-in ones stay in src/data/groups.ts.
  const [createdGroups, setCreatedGroups] = useState<Group[]>([]);
  // Groups from the Supabase "groups" table that we've loaded so far, by id.
  const [savedGroups, setSavedGroups] = useState<Record<string, Group>>({});

  const rememberGroups = (groups: Group[]) => {
    if (groups.length === 0) return;
    setSavedGroups((prev) => {
      const next = { ...prev };
      groups.forEach((group) => (next[group.id] = group));
      return next;
    });
  };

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
      setAvatarId(null);
      setCaseInfoState(null);
      setJoinedGroupIds([]);
      setLeaderApplication(null);
      setLedGroupIds([]);
      setCreatedGroups([]);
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

      // Loaded on its own, so the rest of the profile still loads if the
      // avatar column hasn't been added to Supabase yet.
      const { data: avatarRow } = await supabase
        .from("profiles")
        .select("avatar")
        .eq("id", userId)
        .single();
      setAvatarId(avatarRow?.avatar ?? null);

      const { data: memberships } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", userId);
      const joinedIds = (memberships ?? []).map((row) => row.group_id);
      // Load the joined groups that live in Supabase, for Home and Communities.
      const joinedSavedGroups = await fetchGroupsById(joinedIds);
      rememberGroups(joinedSavedGroups);

      // Group leader (Task 4): skip rejected or deleted applications.
      //   "approved" = waiting on the person (set up the new group, or Accept / Reject)
      //   "accepted" = they lead this group now
      const { data: applications } = await supabase
        .from("leader_applications")
        .select(
          "group_id, new_group_name, city, status, group_time, group_location",
        )
        .eq("user_id", userId)
        .in("status", ["approved", "accepted"])
        .order("created_at");
      const rows = applications ?? [];

      // Groups they started (these rows have a new_group_name)
      const newGroups = rows
        .filter((row) => row.new_group_name)
        .map((row) =>
          buildNewGroup(
            row.group_id,
            row.new_group_name,
            row.city ?? "",
            row.group_time,
            row.group_location,
            profile?.username || "flower64",
          ),
        );
      setCreatedGroups(newGroups);

      // New groups first, so they sit at the top of Home (Figma 5 and 7).
      setJoinedGroupIds([...newGroups.map((group) => group.id), ...joinedIds]);

      // You lead every group you started, plus existing groups you accepted.
      setLedGroupIds(
        rows
          .filter((row) => row.new_group_name || row.status === "accepted")
          .map((row) => row.group_id),
      );

      // The newest application still waiting on the person, if any.
      const waiting = rows.filter((row) => row.status === "approved").pop();
      if (waiting) {
        setLeaderApplication({
          groupId: waiting.group_id,
          groupName:
            waiting.new_group_name ??
            [...GROUPS, ...joinedSavedGroups].find(
              (group) => group.id === waiting.group_id,
            )?.name ??
            "",
          isNewGroup: Boolean(waiting.new_group_name),
        });
      } else {
        setLeaderApplication(null);
      }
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

  // Edit Profile. Returns an error message to show, or null if it worked.
  const updateUsername = async (newName: string): Promise<string | null> => {
    const name = newName.trim();
    if (!userId) return "You need to be logged in to change your username.";

    const { error } = await supabase
      .from("profiles")
      .update({ username: name })
      .eq("id", userId);
    if (error) {
      // 23505 = Postgres "unique violation": someone else has this name.
      if (error.code === "23505") return "That username is taken. Try another one.";
      return error.message;
    }
    setUsername(name);

    // Posts and chat messages keep a copy of the author's name, so rename
    // yours too. If one of these fails, the new name still works everywhere else.
    for (const table of ["posts", "messages"]) {
      const { error: copyError } = await supabase
        .from(table)
        .update({ username: name })
        .eq("user_id", userId);
      if (copyError)
        console.warn(`Renaming your ${table} failed:`, copyError.message);
    }
    return null;
  };

  // Edit Profile photo. Returns an error message to show, or null if it worked.
  const updateAvatar = async (newAvatarId: string): Promise<string | null> => {
    if (!userId) return "You need to be logged in to change your photo.";
    const { error } = await supabase
      .from("profiles")
      .update({ avatar: newAvatarId })
      .eq("id", userId);
    if (error) return error.message;
    setAvatarId(newAvatarId);
    return null;
  };

  const leaveGroup = (groupId: string) => {
    setJoinedGroupIds((prev) => prev.filter((id) => id !== groupId));
    if (!userId) return;
    supabase
      .from("group_members")
      .delete()
      .eq("user_id", userId)
      .eq("group_id", groupId)
      // Ask for the deleted rows back: if Supabase's security rules block the
      // delete, there's no error, just nothing deleted.
      .select()
      .then(({ data, error }) => {
        if (error) console.warn("Leaving group failed:", error.message);
        else if (!data?.length)
          console.warn(
            "Leaving group didn't delete anything. Does group_members have a DELETE policy in Supabase?",
          );
      });
  };

  // Keeps a message on the phone when it couldn't be saved to Supabase.
  // key is "groupId/channelId". Resets when the app closes.
  const sendMessage = (key: string, text: string) => {
    const message: ChatMessage = {
      id: `local-${key}-${Date.now()}`,
      username: username || "flower64",
      text,
      createdAt: new Date().toISOString(),
      userId,
      avatarId,
    };
    setSentMessages((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []), message],
    }));
  };

  const setChannelIcon = (groupId: string, channelId: string, icon: string) => {
    setChannelIcons((prev) => ({ ...prev, [`${groupId}/${channelId}`]: icon }));
  };

  // Looks in the built-in groups first, then the ones loaded from Supabase,
  // then the groups this person created.
  const findGroup = (groupId: string | undefined) =>
    GROUPS.find((group) => group.id === groupId) ??
    (groupId ? savedGroups[groupId] : undefined) ??
    createdGroups.find((group) => group.id === groupId);

  // Changes the status (and any other columns) of one of this person's applications.
  const updateApplication = (
    groupId: string,
    changes: Record<string, string>,
  ) => {
    if (!userId) return;
    supabase
      .from("leader_applications")
      .update(changes)
      .eq("user_id", userId)
      .eq("group_id", groupId)
      .eq("status", "approved")
      .then(({ error }) => {
        if (error)
          console.warn("Updating leader application failed:", error.message);
      });
  };

  // A3 Submit. For the demo the application is saved as already approved, so
  // the app can jump to "1 week later" (Figma 4c / 4d).
  const submitLeaderApplication = ({
    groupName,
    groupId: existingGroupId,
    isNewGroup,
    city,
    referrals,
    contactEmail,
  }: {
    groupName: string;
    groupId?: string;
    isNewGroup: boolean;
    city: string;
    referrals: string;
    contactEmail: string;
  }) => {
    let groupId: string;

    if (isNewGroup) {
      // Figma 5: a placeholder card until they tap it and pick a time.
      groupId = `new-${Date.now()}`;
      const newGroup = buildNewGroup(
        groupId,
        groupName,
        city,
        null,
        null,
        username || "flower64",
      );
      setCreatedGroups((prev) => [...prev, newGroup]);
      setLedGroupIds((prev) => [...prev, groupId]);
      // Put it first, so it sits at the top of Home as in Figma 5.
      setJoinedGroupIds((prev) => [groupId, ...prev]);
    } else {
      const group = findGroup(existingGroupId);
      if (!group) return;
      groupId = group.id;
      joinGroup(groupId); // leaders are members too (does nothing if already joined)
    }

    // Update the screen right away...
    setLeaderApplication({ groupId, groupName, isNewGroup });

    // ...then save to Supabase in the background.
    if (!userId) return;
    supabase
      .from("leader_applications")
      .insert({
        user_id: userId,
        group_id: groupId,
        new_group_name: isNewGroup ? groupName : null,
        city: isNewGroup ? city : null,
        referrals,
        contact_email: contactEmail,
        status: "approved", // demo only; a real app would start at "pending"
      })
      .then(({ error }) => {
        if (error)
          console.warn("Saving leader application failed:", error.message);
      });
  };

  // Figma 6 Create: save the name, time and location (-> Figma 7).
  const finishNewGroup = ({
    name,
    time,
    location,
  }: {
    name: string;
    time: string;
    location: string;
  }) => {
    if (!leaderApplication) return;
    const id = leaderApplication.groupId;

    setCreatedGroups((prev) =>
      prev.map((group) =>
        group.id === id
          ? buildNewGroup(
              id,
              name.trim(),
              group.city,
              time.trim(),
              location.trim(),
              group.leader,
            )
          : group,
      ),
    );
    setLeaderApplication(null);
    updateApplication(id, {
      new_group_name: name.trim(),
      group_time: time.trim(),
      group_location: location.trim(),
      status: "accepted",
    });
  };

  // Figma 6 Delete: remove the new group everywhere.
  const deleteNewGroup = () => {
    if (!leaderApplication) return;
    const id = leaderApplication.groupId;
    setCreatedGroups((prev) => prev.filter((group) => group.id !== id));
    setLedGroupIds((prev) => prev.filter((groupId) => groupId !== id));
    setJoinedGroupIds((prev) => prev.filter((groupId) => groupId !== id));
    setLeaderApplication(null);
    updateApplication(id, { status: "deleted" });
  };

  // Figma 9 Accept -> Figma 10 (the card's badge turns into LEADER).
  const acceptLeaderStatus = () => {
    if (!leaderApplication) return;
    const id = leaderApplication.groupId;
    setLedGroupIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setLeaderApplication(null);
    updateApplication(id, { status: "accepted" });
  };

  // Figma 9 Reject: they stay a member, and the banner goes away.
  const rejectLeaderStatus = () => {
    if (!leaderApplication) return;
    const id = leaderApplication.groupId;
    setLeaderApplication(null);
    updateApplication(id, { status: "rejected" });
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
        updateUsername,
        avatarId,
        updateAvatar,
        caseInfo,
        setCaseInfo,
        joinedGroupIds,
        joinGroup,
        leaveGroup,
        sentMessages,
        sendMessage,
        channelIcons,
        setChannelIcon,
        leaderApplication,
        ledGroupIds,
        findGroup,
        rememberGroups,
        submitLeaderApplication,
        finishNewGroup,
        deleteNewGroup,
        acceptLeaderStatus,
        rejectLeaderStatus,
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
