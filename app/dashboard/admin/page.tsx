"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { LoadingSpinner } from "@/components/Loading";
import { useRequireRole } from "@/lib/hooks";
import { supabase } from "@/lib/supabase";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  Zap,
  TrendingUp,
  Award,
  DollarSign,
  Clock,
} from "lucide-react";

export default function AdminDashboard() {
  const { loading: authLoading } = useRequireRole(["admin"]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, tasksRes, campaignsRes] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact" }),
          supabase.from("tasks").select("*", { count: "exact" }),
          supabase.from("campaigns").select("*", { count: "exact" }),
        ]);

        const totalUsers = usersRes.count || 0;
        const totalTasks = tasksRes.count || 0;
        const totalCampaigns = campaignsRes.count || 0;

        // Get role distribution
        const roleData = await supabase
          .from("profiles")
          .select("role")
          .then((res) => {
            const counts: Record<string, number> = {};
            res.data?.forEach((p) => {
              counts[p.role] = (counts[p.role] || 0) + 1;
            });
            return Object.entries(counts).map(([role, count]) => ({
              name: role.charAt(0).toUpperCase() + role.slice(1),
              value: count,
            }));
          });

        setStats({
          totalUsers,
          totalTasks,
          totalCampaigns,
          roleData,
          revenueChart: [
            { month: "Jan", revenue: 4000 },
            { month: "Feb", revenue: 3000 },
            { month: "Mar", revenue: 2000 },
            { month: "Apr", revenue: 2780 },
            { month: "May", revenue: 1890 },
            { month: "Jun", revenue: 2390 },
          ],
        });
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-zinc-400">Overview of platform metrics and performance</p>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Total Users</p>
                <p className="text-3xl font-bold">{stats?.totalUsers || 0}</p>
              </div>
              <Users className="h-12 w-12 text-blue-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Active Tasks</p>
                <p className="text-3xl font-bold">{stats?.totalTasks || 0}</p>
              </div>
              <Zap className="h-12 w-12 text-yellow-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Campaigns</p>
                <p className="text-3xl font-bold">{stats?.totalCampaigns || 0}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-green-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Pending</p>
                <p className="text-3xl font-bold">12</p>
              </div>
              <Clock className="h-12 w-12 text-orange-500/20" />
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.revenueChart ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats.revenueChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1f2937",
                        border: "1px solid #374151",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3b82f6"
                      dot={{ fill: "#3b82f6" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : null}
            </CardContent>
          </Card>

          {/* User Roles Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>User Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.roleData ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stats.roleData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stats.roleData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-b-0">
                  <div>
                    <p className="font-medium">User activity #{i}</p>
                    <p className="text-xs text-zinc-500">2 hours ago</p>
                  </div>
                  <span className="text-sm text-blue-400">View</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}