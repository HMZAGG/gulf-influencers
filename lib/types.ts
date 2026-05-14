export type UserRole = "admin" | "influencer" | "employee" | "user";

export type User = {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
};

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  bio?: string;
  role: UserRole;
  phone?: string;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  reward: number;
  status: "pending" | "in_progress" | "completed" | "rejected";
  campaign_id?: string;
  created_by?: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
};

export type Campaign = {
  id: string;
  title: string;
  description: string;
  brand: string;
  budget: number;
  status: "draft" | "active" | "completed" | "cancelled";
  start_date: string;
  end_date: string;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Withdrawal = {
  id: string;
  user_id: string;
  amount: number;
  status: "pending" | "approved" | "rejected" | "completed";
  payment_method: string;
  bank_details?: string;
  created_at: string;
  updated_at: string;
};

export type Reward = {
  id: string;
  user_id: string;
  task_id: string;
  amount: number;
  status: "earned" | "claimed" | "withdrawn";
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "task" | "reward" | "campaign" | "system";
  read: boolean;
  created_at: string;
};

export type ProofSubmission = {
  id: string;
  task_id: string;
  user_id: string;
  file_url: string;
  status: "pending" | "approved" | "rejected";
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
};

export type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refetch: () => Promise<void>;
};
