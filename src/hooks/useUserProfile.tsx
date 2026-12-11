import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { initialAuthUrl, isAuthReturn } from "@/lib/emailVerification";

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
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export const UserProfileProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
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

  useEffect(() => {
    // Handle "Remember me" - sign out if browser was closed without remember me
    const shouldForgetSession = () => {
      const rememberMe = localStorage.getItem("valorform_remember_me");
      const sessionActive = sessionStorage.getItem("valorform_session_active");
      // If not remembered AND no active session marker (browser was closed), forget
      return !rememberMe && !sessionActive && !isAuthReturn(initialAuthUrl);
    };

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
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
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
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
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <UserProfileContext.Provider value={{ user, profile, loading, refreshProfile }}>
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
