import { useState, useEffect, useRef, useCallback, createContext, useContext, ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { initialAuthUrl, isAuthReturn } from "@/lib/emailVerification";
import { hasSessionHint, loadBackend } from "@/lib/backend";

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  preferences: {
    emailNotifications?: boolean;
    marketingEmails?: boolean;
    progressUpdates?: boolean;
  };
}

interface UserProfileContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  /**
   * Loads the account library and starts following the sign-in state.
   * Safe to call many times; resolves once the current sign-in is known.
   */
  connect: () => Promise<void>;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export const UserProfileProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  // Visitors with no stored sign-in are known to be signed out straight away.
  const [loading, setLoading] = useState(() => hasSessionHint());
  const connecting = useRef<Promise<void> | null>(null);

  const fetchProfile = async (userId: string) => {
    const supabase = await loadBackend();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.error("Error fetching profile:", error);
      return null;
    }

    // Parse preferences safely
    if (data) {
      const preferences = typeof data.preferences === 'object' && data.preferences !== null
        ? data.preferences as Profile['preferences']
        : {};
      return { ...data, preferences } as Profile;
    }
    return null;
  };

  const refreshProfile = async () => {
    if (user) {
      const profileData = await fetchProfile(user.id);
      setProfile(profileData);
    }
  };

  const connect = useCallback((): Promise<void> => {
    if (connecting.current) return connecting.current;
    connecting.current = (async () => {
      const supabase = await loadBackend();

      // Handle "Remember me" - sign out if browser was closed without remember me
      const shouldForgetSession = () => {
        const rememberMe = localStorage.getItem("valorform_remember_me");
        const sessionActive = sessionStorage.getItem("valorform_session_active");
        // If not remembered AND no active session marker (browser was closed), forget
        return !rememberMe && !sessionActive && !isAuthReturn(initialAuthUrl);
      };

      // Follows sign-in and sign-out for as long as the page is open.
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_IN" && session) {
          sessionStorage.setItem("valorform_session_active", "true");
        }
        setUser(session?.user ?? null);

        if (session?.user) {
          // Defer profile fetch to avoid deadlock
          setTimeout(() => {
            fetchProfile(session.user.id).then(setProfile);
          }, 0);
        } else {
          setProfile(null);
        }
        setLoading(false);
      });

      // Check for existing session
      const { data: { session } } = await supabase.auth.getSession();
      if (session && shouldForgetSession()) {
        // User didn't check "remember me" and browser was reopened - sign out
        await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data: { user: verifiedUser } } = session
        ? await supabase.auth.getUser()
        : { data: { user: null } };
      setUser(verifiedUser);
      if (verifiedUser) {
        // Keep session marker alive for this browser session
        sessionStorage.setItem("valorform_session_active", "true");
        fetchProfile(verifiedUser.id).then(setProfile);
      }
      setLoading(false);
    })().catch((error) => {
      // The library could not be fetched (offline): treat as signed out, allow a retry.
      console.error("Account check failed:", error instanceof Error ? error.name : "unknown");
      connecting.current = null;
      setLoading(false);
    });
    return connecting.current;
  }, []);

  useEffect(() => {
    if (hasSessionHint()) void connect();
  }, [connect]);

  return (
    <UserProfileContext.Provider value={{ user, profile, loading, refreshProfile, connect }}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error("useUserProfile must be used within a UserProfileProvider");
  }
  return context;
};

/** For pages where a visitor signs in: follow the account from the moment the page opens. */
export const useConnectAccount = () => {
  const { connect } = useUserProfile();
  useEffect(() => {
    void connect();
  }, [connect]);
};
