import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type {
  User,
  Profile,
  Task,
  Campaign,
  Reward,
  Withdrawal,
  Notification,
  UserRole,
} from "@/lib/types";

export const useAuth = () => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setUser(null);
        setProfile(null);
      } else {
        setUser({
          id: session.user.id,
          email: session.user.email,
          user_metadata: session.user.user_metadata,
        });

        // Fetch profile
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        if (profileData) {
          setProfile(profileData);
        }
      }
      setLoading(false);
    };

    checkAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!session) {
          setUser(null);
          setProfile(null);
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
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push("/login");
  };

  const refetch = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session) {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }
    }
  };

  return { user, profile, loading, logout, refetch };
};

export const useRequireAuth = () => {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  return { user, profile, loading };
};

export const useRequireRole = (requiredRoles: UserRole[]) => {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (!loading && (!user || !profile || !requiredRoles.includes(profile.role))) {
      router.push("/dashboard");
    }
  }, [user, profile, loading, router, requiredRoles]);

  return { user, profile, loading };
};

export const useTasks = (filters?: { status?: string; assignedTo?: string }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError(null);

        let query = supabase.from("tasks").select("*");

        if (filters?.status) {
          query = query.eq("status", filters.status);
        }
        if (filters?.assignedTo) {
          query = query.eq("assigned_to", filters.assignedTo);
        }

        const { data, error: tasksError } = await query.order("created_at", {
          ascending: false,
        });

        if (tasksError) throw tasksError;

        setTasks(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [filters?.status, filters?.assignedTo]);

  return { tasks, loading, error };
};

export const useCampaigns = (filters?: { status?: string; createdBy?: string }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        setError(null);

        let query = supabase.from("campaigns").select("*");

        if (filters?.status) {
          query = query.eq("status", filters.status);
        }
        if (filters?.createdBy) {
          query = query.eq("created_by", filters.createdBy);
        }

        const { data, error: campaignsError } = await query.order("created_at", {
          ascending: false,
        });

        if (campaignsError) throw campaignsError;

        setCampaigns(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load campaigns");
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, [filters?.status, filters?.createdBy]);

  return { campaigns, loading, error };
};

export const useRewards = (userId?: string) => {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        setLoading(true);
        setError(null);

        let query = supabase.from("rewards").select("*");

        if (userId) {
          query = query.eq("user_id", userId);
        }

        const { data, error: rewardsError } = await query.order("created_at", {
          ascending: false,
        });

        if (rewardsError) throw rewardsError;

        setRewards(data || []);
        const totalAmount = (data || []).reduce((sum, r) => sum + r.amount, 0);
        setTotal(totalAmount);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load rewards");
      } finally {
        setLoading(false);
      }
    };

    fetchRewards();
  }, [userId]);

  return { rewards, loading, error, total };
};

export const useNotifications = (userId?: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!userId) return;

        const { data, error: notifError } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(50);

        if (notifError) throw notifError;

        setNotifications(data || []);
        const unread = (data || []).filter((n) => !n.read).length;
        setUnreadCount(unread);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [userId]);

  const markAsRead = async (notificationId: string) => {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", notificationId);

    if (!error) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  };

  return { notifications, loading, error, unreadCount, markAsRead };
};

export const useWithdrawals = (userId?: string) => {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!userId) return;

        const { data, error: withdrawError } = await supabase
          .from("withdrawals")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (withdrawError) throw withdrawError;

        setWithdrawals(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load withdrawals");
      } finally {
        setLoading(false);
      }
    };

    fetchWithdrawals();
  }, [userId]);

  return { withdrawals, loading, error };
};
