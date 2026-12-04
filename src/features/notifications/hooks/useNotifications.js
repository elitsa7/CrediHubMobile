import { useCallback, useEffect, useId, useRef, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../auth/context/AuthContext";

export function useNotifications() {
  const { user } = useAuth();
  const userId = user?.id;
  const instanceId = useId().replace(/:/g, "");
  const channelCounter = useRef(0);

  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  const fetchNotifications = useCallback(
    async (isRefresh = false) => {
      if (!userId) {
        setNotifications([]);
        setIsLoading(false);
        setRefreshing(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        setNotifications(data ?? []);
      } catch (error) {
        console.error("[NOTIFICATIONS] Fetch failed:", error.message);
        setError(error.message);
      } finally {
        setIsLoading(false);
        setRefreshing(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    let isMounted = true;

    if (!userId) {
      return () => {
        isMounted = false;
      };
    }

    const loadNotifications = async () => {
      await fetchNotifications();
    };

    loadNotifications();

    channelCounter.current += 1;

    const channel = supabase
      .channel(
        `notifications-${userId}-${instanceId}-${channelCounter.current}`,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          if (isMounted) {
            fetchNotifications();
          }
        },
      )
      .subscribe((status, error) => {
        if (status === "SUBSCRIBED") {
          console.info("[NOTIFICATIONS] Realtime connected");
          return;
        }

        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.warn(
            `[NOTIFICATIONS] Realtime connection issue: ${status}`,
            error?.message ?? "",
          );
        }
      });

    return () => {
      isMounted = false;
      void supabase.removeChannel(channel);
    };
  }, [userId, fetchNotifications, instanceId]);

  const refreshNotifications = useCallback(() => {
    fetchNotifications(true);
  }, [fetchNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    const readAt = new Date().toISOString();
    const { error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: readAt,
      })
      .eq("id", notificationId);

    if (error) {
      console.error("[NOTIFICATIONS] Mark as read failed:", error.message);
      return false;
    }

    setNotifications((current) =>
      current.map((notification) =>
        notification.id === notificationId
          ? {
              ...notification,
              is_read: true,
              read_at: readAt,
            }
          : notification,
      ),
    );

    return true;
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!userId) {
      return false;
    }

    const readAt = new Date().toISOString();

    const { error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: readAt,
      })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) {
      console.error("[NOTIFICATIONS] Mark all as read failed:", error.message);
      return false;
    }

    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        is_read: true,
        read_at: notification.read_at ?? readAt,
      })),
    );

    return true;
  }, [userId]);

  const deleteNotification = useCallback(async (notificationId) => {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);

    if (error) {
      console.error("[NOTIFICATIONS] Delete failed:", error.message);
      return false;
    }

    setNotifications((current) =>
      current.filter((notification) => notification.id !== notificationId),
    );

    return true;
  }, []);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    refreshing,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}
