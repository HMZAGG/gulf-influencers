"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { LoadingSpinner } from "@/components/Loading";
import { EmptyState } from "@/components/ErrorState";
import { useRequireRole, useTasks } from "@/lib/hooks";
import { supabase } from "@/lib/supabase";
import { showSuccess, showError } from "@/lib/toast";
import { Upload, Download, CheckCircle2, Clock } from "lucide-react";
import type { ProofSubmission } from "@/lib/types";

export default function SubmissionsPage() {
  const { profile, loading: authLoading } = useRequireRole(["employee", "influencer"]);
  const { tasks } = useTasks({ assignedTo: profile?.id });
  const [submissions, setSubmissions] = useState<ProofSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!profile) return;

      try {
        const { data, error } = await supabase
          .from("proof_submissions")
          .select("*")
          .eq("user_id", profile.id);

        if (error) throw error;

        setSubmissions(data || []);
      } catch (error) {
        console.error("Failed to fetch submissions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [profile]);

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    taskId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    setUploading(true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${profile.id}-${taskId}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("task-proofs")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("task-proofs")
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase
        .from("proof_submissions")
        .insert({
          task_id: taskId,
          user_id: profile.id,
          file_url: publicUrl,
          status: "pending",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      if (insertError) throw insertError;

      showSuccess("Proof uploaded successfully!");
      setSelectedTask(null);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to upload proof");
    } finally {
      setUploading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  const pendingSubmissions = submissions.filter((s) => s.status === "pending");
  const approvedSubmissions = submissions.filter((s) => s.status === "approved");
  const rejectedSubmissions = submissions.filter((s) => s.status === "rejected");

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Task Submissions</h1>
          <p className="text-zinc-400">Upload proof of task completion</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Pending Review</p>
                <p className="text-3xl font-bold">{pendingSubmissions.length}</p>
              </div>
              <Clock className="h-12 w-12 text-yellow-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Approved</p>
                <p className="text-3xl font-bold text-green-400">
                  {approvedSubmissions.length}
                </p>
              </div>
              <CheckCircle2 className="h-12 w-12 text-green-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Rejected</p>
                <p className="text-3xl font-bold text-red-400">
                  {rejectedSubmissions.length}
                </p>
              </div>
              <Upload className="h-12 w-12 text-red-500/20" />
            </CardContent>
          </Card>
        </div>

        {/* Available Tasks to Submit */}
        {tasks.filter(
          (t) =>
            t.status === "in_progress" &&
            !submissions.find((s) => s.task_id === t.id)
        ).length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Submit Proof</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasks
                  .filter(
                    (t) =>
                      t.status === "in_progress" &&
                      !submissions.find((s) => s.task_id === t.id)
                  )
                  .map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg"
                    >
                      <div>
                        <p className="font-semibold">{task.title}</p>
                        <p className="text-sm text-zinc-500">
                          {task.description}
                        </p>
                      </div>
                      <label className="flex items-center gap-2">
                        <input
                          type="file"
                          onChange={(e) => handleFileUpload(e, task.id)}
                          disabled={uploading}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={(e) => {
                            const input =
                              e.currentTarget.parentElement?.querySelector(
                                "input"
                              ) as HTMLInputElement;
                            input?.click();
                          }}
                          disabled={uploading}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload
                        </Button>
                      </label>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submission History */}
        <Card>
          <CardHeader>
            <CardTitle>Submission History</CardTitle>
          </CardHeader>
          <CardContent>
            {submissions.length === 0 ? (
              <EmptyState message="No submissions yet" />
            ) : (
              <div className="space-y-4">
                {submissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg"
                  >
                    <div>
                      <p className="font-semibold">Task #{submission.task_id.slice(0, 8)}</p>
                      <p className="text-sm text-zinc-500">
                        Submitted{" "}
                        {new Date(submission.created_at).toLocaleDateString()}
                      </p>
                      {submission.rejection_reason && (
                        <p className="text-sm text-red-400 mt-1">
                          Reason: {submission.rejection_reason}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <a
                        href={submission.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-zinc-700 rounded transition-colors"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          submission.status === "approved"
                            ? "bg-green-900/30 text-green-300"
                            : submission.status === "rejected"
                              ? "bg-red-900/30 text-red-300"
                              : "bg-yellow-900/30 text-yellow-300"
                        }`}
                      >
                        {submission.status}
                      </span>
                    </div>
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