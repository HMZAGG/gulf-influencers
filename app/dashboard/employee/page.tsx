"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { LoadingSpinner } from "@/components/Loading";
import { useRequireRole, useTasks } from "@/lib/hooks";
import { supabase } from "@/lib/supabase";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { CheckSquare2, Clock, AlertCircle, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function EmployeeDashboard() {
  const { profile, loading: authLoading } = useRequireRole(["employee"]);
  const { tasks } = useTasks({ assignedTo: profile?.id });
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!profile) return;

      try {
        const [pendingRes, inProgressRes, completedRes] = await Promise.all([
          supabase
            .from("tasks")
            .select("*", { count: "exact" })
            .eq("assigned_to", profile.id)
            .eq("status", "pending"),
          supabase
            .from("tasks")
            .select("*", { count: "exact" })
            .eq("assigned_to", profile.id)
            .eq("status", "in_progress"),
          supabase
            .from("tasks")
            .select("*", { count: "exact" })
            .eq("assigned_to", profile.id)
            .eq("status", "completed"),
        ]);

        setStats({
          pendingTasks: pendingRes.count || 0,
          inProgressTasks: inProgressRes.count || 0,
          completedTasks: completedRes.count || 0,
          totalTasks: (pendingRes.count || 0) + (inProgressRes.count || 0) + (completedRes.count || 0),
          chartData: [
            { week: "Week 1", completed: 2, pending: 3 },
            { week: "Week 2", completed: 4, pending: 2 },
            { week: "Week 3", completed: 6, pending: 1 },
            { week: "Week 4", completed: 5, pending: 2 },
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
            <h1 className="text-4xl font-bold mb-2">Employee Dashboard</h1>
            <p className="text-zinc-400">Manage your assigned tasks</p>
          </div>
          <Link href="/tasks">
            <Button>View All Tasks</Button>
          </Link>
        </div>

        {/* Task Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Total Tasks</p>
                <p className="text-3xl font-bold">{stats?.totalTasks || 0}</p>
              </div>
              <CheckSquare2 className="h-12 w-12 text-blue-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-400">
                  {stats?.pendingTasks || 0}
                </p>
              </div>
              <AlertCircle className="h-12 w-12 text-yellow-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">In Progress</p>
                <p className="text-3xl font-bold text-blue-400">
                  {stats?.inProgressTasks || 0}
                </p>
              </div>
              <Clock className="h-12 w-12 text-blue-500/20" />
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
        </div>

        {/* Progress Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Weekly Progress</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.chartData ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#10b981"
                    dot={{ fill: "#10b981" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="pending"
                    stroke="#f59e0b"
                    dot={{ fill: "#f59e0b" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>

        {/* Active Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>My Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-zinc-400 text-center py-8">No tasks assigned</p>
            ) : (
              <div className="space-y-3">
                {tasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{task.title}</p>
                      <p className="text-sm text-zinc-500">{task.description}</p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        task.status === "completed"
                          ? "bg-green-900 text-green-200"
                          : task.status === "in_progress"
                            ? "bg-blue-900 text-blue-200"
                            : "bg-yellow-900 text-yellow-200"
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}