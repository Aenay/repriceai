import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) console.error("Supabase auth error:", error);
        setSession(data?.session || null);
      })
      .catch((err) => {
        console.error("Failed to fetch Supabase session:", err);
        setSession(null);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="loading-fullscreen">
        <div className="loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return session ? children : <Navigate to="/login" replace />;
}
