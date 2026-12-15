import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { loadBackend } from '@/lib/backend';
import { useUserProfile } from '@/hooks/useUserProfile';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { connect } = useUserProfile();

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};

    (async () => {
      try {
        // The shared account state is settled first, so the page behind this
        // gate never renders with a stale "signed out" answer.
        await connect();
        const supabase = await loadBackend();
        if (cancelled) return;

        // Check for existing session first
        const { data: { session } } = await supabase.auth.getSession();
        if (cancelled) return;
        setIsAuthenticated(!!session);
        setLoading(false);

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
          setIsAuthenticated(!!next);
          setLoading(false);
        });
        unsubscribe = () => subscription.unsubscribe();
        if (cancelled) unsubscribe();
      } catch {
        if (!cancelled) {
          setIsAuthenticated(false);
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [connect]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
