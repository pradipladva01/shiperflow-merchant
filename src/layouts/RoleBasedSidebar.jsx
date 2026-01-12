import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Settings,
  ShoppingCart,
  Package,
  Users,
  MessageCircle,
  X,
  ChevronDown,
  IndianRupee,
  BriefcaseBusiness,
  Image,
  Truck,
} from "lucide-react";
import { useLogout } from "../utils/hooks/auth/useLogout";
import Avatar from "../resources/images/avatar-1.png";
import { ReactComponent as LogoutRedIcon } from "../resources/icons/Logout_Icon.svg";
import { ReactComponent as DashboardIcon } from "../resources/icons/Dashboard_Icon.svg";
import { ConfirmModal } from "../components/CustomModal";
import MenuBar from "../components/MenuBar";
import AdminHeader from "./AdminHeader";
import Logo from "../resources/images/Logo.png";
import LogoVersion from "../resources/images/Logo_Version.webp";
import useSettingUpdate from "../utils/hooks/useSettingUpdate";
const RoleBasedSidebar = ({ roleId, children }) => {
  const showModal = JSON.parse(localStorage.getItem("showErrorModal"));

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [storeLogoUrl, setStoreLogoUrl] = useState("");
  const { logout } = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [isUserManagementOpen, setIsUserManagementOpen] = useState(false);
  const [isExpertAdviserOpen, setIsExpertAdviserOpen] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [countdown, setCountdown] = useState(20);

  const { settingData, loadSettingData } = useSettingUpdate();
  const userData = settingData?.data?.user;

  const handleLogout = () => {
    logout();
    navigate("/merchant/login");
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

  useEffect(() => {
    if (!showModal) return;

    setShowErrorModal(true);
    setCountdown(20);

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setShowErrorModal(false);
          window.location.reload();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [showModal]);

  useEffect(() => {
    localStorage.setItem("showErrorModal", showErrorModal ? "true" : "false");
  }, [showErrorModal]);

  useEffect(() => {
    // Don't load setting data if user is not authenticated
    const token = localStorage.getItem("token");
    if (token) {
      loadSettingData();
    }
  }, []);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/merchant/login", { replace: true });
    }
  }, [navigate]);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileSidebarOpen(!isMobileSidebarOpen);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  useEffect(() => {
    if (!isMobile && isMobileSidebarOpen) {
      setIsMobileSidebarOpen(false);
    }
  }, [isMobile, isMobileSidebarOpen]);

  const closeMobileSidebar = () => {
    setIsMobileSidebarOpen(false);
  };

  const toggleUserManagement = () => {
    setIsUserManagementOpen(!isUserManagementOpen);
  };

  const toggleExpertAdviser = () => {
    setIsExpertAdviserOpen(!isExpertAdviserOpen);
  };

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    const storedUser = JSON.parse(localStorage.getItem("user"));

    const url = storedUser.store_logo_url ? storedUser.store_logo_url : Avatar;
    setUserName(storedName);
    setStoreLogoUrl(url);
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        const url = userData.store_logo_url ? userData.store_logo_url : Avatar;
        setStoreLogoUrl(url);
        setUserName(userData.display_name || userData.name || "Guest");
      } catch (error) {
        setUserName("Guest");
      }
    }
  }, [userData]);

  useEffect(() => {
    const checkIsMobile = () => {
      const width = window.innerWidth;
      const isMobileDevice = width <= 768;
      const isTabletDevice = width > 768 && width <= 992;
      const shouldBeMobile = isMobileDevice || isTabletDevice;

      setIsMobile(shouldBeMobile);

      if (width > 992 && isMobileSidebarOpen) {
        setIsMobileSidebarOpen(false);
      }
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => window.removeEventListener("resize", checkIsMobile);
  }, [isMobileSidebarOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && isMobileSidebarOpen) {
        const sidebar = document.querySelector(".sidebar_main");
        const header = document.querySelector(".header_main");

        if (
          sidebar &&
          !sidebar.contains(event.target) &&
          header &&
          !header.contains(event.target)
        ) {
          closeMobileSidebar();
        }
      }
    };

    if (isMobileSidebarOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileSidebarOpen, isMobile]);

  const getNavigationItems = () => {
    return [
      {
        path: `/merchant/dashboard`,
        icon: <DashboardIcon />,
        label: "Dashboard",
        exact: true,
        iconClassName: "dashboard_icon",
      },
      {
        path: `/merchant/new-orders`,
        icon: <Truck />,
        label: "New Orders",
      },
      {
        path: `/merchant/processed-orders`,
        icon: <Truck />,
        label: "Processed Orders",
      },
      {
        path: `/merchant/channel-setup`,
        icon: <Settings />,
        label: "Channel Setup",
      },
      // {
      //   path: `/merchant/products`,
      //   icon: <Package />,
      //   label: "Product Management",
      // },
      // {
      //   path: `/merchant/media`,
      //   icon: <Image />,
      //   label: "Media Management",
      // },
      // {
      //   path: `/merchant/orders`,
      //   icon: <ShoppingCart />,
      //   label: "Orders Management",
      // },
      // {
      //   path: `/merchant/buyer-management`,
      //   icon: <Users />,
      //   label: "Buyer Management",
      // },
      // {
      //   path: `/merchant/payments-invoice`,
      //   icon: <IndianRupee />,
      //   label: "Payments & Invoice",
      // },
      // {
      //   path: `/merchant/order-inquiries`,
      //   icon: <MessageCircle />,
      //   label: "Order Inquiries",
      // },
      // {
      //   path: `/merchant/kyc`,
      //   icon: <BriefcaseBusiness />,
      //   label: "Business Information",
      // },
      // {
      //   path: `/merchant/store-settings`,
      //   icon: <Settings />,
      //   label: "Account Settings",
      // },
    ];
  };

  const navigationItems = getNavigationItems();

  const isActivePath = (targetPath, exact = false) => {
    if (!targetPath) return false;
    if (exact) {
      return location.pathname === targetPath;
    }

    return (
      location.pathname === targetPath ||
      location.pathname.startsWith(`${targetPath}/`)
    );
  };

  const getRoleDisplayName = () => {
    return "Merchant";
  };

  return (
    <>
      {isMobile && isMobileSidebarOpen && (
        <div className="sidebar-backdrop" onClick={closeMobileSidebar}></div>
      )}

      <nav
        className={`sidebar_main ${isCollapsed ? "active" : ""} ${
          isMobile && isMobileSidebarOpen ? "mobile-open" : ""
        }`}
      >
        <div className="navbar_wrapper">
          <div className="top_header">
            <Link to="/merchant/dashboard">
              {!isCollapsed ? (
                <img src={Logo} alt={Logo} />
              ) : (
                <img src={LogoVersion} alt={LogoVersion} />
              )}
            </Link>
            {!isCollapsed && (
              <div className="version_badge">
                <span className="version_text">Beta v1.1</span>
              </div>
            )}
            {isMobile && (
              <button
                className="sidebar-close-btn"
                onClick={closeMobileSidebar}
                aria-label="Close sidebar"
              >
                <X size={20} />
              </button>
            )}
          </div>
          <div className="navbar_content">
            <div className="simplebar_wrapper">
              <div className="user_card">
                <div className="card_body">
                  <div className="user_img">
                    <img src={storeLogoUrl} alt="Avatar" />
                  </div>
                  {!isCollapsed && (
                    <div className="user_name">
                      <h6>{userName}</h6>
                      <span>{getRoleDisplayName(roleId)}</span>
                    </div>
                  )}
                </div>
              </div>
              <ul className="navbar">
                {navigationItems.map((item, index) => (
                  <li key={index} className="navbar_item">
                    {item.type === "dropdown" ? (
                      <div className="dropdown_wrapper">
                        <Link
                          className={`navbar_link dropdown_toggle ${
                            item.className || ""
                          }`}
                          onClick={() => {
                            item.toggle();
                            if (isMobile && isMobileSidebarOpen) {
                              closeMobileSidebar();
                            }
                          }}
                        >
                          <div className="icon_wrapper_main">
                            <span
                              className={`icon_wrapper ${
                                item.iconClassName || ""
                              }`}
                            >
                              {item.icon}
                            </span>
                            <span>{!isCollapsed && item.label}</span>
                          </div>
                          {!isCollapsed && (
                            <>
                              <ChevronDown
                                size={16}
                                className={`dropdown_arrow ${
                                  item.isOpen ? "open" : ""
                                }`}
                              />
                            </>
                          )}
                        </Link>
                        {item.isOpen && (
                          <ul
                            className={`dropdown_menu ${
                              item.isOpen ? "show" : ""
                            }`}
                          >
                            {item.children.map((child, childIndex) => (
                              <li key={childIndex} className="dropdown_item">
                                <Link
                                  to={child.path}
                                  className={`dropdown_link ${
                                    isActivePath(child.path, child.exact)
                                      ? "active"
                                      : ""
                                  }`}
                                  onClick={() => {
                                    if (isMobile && isMobileSidebarOpen) {
                                      closeMobileSidebar();
                                    }
                                  }}
                                >
                                  <span className="icon_wrapper">
                                    {child.icon}
                                  </span>
                                  {!isCollapsed && child.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <Link
                        to={item.path}
                        className={`navbar_link ${item.className || ""} ${
                          isActivePath(item.path, item.exact) ? "active" : ""
                        }`}
                        onClick={() => {
                          if (isMobile && isMobileSidebarOpen) {
                            closeMobileSidebar();
                          }
                        }}
                      >
                        <span
                          className={`icon_wrapper ${item.iconClassName || ""}`}
                        >
                          {item.icon}
                        </span>
                        {!isCollapsed && item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="sidebar_footer">
            <button className="navbar_link" onClick={handleLogoutClick}>
              <span className="icon_wrapper">
                <LogoutRedIcon />
              </span>
              {!isCollapsed && "Log Out"}
            </button>
          </div>
        </div>
      </nav>
      <AdminHeader
        toggleSidebar={toggleSidebar}
        collapsed={isCollapsed}
        isMobile={isMobile}
        isMobileSidebarOpen={isMobileSidebarOpen}
      />
      <div
        className={`container_main ${isCollapsed && !isMobile ? "active" : ""}`}
      >
        <div className="content">{children}</div>
      </div>
      <MenuBar toggleSidebar={toggleSidebar} isMobile={isMobile} />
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
      <ConfirmModal
        isOpen={showModal}
        showCloseButton={false}
        title="⚠️ Too Many Requests"
        message={
          <>
            <p>
              We’ve received too many requests in a short time. To keep
              everything running smoothly, actions are temporarily paused.
            </p>
            <p style={{ marginTop: "8px", fontWeight: 600 }}>
              Please wait {countdown} seconds…
            </p>
          </>
        }
      />
    </>
  );
};

export default RoleBasedSidebar;
