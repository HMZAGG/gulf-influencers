"use client";

import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { LoadingSpinner } from "@/components/Loading";
import { EmptyState } from "@/components/ErrorState";
import { useRequireAuth, useRewards } from "@/lib/hooks";
import { TrendingUp, Calendar, DollarSign } from "lucide-react";

export default function RewardsPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const { rewards, loading, total } = useRewards(user?.id);

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  const categories = {
    earned: rewards.filter((r) => r.status === "earned"),
    claimed: rewards.filter((r) => r.status === "claimed"),
    withdrawn: rewards.filter((r) => r.status === "withdrawn"),
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Rewards History</h1>
          <p className="text-zinc-400">Track all your earnings and rewards</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Total Earned</p>
                <p className="text-3xl font-bold text-green-400">
                  ${total.toFixed(2)}
                </p>
                <p className="text-xs text-zinc-500 mt-2">
                  {rewards.length} transactions
                </p>
              </div>
              <TrendingUp className="h-12 w-12 text-green-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Claimed</p>
                <p className="text-3xl font-bold text-blue-400">
                  ${categories.claimed
                    .reduce((sum, r) => sum + r.amount, 0)
                    .toFixed(2)}
                </p>
                <p className="text-xs text-zinc-500 mt-2">
                  {categories.claimed.length} rewards
                </p>
              </div>
              <DollarSign className="h-12 w-12 text-blue-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Withdrawn</p>
                <p className="text-3xl font-bold text-purple-400">
                  ${categories.withdrawn
                    .reduce((sum, r) => sum + r.amount, 0)
                    .toFixed(2)}
                </p>
                <p className="text-xs text-zinc-500 mt-2">
                  {categories.withdrawn.length} transactions
                </p>
              </div>
              <Calendar className="h-12 w-12 text-purple-500/20" />
            </CardContent>
          </Card>
        </div>

        {/* Rewards List */}
        <Card>
          <CardHeader>
            <CardTitle>All Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            {rewards.length === 0 ? (
              <EmptyState message="No rewards yet. Complete tasks to earn rewards!" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      <th className="text-left py-3 px-4 font-semibold text-sm">
                        Date
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm">
                        Task
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm">
                        Amount
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-sm">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rewards.map((reward) => (
                      <tr key={reward.id} className="border-b border-zinc-800 hover:bg-zinc-800/30 transition">
                        <td className="py-3 px-4 text-sm">
                          {new Date(reward.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          Task #{reward.task_id.slice(0, 8)}
                        </td>
                        <td className="py-3 px-4 text-sm font-semibold">
                          ${reward.amount.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              reward.status === "withdrawn"
                                ? "bg-green-900/30 text-green-300"
                                : reward.status === "claimed"
                                  ? "bg-blue-900/30 text-blue-300"
                                  : "bg-yellow-900/30 text-yellow-300"
                            }`}
                          >
                            {reward.status.charAt(0).toUpperCase() +
                              reward.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}