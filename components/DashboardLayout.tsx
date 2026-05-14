"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { LoadingSpinner } from "./Loading";
import type { User, Profile } from "@/lib/types";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          router.push("/login");
          return;
        }

        setUser({
          id: session.user.id,
          email: session.user.email,
          user_metadata: session.user.user_metadata,
        });

        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        if (profileData) {
          setProfile(profileData);
        } else {
          setProfile({
            id: session.user.id,
            full_name: session.user.user_metadata?.full_name || "",
            email: session.user.email || "",
            role: "user",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }

        setLoading(false);
      } catch (error) {
        console.error("Auth check failed:", error);
        router.push("/login");
      }
    };

    checkAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!session) {
          router.push("/login");
        } else {
          setUser({
            id: session.user.id,
            email: session.user.email,
            user_metadata: session.user.user_metadata,
          });

          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single();

          if (profileData) {
            setProfile(profileData);
          }
        }
      }
    );

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user || !profile) {
    return <LoadingSpinner />;
  }

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar onLogout={handleLogout} role={profile.role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar
          userName={profile.full_name || user.email?.split("@")[0]}
          userEmail={user.email}
          role={profile.role}
        />
        <main className="flex-1 overflow-auto bg-gradient-to-br from-black via-zinc-950 to-black">
          <div className="min-h-full p-4 md:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
};
