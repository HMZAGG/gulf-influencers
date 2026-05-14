"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { LoadingSpinner, CardSkeleton, TableSkeleton } from "@/components/Loading";
import { ErrorState, EmptyState } from "@/components/ErrorState";
import type { Task } from "@/lib/types";
import { CheckCircle2, Circle, AlertCircle } from "lucide-react";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "in_progress" | "completed">("all");

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  async function fetchTasks() {
    try {
      setLoading(true);
      setError(null);

      let query = supabase.from("tasks").select("*");

      if (filter !== "all") {
        query = query.eq("status", filter);
      }

      const { data, error: tasksError } = await query;

      if (tasksError) throw tasksError;

      setTasks(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-400" />;
      case "in_progress":
        return <AlertCircle className="h-5 w-5 text-blue-400" />;
      default:
        return <Circle className="h-5 w-5 text-zinc-500" />;
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Tasks Management</h1>
        <p className="text-zinc-400">View and manage all available tasks</p>
      </div>

      {error && <ErrorState message={error} onRetry={fetchTasks} />}

      {/* Filter Buttons */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "pending", "in_progress", "completed"].map((status) => (
          <Button
            key={status}
            variant={filter === status ? "primary" : "secondary"}
            size="sm"
            onClick={() => setFilter(status as any)}
          >
            {status.replace("_", " ").toUpperCase()}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 bg-zinc-900 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState message="No tasks found. Try changing the filter." />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <Card key={task.id} className="hover:border-zinc-700 transition-colors">
              <CardContent>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(task.status)}
                      <h3 className="text-lg font-bold">{task.title}</h3>
                    </div>
                    <p className="text-zinc-400 mb-3">{task.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-blue-400 font-semibold">
                        Reward: ${task.reward.toFixed(2)}
                      </span>
                      <span className="text-zinc-500">
                        {new Date(task.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-lg text-sm font-semibold ${
                        task.status === "completed"
                          ? "bg-green-900/30 text-green-300 border border-green-700"
                          : task.status === "in_progress"
                            ? "bg-blue-900/30 text-blue-300 border border-blue-700"
                            : "bg-zinc-800 text-zinc-300 border border-zinc-700"
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}