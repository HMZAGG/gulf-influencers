"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input, Label, Textarea, Select } from "@/components/Form";
import { LoadingSpinner } from "@/components/Loading";
import { ErrorState } from "@/components/ErrorState";
import { useRequireRole, useCampaigns } from "@/lib/hooks";
import { supabase } from "@/lib/supabase";
import { showSuccess, showError } from "@/lib/toast";
import { Plus, Calendar, DollarSign, Trash2 } from "lucide-react";
import type { Campaign } from "@/lib/types";

export default function CampaignsPage() {
  const { profile, loading: authLoading } = useRequireRole(["admin"]);
  const { campaigns, loading: campaignsLoading, error } = useCampaigns();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    brand: "",
    budget: "",
    start_date: "",
    end_date: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (!profile) throw new Error("Not authenticated");

      const { error: insertError } = await supabase.from("campaigns").insert({
        title: formData.title,
        description: formData.description,
        brand: formData.brand,
        budget: parseFloat(formData.budget),
        start_date: formData.start_date,
        end_date: formData.end_date,
        status: "draft",
        created_by: profile.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (insertError) throw insertError;

      showSuccess("Campaign created successfully!");
      setFormData({
        title: "",
        description: "",
        brand: "",
        budget: "",
        start_date: "",
        end_date: "",
      });
      setShowForm(false);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to create campaign");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (campaignId: string) => {
    if (!confirm("Are you sure?")) return;

    try {
      const { error } = await supabase
        .from("campaigns")
        .delete()
        .eq("id", campaignId);

      if (error) throw error;
      showSuccess("Campaign deleted");
    } catch (err) {
      showError("Failed to delete campaign");
    }
  };

  if (authLoading || campaignsLoading) {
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
            <h1 className="text-4xl font-bold mb-2">Campaigns</h1>
            <p className="text-zinc-400">Create and manage marketing campaigns</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </div>

        {error && <ErrorState message={error} />}

        {/* Create Campaign Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create New Campaign</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Campaign Title</Label>
                    <Input
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      placeholder="Enter campaign title"
                    />
                  </div>

                  <div>
                    <Label>Brand Name</Label>
                    <Input
                      required
                      value={formData.brand}
                      onChange={(e) =>
                        setFormData({ ...formData, brand: e.target.value })
                      }
                      placeholder="Brand or company name"
                    />
                  </div>
                </div>

                <div>
                  <Label>Description</Label>
                  <Textarea
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Describe the campaign"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Budget ($)</Label>
                    <Input
                      required
                      type="number"
                      value={formData.budget}
                      onChange={(e) =>
                        setFormData({ ...formData, budget: e.target.value })
                      }
                      placeholder="0.00"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <Label>Start Date</Label>
                    <Input
                      required
                      type="date"
                      value={formData.start_date}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          start_date: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>End Date</Label>
                    <Input
                      required
                      type="date"
                      value={formData.end_date}
                      onChange={(e) =>
                        setFormData({ ...formData, end_date: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" isLoading={submitting}>
                    Create Campaign
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Campaigns List */}
        {campaigns.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-zinc-400 mb-4">No campaigns yet</p>
              <Button onClick={() => setShowForm(true)}>Create First Campaign</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign: Campaign) => (
              <Card key={campaign.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="line-clamp-2">{campaign.title}</CardTitle>
                  <p className="text-sm text-zinc-500">{campaign.brand}</p>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-zinc-400 mb-4 line-clamp-2">
                    {campaign.description}
                  </p>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-blue-400" />
                      <span className="text-sm font-semibold">
                        Budget: ${campaign.budget.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-green-400" />
                      <span className="text-xs text-zinc-400">
                        {new Date(campaign.start_date).toLocaleDateString()} -{" "}
                        {new Date(campaign.end_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      campaign.status === "active"
                        ? "bg-green-900/30 text-green-300"
                        : campaign.status === "completed"
                          ? "bg-blue-900/30 text-blue-300"
                          : "bg-yellow-900/30 text-yellow-300"
                    }`}
                  >
                    {campaign.status}
                  </span>
                </CardContent>
                <div className="border-t border-zinc-800 pt-4">
                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full"
                    onClick={() => handleDelete(campaign.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}