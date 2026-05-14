"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { LoadingSpinner, CardSkeleton } from "@/components/Loading";
import { ErrorState } from "@/components/ErrorState";
import type { Task } from "@/lib/types";

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalRewards: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError(null);

      const { data, error: tasksError } = await supabase
        .from("tasks")
        .select("*");

      if (tasksError) throw tasksError;

      setTasks(data || []);

      const completed = (data || []).filter(
        (t) => t.status === "completed"
      ).length;
      const totalReward = (data || []).reduce((sum, t) => sum + t.reward, 0);

      setStats({
        totalTasks: data?.length || 0,
        completedTasks: completed,
        totalRewards: totalReward,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-4xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-zinc-400">Welcome back! Here's your overview.</p>
      </div>

      {error && <ErrorState message={error} onRetry={fetchData} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent>
            <p className="text-zinc-400 text-sm mb-2">Total Tasks</p>
            <p className="text-4xl font-bold">{stats.totalTasks}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <p className="text-zinc-400 text-sm mb-2">Completed</p>
            <p className="text-4xl font-bold text-green-400">
              {stats.completedTasks}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <p className="text-zinc-400 text-sm mb-2">Total Rewards</p>
            <p className="text-4xl font-bold text-blue-400">
              ${stats.totalRewards.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-zinc-400 text-center py-8">
              No tasks available
            </p>
          ) : (
            <div className="space-y-4">
              {tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg"
                >
                  <div>
                    <h3 className="font-semibold">{task.title}</h3>
                    <p className="text-sm text-zinc-400">
                      {task.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-400">
                      ${task.reward.toFixed(2)}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        task.status === "completed"
                          ? "bg-green-900 text-green-200"
                          : task.status === "in_progress"
                            ? "bg-blue-900 text-blue-200"
                            : "bg-zinc-700 text-zinc-200"
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}