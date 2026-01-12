import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Truck, Package, Settings, IndianRupee } from "lucide-react";

const MenuBar = () => {
  const location = useLocation();
  const userRole = localStorage.getItem("role");
  const roleId = userRole === "2" ? "vendor" : "super-admin";

  if (userRole !== "2") {
    return null;
  }

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navigationItems = [
    {
      id: "dashboard",
      icon: Home,
      label: "Dashboard",
      path: `/${roleId}/dashboard`,
    },
    {
      id: "orders",
      icon: Truck,
      label: "Orders",
      path: `/${roleId}/orders`,
    },
    {
      id: "products",
      icon: Package,
      label: "Products",
      path: `/${roleId}/products`,
    },
    {
      id: "payments",
      icon: IndianRupee,
      label: "Payments",
      path: `/${roleId}/payments-invoice`,
    },

    {
      id: "settings",
      icon: Settings,
      label: "Settings",
      path: `/${roleId}/store-settings`,
    },
  ];

  return (
    <div className="footer">
      <div className="footer-container" style={{ zIndex: -9 }}>
        <div className="footer-main-nav">
          <Link
            to={navigationItems[0].path}
            className={`footer-item main-nav ${
              isActive(navigationItems[0].path) ? "active" : ""
            }`}
          >
            <div
              className={`footer-icon ${
                isActive(navigationItems[0].path) ? "active" : ""
              }`}
            >
              <Home size={24} />
            </div>
            {isActive(navigationItems[0].path) && (
              <span className="footer-label">{navigationItems[0].label}</span>
            )}
          </Link>
          <Link
            to={navigationItems[1].path}
            className={`footer-item main-nav ${
              isActive(navigationItems[1].path) ? "active" : ""
            }`}
          >
            <div
              className={`footer-icon ${
                isActive(navigationItems[1].path) ? "active" : ""
              }`}
            >
              <Truck size={24} />
            </div>
            {isActive(navigationItems[1].path) && (
              <span className="footer-label">{navigationItems[1].label}</span>
            )}
          </Link>
          <Link
            to={navigationItems[2].path}
            className={`footer-item main-nav ${
              isActive(navigationItems[2].path) ? "active" : ""
            }`}
          >
            <div
              className={`footer-icon ${
                isActive(navigationItems[2].path) ? "active" : ""
              }`}
            >
              <Package size={24} />
            </div>
            {isActive(navigationItems[2].path) && (
              <span className="footer-label">{navigationItems[2].label}</span>
            )}
          </Link>
          <Link
            to={navigationItems[3].path}
            className={`footer-item main-nav ${
              isActive(navigationItems[3].path) ? "active" : ""
            }`}
          >
            <div
              className={`footer-icon ${
                isActive(navigationItems[3].path) ? "active" : ""
              }`}
            >
              <IndianRupee size={24} />
            </div>
            {isActive(navigationItems[3].path) && (
              <span className="footer-label">{navigationItems[3].label}</span>
            )}
          </Link>
          <Link
            to={navigationItems[4].path}
            className={`footer-item main-nav ${
              isActive(navigationItems[4].path) ? "active" : ""
            }`}
          >
            <div
              className={`footer-icon ${
                isActive(navigationItems[4].path) ? "active" : ""
              }`}
            >
              <Settings size={24} />
            </div>
            {isActive(navigationItems[4].path) && (
              <span className="footer-label">{navigationItems[4].label}</span>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MenuBar;
