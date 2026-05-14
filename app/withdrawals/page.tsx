"use client";

import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input, Label, Select, Textarea } from "@/components/Form";
import { LoadingSpinner } from "@/components/Loading";
import { EmptyState } from "@/components/ErrorState";
import { useRequireAuth, useWithdrawals, useRewards } from "@/lib/hooks";
import { supabase } from "@/lib/supabase";
import { showSuccess, showError } from "@/lib/toast";
import { DollarSign, Plus, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export default function WithdrawalsPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const { withdrawals, loading: withdrawalsLoading } = useWithdrawals(user?.id);
  const { total: availableRewards } = useRewards(user?.id);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    payment_method: "bank_transfer",
    bank_details: "",
  });

  const totalWithdrawn = withdrawals
    .filter((w) => w.status === "completed")
    .reduce((sum, w) => sum + w.amount, 0);

  const pendingAmount = withdrawals
    .filter((w) => w.status === "pending" || w.status === "approved")
    .reduce((sum, w) => sum + w.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (!user) throw new Error("Not authenticated");

      const amount = parseFloat(formData.amount);

      if (amount > availableRewards) {
        throw new Error(
          `Insufficient rewards. Available: $${availableRewards.toFixed(2)}`
        );
      }

      if (amount < 10) {
        throw new Error("Minimum withdrawal amount is $10");
      }

      const { error } = await supabase.from("withdrawals").insert({
        user_id: user.id,
        amount,
        payment_method: formData.payment_method,
        bank_details: formData.bank_details,
        status: "pending",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      showSuccess("Withdrawal request submitted!");
      setFormData({
        amount: "",
        payment_method: "bank_transfer",
        bank_details: "",
      });
      setShowForm(false);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to submit withdrawal");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || withdrawalsLoading) {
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
            <h1 className="text-4xl font-bold mb-2">Withdrawals</h1>
            <p className="text-zinc-400">Manage your withdrawal requests</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-2" />
            New Withdrawal
          </Button>
        </div>

        {/* Balance Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Available Balance</p>
                <p className="text-3xl font-bold text-green-400">
                  ${(availableRewards - pendingAmount).toFixed(2)}
                </p>
              </div>
              <DollarSign className="h-12 w-12 text-green-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Total Withdrawn</p>
                <p className="text-3xl font-bold">
                  ${totalWithdrawn.toFixed(2)}
                </p>
              </div>
              <CheckCircle2 className="h-12 w-12 text-blue-500/20" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm mb-1">Pending</p>
                <p className="text-3xl font-bold text-yellow-400">
                  ${pendingAmount.toFixed(2)}
                </p>
              </div>
              <Clock className="h-12 w-12 text-yellow-500/20" />
            </CardContent>
          </Card>
        </div>

        {/* Withdrawal Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Request Withdrawal</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Amount ($)</Label>
                    <Input
                      required
                      type="number"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: e.target.value })
                      }
                      placeholder="Enter amount"
                      step="0.01"
                      min="10"
                      max={availableRewards - pendingAmount}
                    />
                    <p className="text-xs text-zinc-500 mt-1">
                      Available: ${(availableRewards - pendingAmount).toFixed(2)} | Minimum: $10
                    </p>
                  </div>

                  <div>
                    <Label>Payment Method</Label>
                    <Select
                      value={formData.payment_method}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          payment_method: e.target.value,
                        })
                      }
                    >
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="paypal">PayPal</option>
                      <option value="crypto">Cryptocurrency</option>
                    </Select>
                  </div>
                </div>

                {formData.payment_method === "bank_transfer" && (
                  <div>
                    <Label>Bank Details</Label>
                    <Textarea
                      value={formData.bank_details}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bank_details: e.target.value,
                        })
                      }
                      placeholder="Enter your bank account details"
                      rows={3}
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button type="submit" isLoading={submitting}>
                    Submit Request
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

        {/* Withdrawal History */}
        <Card>
          <CardHeader>
            <CardTitle>Withdrawal History</CardTitle>
          </CardHeader>
          <CardContent>
            {withdrawals.length === 0 ? (
              <EmptyState message="No withdrawal requests yet" />
            ) : (
              <div className="space-y-4">
                {withdrawals.map((withdrawal) => (
                  <div
                    key={withdrawal.id}
                    className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg"
                  >
                    <div>
                      <p className="font-semibold">
                        ${withdrawal.amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {withdrawal.payment_method.replace("_", " ")}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {new Date(withdrawal.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded font-semibold ${
                        withdrawal.status === "completed"
                          ? "bg-green-900/30 text-green-300"
                          : withdrawal.status === "approved"
                            ? "bg-blue-900/30 text-blue-300"
                            : withdrawal.status === "rejected"
                              ? "bg-red-900/30 text-red-300"
                              : "bg-yellow-900/30 text-yellow-300"
                      }`}
                    >
                      {withdrawal.status.replace("_", " ").toUpperCase()}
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