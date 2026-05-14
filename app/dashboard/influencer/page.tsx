"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { LoadingSpinner } from "@/components/Loading";
import { useRequireRole, useRewards } from "@/lib/hooks";
import { supabase } from "@/lib/supabase";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Gift, Zap, TrendingUp, Clock, DollarSign } from "lucide-react";
import Link from "next/link";

export default function InfluencerDashboard() {
  const { profile, loading: authLoading } = useRequireRole(["influencer"]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { rewards, total: totalRewards } = useRewards(profile?.id);

  useEffect(() => {
    const fetchStats = async () => {
      if (!profile) return;

      try {
        const [tasksRes, completedRes] = await Promise.all([
          supabase
            .from("tasks")
            .select("*", { count: "exact" })
            .eq("assigned_to", profile.id),
          supabase
            .from("tasks")
            .select("*", { count: "exact" })
            .eq("assigned_to", profile.id)
            .eq("status", "completed"),
        ]);

        setStats({
          totalTasks: tasksRes.count || 0,
          completedTasks: completedRes.count || 0,
          earnedThisMonth: 4250,
          chartData: [
            { day: "Mon", earnings: 100 },
            { day: "Tue", earnings: 200 },
            { day: "Wed", earnings: 150 },
            { day: "Thu", earnings: 300 },
            { day: "Fri", earnings: 250 },
            { day: "Sat", earnings: 180 },
            { day: "Sun", earnings: 220 },
          ],
        });
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [profile]);

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Influencer Dashboard</h1>
            <p className="text-zinc-400">Track your tasks and earnings</p>
          </div>
          <Link href="/tasks">
            <Button>View All Tasks</Button>
          </Link>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Assigned Tasks</p>
                <p className="text-3xl font-bold">{stats?.totalTasks || 0}</p>
              </div>
              <Zap className="h-12 w-12 text-yellow-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Completed</p>
                <p className="text-3xl font-bold text-green-400">
                  {stats?.completedTasks || 0}
                </p>
              </div>
              <TrendingUp className="h-12 w-12 text-green-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">This Month</p>
                <p className="text-3xl font-bold text-blue-400">
                  ${stats?.earnedThisMonth || 0}
                </p>
              </div>
              <Clock className="h-12 w-12 text-blue-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Total Rewards</p>
                <p className="text-3xl font-bold text-purple-400">
                  ${totalRewards.toFixed(2)}
                </p>
              </div>
              <Gift className="h-12 w-12 text-purple-500/20" />
            </CardContent>
          </Card>
        </div>

        {/* Earnings Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.chartData ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stats.chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1f2937",
                        border: "1px solid #374151",
                      }}
                    />
                    <Bar dataKey="earnings" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/tasks" className="block">
                <Button variant="secondary" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Find Tasks
                </Button>
              </Link>
              <Link href="/withdrawals" className="block">
                <Button variant="secondary" className="w-full justify-start">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Withdraw Funds
                </Button>
              </Link>
              <Link href="/rewards" className="block">
                <Button variant="secondary" className="w-full justify-start">
                  <Gift className="h-4 w-4 mr-2" />
                  Rewards History
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
                  <div>
                    <p className="font-medium">Task #{i}</p>
                    <p className="text-xs text-zinc-500">Posted 2 days ago</p>
                  </div>
                  <span className="font-bold text-blue-400">$50</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}