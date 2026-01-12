import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import MenuIcon from "../resources/icons/Menu_Icon.svg";
import Notification from "../resources/icons/Notification.svg";
import Avatar from "../resources/images/avatar-1.png";
import { useLogout } from "../utils/hooks/auth/useLogout";
import { ConfirmModal } from "../components/CustomModal";
import useSettingUpdate from "../utils/hooks/useSettingUpdate";
import { api } from "../utils/axiosUtils";
import RippleButton from "../components/RippleButton";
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

const AdminHeader = ({
  toggleSidebar,
  collapsed,
  isMobile,
  isMobileSidebarOpen,
}) => {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const notificationRef = useRef(null);
  const avatarRef = useRef(null);
  const navigate = useNavigate();
  const { logout } = useLogout();
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState(null);
  const { settingData } = useSettingUpdate();
  const userData = settingData?.data?.user;
  // const storeLogo = userData?.store_logo;
  // const storeLogoUrl = storeLogo
  //   ? `${process.env.REACT_APP_API_BASE_URL}/storage/${storeLogo}`
  //   : Avatar;

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [storeLogoUrl, setStoreLogoUrl] = useState("")

  const unreadCount = notifications.filter(
    (notification) => notification.unread
  ).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }
      if (avatarRef.current && !avatarRef.current.contains(event.target)) {
        setIsAvatarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    // Initialize user data from localStorage
    const storedUser = localStorage.getItem("user");
    const storedRole = localStorage.getItem("role");

    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        const url = userData.store_logo_url ? userData.store_logo_url : Avatar;
        setStoreLogoUrl(url)
        setUserName(userData.display_name || userData.name || "Guest");
      } catch (error) {
        setUserName("Guest");
      }
    }

    if (storedRole) {
      setUserRole(storedRole);
    }
  }, [userData]);

  // const fetchNotifications = useCallback(async (signal) => {
  //   const token = localStorage.getItem("token");
  //   if (!token) return;

  //   setLoading(true);
  //   try {
  //     const response = await api.get(
  //       "/system/notifications",
  //       signal ? { signal } : {}
  //     );
  //     if (response.data && response.data.data) {
  //       const transformedNotifications = response.data.data.map(
  //         (notification) => ({
  //           id: notification.id,
  //           title:
  //             notification.title || notification.data?.title || "Notification",
  //           message: notification.message || notification.data?.message || "",
  //           time: notification.formatted_date
  //             ? notification.formatted_date.split(", ")[1]?.trim() ||
  //               formatTime(notification.timestamp || notification.created_at)
  //             : formatTime(notification.timestamp || notification.created_at),
  //           date: notification.formatted_date
  //             ? notification.formatted_date.split(", ")[0]?.trim() ||
  //               formatDate(notification.timestamp || notification.created_at)
  //             : formatDate(notification.timestamp || notification.created_at),
  //           unread: notification.read_at === null,
  //           created_at: notification.timestamp || notification.created_at,
  //           icon_type: notification.icon_type,
  //         })
  //       );
  //       setNotifications(transformedNotifications);
  //     }
  //   } catch (error) {
  //     if (error.code === "ERR_CANCELED" || signal?.aborted) {
  //       return;
  //     }
  //     console.error("Failed to fetch notifications:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // }, []);

  // useEffect(() => {
  //   const token = localStorage.getItem("token");
  //   if (!token) return;

  //   const abortController = new AbortController();
  //   const handleNotificationsUpdated = () => {
  //     fetchNotifications();
  //   };

  //   fetchNotifications(abortController.signal);
  //   window.addEventListener("notificationsUpdated", handleNotificationsUpdated);

  //   return () => {
  //     abortController.abort();
  //     window.removeEventListener(
  //       "notificationsUpdated",
  //       handleNotificationsUpdated
  //     );
  //   };
  // }, [fetchNotifications]);

  const toggleNotifications = () => {
    setIsNotificationOpen(!isNotificationOpen);
    setIsAvatarOpen(false);
  };

  const handleShowAllNotifications = () => {
    const rolePath = getRoleBasedPath(userRole);
    navigate(`/${rolePath}/notifications`);
    setIsNotificationOpen(false);
  };

  const toggleAvatar = () => {
    setIsAvatarOpen(!isAvatarOpen);
    setIsNotificationOpen(false);
  };

  const handleMyAccount = () => {
    setIsAvatarOpen(false);
    const rolePath = getRoleBasedPath(userRole);
    navigate(`/${rolePath}/store-settings`);
  };

  const handleLogout = () => {
    logout();
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = () => {
    handleLogout();
  };

  const handleLogoutClose = () => {
    setShowLogoutModal(false);
  };

  // const markAllAsRead = async () => {
  //   try {
  //     const response = await api.post("/system/notifications/mark-all-read");

  //     if (response.status === 200 || response.status === 201) {
  //       // Update local state
  //       const READ_NOTIF_KEY = "readNotifications";
  //       const getReadIds = () => {
  //         try {
  //           return JSON.parse(localStorage.getItem(READ_NOTIF_KEY)) || [];
  //         } catch (e) {
  //           return [];
  //         }
  //       };
  //       const setReadIds = (ids) => {
  //         const unique = Array.from(new Set(ids));
  //         localStorage.setItem(READ_NOTIF_KEY, JSON.stringify(unique));
  //       };
  //       const allIds = notifications.map((n) => n.id);
  //       setReadIds(Array.from(new Set([...getReadIds(), ...allIds])));
  //       setNotifications((prevNotifications) =>
  //         prevNotifications.map((notification) => ({
  //           ...notification,
  //           unread: false,
  //         }))
  //       );

  //       toast.success(
  //         response.data?.message ||
  //           "All notifications marked as read successfully!"
  //       );
  //     }
  //   } catch (error) {
  //     // Don't show toast for 401 errors - user might be logged out
  //     if (error?.response?.status === 401) {
  //       return;
  //     }
  //     const errorMessage =
  //       error.response?.data?.message ||
  //       error.message ||
  //       "Failed to mark all notifications as read. Please try again.";
  //     toast.error(errorMessage);
  //     console.error("Error marking all notifications as read:", error);
  //   }
  // };

  const groupedNotifications = notifications.reduce((acc, notification) => {
    const dateKey = notification.date || "Other";
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(notification);
    return acc;
  }, {});

  const getFirstFiveNotifications = () => {
    let count = 0;
    const result = {};
    for (const [date, items] of Object.entries(groupedNotifications)) {
      if (count >= 3) break;
      for (const item of items) {
        if (count >= 3) break;
        if (!result[date]) {
          result[date] = [];
        }
        result[date].push(item);
        count++;
      }
    }
    return result;
  };

  const displayNotifications =
    Object.keys(groupedNotifications).length > 0
      ? getFirstFiveNotifications()
      : {};

  const getRoleBasedPath = (role) => {
    return "vendor";
  };

  const getRoleDisplayName = (role) => {
    return "Vendor";
  };

  return (
    <>
      <div className={`header_main ${collapsed ? "collapsed" : ""}`}>
        <div className="header_wrapper">
          <div className="header_left">
            <button onClick={toggleSidebar}>
              <img src={MenuIcon} alt="MenuIcon" />
            </button>
          </div>
          <div className="header_title">
            {parseInt(userRole) === 2 && <span>Welcome To Vendor</span>}
          </div>
          <div className="header_right">
            <ul>
              <li
                className="dropdown items notification-dropdown"
                ref={notificationRef}
              >
                <button
                  onClick={toggleNotifications}
                  className="notification-btn"
                  aria-label="Notifications"
                >
                  <img src={Notification} alt="Notify" />
                  <span className="notification-badge">
                    {unreadCount >= 20 ? "20+" : unreadCount}
                  </span>
                </button>
                {isNotificationOpen && (
                  <div
                    className={`notification-dropdown-menu ${
                      isMobile ? "mobile-notification" : ""
                    }`}
                  >
                    <div className="notification-header">
                      <div className="notification-title-section">
                        <h4>Notifications</h4>
                        {unreadCount > 0 && (
                          <span
                            className="notification-count"
                            // onClick={markAllAsRead}
                          >
                            {" "}
                            Mark all Read
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="notification-list">
                      {loading ? (
                        <div className="no-notifications">
                          <p>Loading notifications...</p>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="no-notifications">
                          <p>No notifications yet</p>
                        </div>
                      ) : (
                        <>
                          {Object.entries(displayNotifications).map(
                            ([date, items]) => (
                              <div
                                key={date}
                                className="notification-date-section"
                              >
                                <h5 className="notification-date">{date}</h5>
                                {items.map((notification) => (
                                  <div
                                    key={notification.id}
                                    className={`notification-item ${
                                      notification.unread ? "unread" : ""
                                    }`}
                                    onClick={() => {
                                      navigate(`/vendor/notifications`);
                                      setIsNotificationOpen(false);
                                    }}
                                  >
                                    <div className="notification-content">
                                      <h5 className="notification-title">
                                        {notification.title}
                                      </h5>
                                      <p className="notification-message">
                                        {notification.message}
                                      </p>
                                      <span className="notification-time">
                                        {notification.time}
                                      </span>
                                    </div>
                                    {notification.unread && (
                                      <div className="notification-dot"></div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )
                          )}
                          {notifications.length > 5 && (
                            <div className="notification-footer">
                              <RippleButton
                                className="btn-show-all"
                                onClick={handleShowAllNotifications}
                              >
                                Show All Notifications
                              </RippleButton>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </li>
              <li className="dropdown items avatar-dropdown" ref={avatarRef}>
                <button
                  onClick={toggleAvatar}
                  className="avatar-btn"
                  aria-label="User Menu"
                >
                  <img src={storeLogoUrl} alt="Avatar" className="avatar" />
                </button>
                {isAvatarOpen && (
                  <div className="avatar-dropdown-menu">
                    <div className="avatar-dropdown-header">
                      <div className="avatar-info">
                        <img
                          src={storeLogoUrl}
                          alt="Avatar"
                          className="avatar-large"
                        />
                        <div className="user-details">
                          <h4>{userName}</h4>
                          <span className="user-role">
                            {getRoleDisplayName(userRole)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="avatar-dropdown-list">
                      <div
                        className="avatar-dropdown-item"
                        onClick={handleMyAccount}
                      >
                        <User size={16} />
                        <span>My Account</span>
                      </div>
                      <div
                        className="avatar-dropdown-item logout-item"
                        onClick={handleLogoutClick}
                      >
                        <LogOut size={16} />
                        <span>Log out</span>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            </ul>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={showLogoutModal}
        onClose={handleLogoutClose}
        onConfirm={handleLogoutConfirm}
        title="Logout"
        message="Are you sure you want to logout? You will need to sign in again to access your account."
        confirmText="Yes, Logout"
        cancelText="No"
        confirmVariant="primary"
        cancelVariant="outline"
      />
    </>
  );
};

export default AdminHeader;
