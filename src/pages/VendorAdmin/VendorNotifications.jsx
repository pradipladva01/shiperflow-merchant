import React, { useState, useEffect, useCallback, useRef } from "react";
import { api } from "../../utils/axiosUtils";
import PageLoader from "../../components/PageLoader";
import RippleButton from "../../components/RippleButton";
import { toast } from "react-toastify";

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const VendorNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const observerTarget = useRef(null);
  const dispatchNotificationsUpdated = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("notificationsUpdated"));
    }
  };

  const fetchNotifications = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    try {
      const response = await api.get("/system/notifications", {
        params: { page, per_page: 20 },
      });
      if (response.data && response.data.data) {
        const transformedNotifications = response.data.data.map(
          (notification) => {
            const transformed = {
              id: notification.id,
              title:
                notification.title ||
                notification.data?.title ||
                "Notification",
              message: notification.message || notification.data?.message || "",
              time: notification.formatted_date
                ? notification.formatted_date.split(", ")[1]?.trim() ||
                  formatTime(notification.timestamp || notification.created_at)
                : formatTime(notification.timestamp || notification.created_at),
              date: notification.formatted_date
                ? notification.formatted_date.split(", ")[0]?.trim() ||
                  formatDate(notification.timestamp || notification.created_at)
                : formatDate(notification.timestamp || notification.created_at),
              unread: notification.read_at === null,
              created_at: notification.timestamp || notification.created_at,
              icon_type: notification.icon_type,
            };

            return transformed;
          }
        );

        if (append) {
          setNotifications((prev) => [...prev, ...transformedNotifications]);
        } else {
          setNotifications(transformedNotifications);
        }

        // Update pagination info
        const lastPage = response.data.last_page || 1;
        const currentPageNum = response.data.current_page || page;
        setHasMorePages(currentPageNum < lastPage);
        setCurrentPage(currentPageNum);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(1, false);
  }, [fetchNotifications]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMorePages &&
          !loadingMore &&
          !loading
        ) {
          const nextPage = currentPage + 1;
          fetchNotifications(nextPage, true);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMorePages, loadingMore, loading, currentPage, fetchNotifications]);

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
        setNotifications((prevNotifications) =>
          prevNotifications.map((notification) => ({
            ...notification,
            unread: false,
          }))
        );

        dispatchNotificationsUpdated();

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

  const markAsRead = async (notificationId) => {
    // Optimistically update UI
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, unread: false } : n))
    );

    try {
      const response = await api.get(
        `/system/notifications/${notificationId}/read`
      );

      if (response.status === 200 || response.status === 201) {
        dispatchNotificationsUpdated();
        toast.success(
          response.data?.message || "Notification marked as read successfully!"
        );
      }
    } catch (error) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, unread: true } : n))
      );

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to mark notification as read. Please try again.";
      toast.error(errorMessage);
      console.error("Error marking notification as read:", error);
    }
  };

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
          disabled={unreadCount === 0}
          onClick={() => markAllAsRead()}
          variant="outline"
          size="small"
        >
          Mark All as Read
        </RippleButton>
      </div>

      <div className="notification-page-content">
        {loading ? (
          <div className="table_loading_wrapper">
            <div className="loading_container">
              {/* <div className="spinner"></div> */}
              <PageLoader />
              <div className="loading_text">Loading notifications...</div>
            </div>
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
                      onClick={
                        notification.unread
                          ? () => markAsRead(notification.id)
                          : undefined
                      }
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
            {hasMorePages && (
              <div ref={observerTarget} className="notification-load-more">
                {loadingMore && (
                  <div className="loading-more-indicator">
                    <div className="loading-spinner-small"></div>
                    <p>Loading more notifications...</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorNotifications;
