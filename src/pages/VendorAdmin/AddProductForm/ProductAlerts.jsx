import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  Package,
  TrendingUp,
  IndianRupee,
  ArrowRight,
} from "lucide-react";
import Loader from "../../../components/Loader";
import RippleButton from "../../../components/RippleButton";
import { api } from "../../../utils/axiosUtils";

const ProductAlerts = ({ onSearch, dashboardData, userData }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [summaryStats, setSummaryStats] = useState({
    commodityProducts: 0,
    pendingApproval: 0,
    activeProducts: 0,
    incompleteVariants: 0,
  });

  useEffect(() => {
    if (dashboardData) {
      setSummaryStats({
        commodityProducts: dashboardData.commodity_products || 0,
        pendingApproval: dashboardData.pending_products || 0,
        activeProducts: dashboardData.active_products || 0,
        incompleteVariants: dashboardData.products_with_variants || 0,
      });
    }
  }, [dashboardData]);

  const transformNotificationToAlert = (notification) => {
    // Check if this is a product object (has name, sku, base_price, final_price)
    const isProduct = notification.name && notification.sku;

    return {
      id: notification.id || notification.notification_id,
      title: notification.title || notification.message || "Commodity Alert",
      description: notification.message,
      priority: notification.priority || notification.severity || "medium",
      time:
        notification.created_at ||
        notification.updated_at ||
        notification.timestamp ||
        "",
      bgColor: notification.bgColor || "#fff5f5",
      borderColor: notification.borderColor || "#ef4444",
      icon: notification.icon || null,
      actions: notification.actions || [
        {
          label: notification.action_label || "View Details",
          type: notification.action_type || "primary",
          icon: Package,
        },
      ],
      // Store product data if it's a product
      productName: isProduct ? notification.name : null,
      productSku: isProduct ? notification.sku : null,
      basePrice: isProduct ? notification.base_price : null,
      finalPrice: isProduct ? notification.final_price : null,
      ...notification,
    };
  };

  const fetchCommodityNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/vendor/commodity-product-notifications");

      if (response.data && response.data.success !== false) {
        const notifications =
          response.data.data?.notifications ||
          response.data.notifications ||
          response.data.data ||
          response.data ||
          [];
        const notificationsArray = Array.isArray(notifications)
          ? notifications
          : [];
        const alertsArray = notificationsArray.map(
          transformNotificationToAlert
        );
        setAlerts(alertsArray);
      } else {
        setAlerts([]);
      }
    } catch (error) {
      console.error("Error fetching commodity notifications:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to load commodity notifications"
      );
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommodityNotifications();
  }, [fetchCommodityNotifications]);

  return (
    <div className="product_alerts_container">
      {alerts.length > 0 && (
        <div className="dashboard_alerts_section">
          <div className="alerts_header">
            <h3>Commodity Alerts ({alerts.length})</h3>
          </div>

          <div className="alerts_grid">
            {loading ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: "40px",
                  width: "100%",
                }}
              >
                <Loader size={24} color="#ef4444" />
                <span style={{ marginLeft: "12px", color: "#666" }}>
                  Loading alerts...
                </span>
              </div>
            ) : alerts.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: "40px",
                  width: "100%",
                  color: "#666",
                }}
              >
                No commodity alerts at the moment
              </div>
            ) : (
              <>
                {alerts.slice(0, 3).map((alert) => {
                  // Format time to show in IST format
                  const formatTime = (timeString) => {
                    if (!timeString) return "";
                    try {
                      const date = new Date(timeString);
                      const hours = date.getHours();
                      const minutes = date.getMinutes();
                      const ampm = hours >= 12 ? "pm" : "am";
                      const displayHours = hours % 12 || 12;
                      const displayMinutes = minutes
                        .toString()
                        .padStart(2, "0");
                      return `${displayHours}:${displayMinutes} ${ampm} IST`;
                    } catch (e) {
                      return timeString;
                    }
                  };

                  return (
                    <div
                      key={alert.id}
                      className={`alert_card ${alert.priority || "medium"}`}
                    >
                      <div className="alert_header">
                        <div className="alert_title_section">
                          <div className="alert_icon_wrapper">
                            <IndianRupee size={20} color="#ef4444" />
                          </div>
                          <div className="alert_title">
                            {alert.title || "Update Commodity Prices"}
                          </div>
                        </div>
                      </div>

                      <div className="alert_content">
                        {alert.time && (
                          <div className="alert_time">
                            {formatTime(alert.time)}
                          </div>
                        )}
                        {alert.productName && (
                          <div className="alert_product_name">
                            <strong>Product:</strong> {alert.productName}
                          </div>
                        )}
                        {alert.description && (
                          <div className="alert_description">
                            {alert.description}
                          </div>
                        )}
                      </div>

                      {/* <div className="alert_actions">
                    <RippleButton
                      className="alert_action_btn primary"
                      onClick={() =>
                        handleAlertAction(alert.id, "Update Prices")
                      }
                    >
                      <IndianRupee size={16} />
                      Update Prices
                    </RippleButton>
                    <RippleButton
                      className="alert_action_btn secondary"
                      onClick={() => handleAlertAction(alert.id, "Add Product")}
                    >
                      <Plus size={16} />
                      Add Product
                    </RippleButton>
                  </div> */}
                    </div>
                  );
                })}
                {alerts.length > 3 && (
                  <div className="show_all_alerts_button_wrapper">
                    <RippleButton
                      className="show_all_alerts_button"
                      onClick={() => navigate("/vendor/commodity-alerts")}
                      variant="outline"
                      icon={<ArrowRight size={16} />}
                      iconPosition="right"
                    >
                      Show All Commodity Alerts
                    </RippleButton>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <div className="summary_stats_section">
        <div className="summary_stats_grid">
          <div className="summary_stat_item">
            <div className="stat_icon">
              <Package size={20} />
            </div>
            <div className="stat_content">
              <div className="stat_number">
                {summaryStats.commodityProducts}
              </div>
              <div className="stat_label">Commodity Products</div>
            </div>
          </div>

          <div className="summary_stat_item">
            <div className="stat_icon">
              <Clock size={20} />
            </div>
            <div className="stat_content">
              <div className="stat_number">{summaryStats.pendingApproval}</div>
              <div className="stat_label">Pending Approval</div>
            </div>
          </div>

          <div className="summary_stat_item">
            <div className="stat_icon">
              <TrendingUp size={20} />
            </div>
            <div className="stat_content">
              <div className="stat_number">{summaryStats.activeProducts}</div>
              <div className="stat_label">Active Products</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductAlerts;
