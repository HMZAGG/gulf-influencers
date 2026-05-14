"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { LoadingSpinner } from "@/components/Loading";
import { EmptyState } from "@/components/ErrorState";
import { useRequireAuth, useNotifications } from "@/lib/hooks";
import { Bell, Trash2, CheckCircle2 } from "lucide-react";

export default function NotificationsPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const { notifications, loading, unreadCount, markAsRead } = useNotifications(
    user?.id
  );
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (notificationId: string) => {
    setDeleting(notificationId);
    // Add deletion logic here
    setDeleting(null);
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId);
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "task":
        return "📋";
      case "reward":
        return "🎁";
      case "campaign":
        return "📢";
      default:
        return "ℹ️";
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "task":
        return "border-blue-900";
      case "reward":
        return "border-green-900";
      case "campaign":
        return "border-purple-900";
      default:
        return "border-zinc-800";
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Notifications</h1>
            <p className="text-zinc-400">
              You have {unreadCount} unread notification
              {unreadCount !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {notifications.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Bell className="h-12 w-12 text-zinc-600 mx-auto mb-4 opacity-50" />
              <EmptyState message="No notifications yet" />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <Card
                key={notification.id}
                className={`border-l-4 ${getNotificationColor(
                  notification.type
                )} ${!notification.read ? "bg-blue-900/10" : ""}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="text-2xl mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">
                          {notification.title}
                        </h3>
                        <p className="text-sm text-zinc-400 mb-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {new Date(notification.created_at).toLocaleDateString()}{" "}
                          {new Date(notification.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!notification.read && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="flex items-center gap-2"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Mark Read
                        </Button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        disabled={deleting === notification.id}
                        className="p-2 hover:bg-red-900/20 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}