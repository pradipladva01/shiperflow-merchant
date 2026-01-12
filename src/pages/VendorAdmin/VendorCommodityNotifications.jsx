import React, { useState, useEffect } from "react";
import { api } from "../../utils/axiosUtils";
import RippleButton from "../../components/RippleButton";
import { toast } from "react-toastify";

const VendorCommodityNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Check if date is today
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    // Format date as "Mon DD, YYYY"
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Function to format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const response = await api.get(
          "/vendor/commodity-product-notifications"
        );
        if (
          response.data &&
          response.data.data &&
          response.data.data.notifications
        ) {
          const transformedNotifications = response.data.data.notifications.map(
            (notification) => ({
              id: notification.id,
              title: notification.title || "Notification",
              message: notification.message || "",
              time: formatTime(notification.created_at),
              date: formatDate(notification.created_at),
              unread: notification.read_at === null,
              created_at: notification.created_at,
            })
          );
          setNotifications(transformedNotifications);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const markAllAsRead = async () => {
    try {
      const response = await api.post("/system/notifications/mark-all-read");

      if (response.status === 200 || response.status === 201) {
        const READ_NOTIF_KEY = "readNotifications";
        const getReadIds = () => {
          try {
            return JSON.parse(localStorage.getItem(READ_NOTIF_KEY)) || [];
          } catch (e) {
            return [];
          }
        };
        const setReadIds = (ids) => {
          const unique = Array.from(new Set(ids));
          localStorage.setItem(READ_NOTIF_KEY, JSON.stringify(unique));
        };
        const allIds = notifications.map((n) => n.id);
        setReadIds(Array.from(new Set([...getReadIds(), ...allIds])));
        // Remove all notifications from display since they're now read
        setNotifications([]);

        toast.success(
          response.data?.message ||
            "All notifications marked as read successfully!"
        );
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to mark all notifications as read. Please try again.";
      toast.error(errorMessage);
      console.error("Error marking all notifications as read:", error);
    }
  };

  const groupedNotifications = notifications.reduce((acc, notification) => {
    const dateKey = notification.date || "Other";
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(notification);
    return acc;
  }, {});

  const unreadCount = notifications.filter(
    (notification) => notification.unread
  ).length;

  return (
    <div className="vendor-notifications-page">
      <div className="notification-page-header">
        <div className="page_header">
          <h1>All Notifications</h1>
          {unreadCount > 0 && (
            <span className="notification-count-badge">
              {unreadCount} {unreadCount === 1 ? "New" : "New"}
            </span>
          )}
        </div>
        <RippleButton
          className="btn-mark-all-read"
          onClick={() => markAllAsRead()}
          disabled={unreadCount === 0}
          variant="outline"
          size="small"
        >
          Mark All as Read
        </RippleButton>
      </div>

      <div className="notification-page-content">
        {loading ? (
          <div className="notification-loading-state">
            <div className="loading-spinner"></div>
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="no-notifications-state">
            <div className="empty-icon">📭</div>
            <h3>No notifications yet</h3>
            <p>
              You're all caught up! We'll notify you when something important
              happens.
            </p>
          </div>
        ) : (
          <div className="notification-list-page">
            {Object.entries(groupedNotifications).map(([date, items]) => (
              <div key={date} className="notification-date-section">
                <div className="date-divider">
                  <span className="date-label">{date}</span>
                </div>
                <div className="notification-items">
                  {items.map((notification) => (
                    <div
                      key={notification.id}
                      className={`notification-card ${
                        notification.unread ? "unread" : "read"
                      }`}
                    >
                      <div className="notification-indicator">
                        {notification.unread && (
                          <span className="unread-dot"></span>
                        )}
                      </div>
                      <div className="notification-body">
                        <div className="notification-header">
                          <h4 className="notification-title">
                            {notification.title}
                          </h4>
                          <span className="notification-time">
                            {notification.time}
                          </span>
                        </div>
                        <p className="notification-message">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorCommodityNotifications;
