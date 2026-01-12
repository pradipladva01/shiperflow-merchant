import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";
import CustomModal from "../../components/CustomModal";
import {
  ArrowLeft,
  Clock,
  RotateCcw,
  CircleX,
  CheckCircle,
  Truck,
  Upload,
  X,
  FileSearch,
} from "lucide-react";
import dayjs from "dayjs";
import { Helmet } from "react-helmet-async";
import { api } from "../../utils/axiosUtils";
import { toast } from "react-toastify";
import { formatIndianCurrency } from "../../common/common-functions";
import PageLoader from "../../components/PageLoader";

const VendorOrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [activeTab, setActiveTab] = useState("details");
  const [orderStatus, setOrderStatus] = useState("pending");
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryProof, setDeliveryProof] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelledInfo, setCancelledInfo] = useState({});

  const [returnsData, setReturnsData] = useState([]);

  const getNavTabs = useCallback(() => {
    const baseTabs = [
      { key: "details", label: "Order Details" },
      { key: "timeline", label: "Timeline" },
    ];

    const currentOrderStatus =
      order?.order_status?.toLowerCase() || orderStatus?.toLowerCase();
    if (
      currentOrderStatus === "returned" ||
      (returnsData && returnsData.length > 0)
    ) {
      baseTabs.push({
        key: "returned",
        label: "Returns",
      });
    }

    return baseTabs;
  }, [order?.order_status, orderStatus, returnsData]);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/vendor/orders/${orderId}`);
        const data = res?.data?.data;
        if (data) {
          const normalized = {
            ...data,
            order_status:
              (data.order_status || "").toLowerCase() === "returens"
                ? "returned"
                : (data.order_status || "").toLowerCase(),
          };
          setOrder(normalized);
          setOrderStatus(normalized.order_status);
          setCancelledInfo({})

          // Fetch returns data if order has returns
          if (normalized.order_status === "returned" || normalized.returns) {
            // If returns data is available in the order response, use it
            // Otherwise, you can make a separate API call to fetch returns
            if (normalized.returns && Array.isArray(normalized.returns)) {
              setReturnsData(normalized.returns);
            } else if (normalized.returns) {
              setReturnsData([normalized.returns]);
            }
          }
        } else {
          setOrder(null);
        }
      } catch (e) {
  if (
    e?.response?.status === 403 &&
    e?.response?.data?.data
  ) {
    setCancelledInfo(e.response.data.data);
  }

  setOrder(null);
} finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  // Update active tab if current tab is not available
  useEffect(() => {
    const availableTabs = getNavTabs();
    const isCurrentTabAvailable = availableTabs.some(
      (tab) => tab.key === activeTab
    );
    if (!isCurrentTabAvailable && availableTabs.length > 0) {
      setActiveTab(availableTabs[0].key);
    }
  }, [order, orderStatus, activeTab, getNavTabs]);

  const navTabs = getNavTabs();

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "#10b981";
      case "cancelled":
        return "#f87171";
      case "pending":
        return "#f59e0b";
      case "processing":
        return "#3b82f6";
      case "dispatched":
        return "#6366f1";
      default:
        return "#6b7280";
    }
  };

  const getTimelineData = () => {
    if (!order) return [];

    // Extract timeline dates from various possible API response structures
    const placedAt =
      order?.timeline?.created_at || order?.created_at || order?.order_date;

    const processingAt = order?.timeline?.processing_at || order?.processing_at;

    const shippedAt =
      order?.timeline?.shipped_at ||
      order?.shipped_at ||
      order?.dispatched_at ||
      order?.timeline?.dispatched_at;

    const deliveredAt = order?.timeline?.delivered_at || order?.delivered_at;

    const cancelledAt = order?.timeline?.cancelled_at || order?.cancelled_at;

    const st = (order?.order_status || "").toLowerCase();

    const timeline = [];

    // Order Placed - Always show if order exists
    timeline.push({
      id: "placed",
      title: "Order Placed",
      description: "Order received and confirmed",
      timestamp: placedAt
        ? dayjs(placedAt).format("MMM DD, YYYY hh:mm A")
        : null,
      completed: true,
      active: false,
    });

    // Processing - Show if status is processing, dispatched, or delivered
    if (["processing", "dispatched", "delivered"].includes(st)) {
      timeline.push({
        id: "processing",
        title: "Processing",
        description: "Order is being prepared",
        timestamp: processingAt
          ? dayjs(processingAt).format("MMM DD, YYYY hh:mm A")
          : placedAt
          ? dayjs(placedAt).add(1, "hour").format("MMM DD, YYYY hh:mm A")
          : null,
        completed: true,
        active: st === "processing",
      });
    }

    // Dispatched - Show if status is dispatched or delivered
    if (["dispatched", "delivered"].includes(st)) {
      timeline.push({
        id: "dispatched",
        title: "Dispatched",
        description: "Order has been shipped",
        timestamp: shippedAt
          ? dayjs(shippedAt).format("MMM DD, YYYY hh:mm A")
          : null,
        completed: true,
        active: st === "dispatched",
      });
    }

    // Delivered - Show if status is delivered
    if (st === "delivered") {
      timeline.push({
        id: "delivered",
        title: "Delivered",
        description: "Order delivered successfully",
        timestamp: deliveredAt
          ? dayjs(deliveredAt).format("MMM DD, YYYY hh:mm A")
          : null,
        completed: true,
        active: true,
      });
    }

    // Cancelled - Show if status is cancelled
    if (st === "cancelled") {
      timeline.push({
        id: "cancelled",
        title: "Order Cancelled",
        description: "Order was cancelled",
        timestamp: cancelledAt
          ? dayjs(cancelledAt).format("MMM DD, YYYY hh:mm A")
          : null,
        completed: true,
        active: true,
      });
    }

    // If no timeline items match the status, show at least the placed order
    if (timeline.length === 1 && st !== "pending") {
      // Add current status as active if it's not already in timeline
      const statusMap = {
        processing: {
          title: "Processing",
          description: "Order is being prepared",
        },
        dispatched: {
          title: "Dispatched",
          description: "Order has been shipped",
        },
        shipped: { title: "Shipped", description: "Order has been shipped" },
      };

      if (statusMap[st]) {
        timeline.push({
          id: st,
          title: statusMap[st].title,
          description: statusMap[st].description,
          timestamp: null,
          completed: false,
          active: true,
        });
      }
    }

    return timeline;
  };
  const formatDateForDisplay = (isoDate) => {
    const date = new Date(isoDate);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  const handleStartProcessing = async () => {
    try {
      setLoading(true);

      // First API call: Set status to "processing"
      const processingResponse = await api.put(
        `/vendor/orders/${orderId}/status`,
        {
          order_status: "processing",
        }
      );

      const processingData = processingResponse?.data?.data;
      const processingStatus = processingData?.order_status || "processing";

      // Update order_item status to "processing"
      setOrder((prevOrder) => {
        if (!prevOrder) return prevOrder;
        // Use API response order_item if available, otherwise update manually
        const updatedOrderItems = processingData?.order_item
          ? processingData.order_item
          : prevOrder.order_item
          ? prevOrder.order_item.map((item) => ({
              ...item,
              status: "processing",
            }))
          : [];

        return {
          ...prevOrder,
          order_status: processingStatus,
          order_item: updatedOrderItems,
        };
      });
      setOrderStatus(processingStatus);
    } catch (error) {
      console.error("Error in handleStartProcessing:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to start order processing. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = () => {
    setShowCancelModal(true);
  };

  const handleCloseCancelModal = () => {
    setShowCancelModal(false);
    setCancelReason("");
  };

  const handleConfirmCancelOrder = async () => {
    if (!cancelReason.trim()) {
      toast.error("Please provide a reason for cancellation.");
      return;
    }

    try {
      setLoading(true);
      const cancelledResponse = await api.put(
        `/vendor/orders/${orderId}/cancel`,
        {
          cancel_reason: cancelReason.trim(),
        }
      );

      const cancelledData = cancelledResponse?.data?.data;
      const cancelledStatus = cancelledData?.order_status || "cancelled";

      // Update order status
      setOrder((prevOrder) => {
        if (!prevOrder) return prevOrder;
        const updatedOrderItems = cancelledData?.order_item
          ? cancelledData.order_item
          : prevOrder.order_item
          ? prevOrder.order_item.map((item) => ({
              ...item,
              status: "cancelled",
            }))
          : [];

        return {
          ...prevOrder,
          order_status: cancelledStatus,
          order_item: updatedOrderItems,
        };
      });
      setOrderStatus(cancelledStatus);

      toast.success("Order cancelled successfully!");
      handleCloseCancelModal();
    } catch (error) {
      console.error("Error in handleConfirmCancelOrder:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to cancel order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsDispatched = async () => {
    try {
      setLoading(true);
      const shippedResponse = await api.put(
        `/vendor/orders/${orderId}/status`,
        {
          order_status: "dispatched",
        }
      );

      const shippedData = shippedResponse?.data?.data;
      const shippedStatus = shippedData?.order_status;

      // Update order_item status to "dispatched"
      setOrder((prevOrder) => {
        if (!prevOrder) return prevOrder;
        const updatedOrderItems = shippedData?.order_item
          ? shippedData.order_item
          : prevOrder.order_item
          ? prevOrder.order_item.map((item) => ({
              ...item,
              status: "dispatched",
            }))
          : [];

        return {
          ...prevOrder,
          order_status: shippedStatus,
          order_item: updatedOrderItems,
        };
      });
      setOrderStatus(shippedStatus);

      toast.success("Order marked as dispatched successfully!");

      // Navigate after both API calls
      navigate(`/vendor/orders/${orderId}/qc-form`);
    } catch (error) {
      console.error("Error in handleMarkAsDispatched:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to mark order as dispatched. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
  const FillQCForm = async () => {
    navigate(`/vendor/orders/${orderId}/qc-form`);
  };

  const handlePendingForBuyer = () => {};

  const handleProcessedOrder = () => {};

  const handleCloseModal = () => {
    setShowDeliveryModal(false);
  };

  const handleFileSelect = (file) => {
    if (file) {
      setDeliveryProof(file);
    }
  };

  const handleFileUpload = () => {
    if (deliveryProof) {
      setDeliveryProof(null);
      handleCloseModal();
    }
  };

  const displayPaymentMode = order?.payment_method
    ? order.payment_method
        .replace(/_/g, " ")
        .split(" ")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ")
    : "";

  const displayPaymentStatus = order?.payment_status
    ? order?.payment_status
        .replace(/_/g, " ")
        .split(" ")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ")
    : "";

  // Get status from order_item array
  const getOrderItemStatus = () => {
    if (
      !order?.order_item ||
      !Array.isArray(order.order_item) ||
      order.order_item.length === 0
    ) {
      return orderStatus; // Fallback to orderStatus if order_item is not available
    }

    // Get status from first order_item (or you can check all items if needed)
    const firstItem = order.order_item[0];
    return firstItem?.status || firstItem?.order_status || orderStatus;
  };

  const renderOrderActionButtons = () => {
    // Use status from order_item array
    const itemStatus = getOrderItemStatus();
    const status = (itemStatus || "").toLowerCase();

    switch (status) {
      case "cancelled":
        return (
          <div className="no_actions_message">
            <div className="no_actions_icon">
              <CircleX size={30} />
            </div>
            <p>No actions available for cancelled orders</p>
          </div>
        );
      case "returned":
        return (
          <div className="no_actions_message">
            <div className="no_actions_icon">
              <RotateCcw size={30} />
            </div>
            <p>Order has been returned</p>
          </div>
        );

      case "pending":
        return (
          <>
            <RippleButton
              variant="primary"
              className="start_processing_btn"
              onClick={handleStartProcessing}
            >
              <Clock size={16} />
              Start Processing
            </RippleButton>
            <RippleButton
              variant="outline"
              className="cancel_order_btn"
              onClick={handleCancelOrder}
            >
              <CircleX size={16} />
              Cancel Order
            </RippleButton>
          </>
        );

      case "processing":
        return (
          <>
            <RippleButton
              variant="primary"
              className="mark_dispatched_btn"
              onClick={handleMarkAsDispatched}
            >
              <Truck size={16} />
              Mark as Dispatched
            </RippleButton>
            <RippleButton
              variant="outline"
              className="cancel_order_btn"
              onClick={handleCancelOrder}
            >
              <CircleX size={16} />
              Cancel Order
            </RippleButton>
          </>
        );
      case "dispatched":
        return (
          <>
            <RippleButton
              variant="primary"
              className="mark_dispatched_btn"
              onClick={FillQCForm}
            >
              <Truck size={16} />
              Fill QC FORM
            </RippleButton>
            {/* <RippleButton
              variant="outline"
              className="cancel_order_btn"
              onClick={handleCancelOrder}
            >
              <CircleX size={16} />
              Cancel Order
            </RippleButton> */}
          </>
        );

      case "shipped":
        return (
          <>
            <RippleButton
              variant="primary"
              className="pending_for_buyer_btn"
              onClick={handlePendingForBuyer}
            >
              <Clock size={16} />
              Pending for Buyer
            </RippleButton>
            {/* <RippleButton
              variant="outline"
              className="processed_order_btn"
              onClick={handleProcessedOrder}
            >
              <CheckCircle size={16} />
              Processed Order
            </RippleButton> */}
          </>
        );

      case "delivered":
        return (
          <>
            {/* <RippleButton
              variant="primary"
              className="process_return_btn"
              onClick={handleProcessReturn}
            >
              <RotateCcw size={16} />
              Process Return
            </RippleButton>
            <RippleButton
              variant="outline"
              className="upload_delivery_btn"
              onClick={handleUploadDeliveryProof}
            >
              <Upload size={16} />
              Upload Delivery Proof
            </RippleButton> */}
            <div className="no_actions_message delivered_message">
              <div className="no_actions_icon delivered_icon">
                <CheckCircle size={40} />
              </div>
              <h4>Order Delivered</h4>
              <p>This order has been successfully delivered to the customer.</p>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <>
        <div className="table_loading_wrapper">
          <div className="loading_container">
            <PageLoader />
            <div className="loading_text">Loading order details...</div>
          </div>
        </div>
      </>
    );
  }

  if (!order && cancelledInfo) {
  return (
    <div className="order_cancelled_wrapper">
      <div className="order_cancelled_card">
        <CircleX size={38} color="#ef4444" />

        <h2>Order Cancelled</h2>

        <p className="cancel_message">
          This order has been cancelled by the buyer.
          <br />
          <strong>No further actions can be taken.</strong>
        </p>

        <div className="cancel_details">
          <div>
            <span className="label">Reason:</span>
            <span className="value">
              {cancelledInfo.cancel_reason || "—"}
            </span>
          </div>

          <div>
            <span className="label">Cancelled On:</span>
            <span className="value">
              {cancelledInfo.cancelled_at
                ? dayjs(cancelledInfo.cancelled_at).format(
                    "DD MMM YYYY, hh:mm A"
                  )
                : "-"}
            </span>
          </div>
        </div>

        <RippleButton
          variant="outline"
          onClick={() => navigate("/vendor/orders")}
        >
          Back to Orders
        </RippleButton>
      </div>
    </div>
  );
}

  if (!order) {
    return (
      <>
        <div className="table_loading_wrapper">
          <div className="loading_container">
            <PageLoader />
            <div className="loading_text">No order found</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Order Details | BuildMart</title>
      </Helmet>
      <div className="order_details_section">
        <div className="page_header">
          <RippleButton
            variant="ghost"
            onClick={() => navigate("/vendor/orders")}
            className="back_button"
          >
            <ArrowLeft size={18} />
            Back
          </RippleButton>
          <div className="header_info">
            <h1>Order {order?.order_number}</h1>
            <span
              className={`status_badge status_badge--${order?.order_status.toLowerCase()}`}
            >
              {order?.order_status}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="order_nav_tabs">
          {navTabs.map((tab) => (
            <button
              key={tab.key}
              className={`nav_tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Order Details Content */}
        {activeTab === "details" && (
          <div className="vendor_overview_container">
            <div className="overview_grid">
              {/* Order Info Card */}
              <div className="info_box">
                <h3 className="box_title">Order Information</h3>
                <div className="info_content">
                  <div className="info_item">
                    <span className="info_label">Order Date:</span>
                    <span className="info_value">
                      {formatDateForDisplay(order?.order_date)}
                    </span>
                  </div>
                  <div className="info_item">
                    <span className="info_label">Payment Method:</span>
                    <span className="info_value">
                      {displayPaymentMode || "-"}
                    </span>
                  </div>
                  <div className="info_item">
                    <span className="info_label">Payment Status:</span>
                    <span className="info_value">
                      {displayPaymentStatus || "-"}
                    </span>
                  </div>
                  <div className="info_item">
                    <span className="info_label">Total Items:</span>
                    <span className="info_value">{order?.vendor_quantity}</span>
                  </div>
                  <div className="info_item">
                    <span className="info_label">Expected delivery day:</span>
                    <span className="info_value">5 to 7 Days </span>
                  </div>
                  <div className="info_item">
                    <span className="info_label">Total Amount:</span>
                    <span className="info_value amount">
                      ₹{formatIndianCurrency(order?.total_amount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Buyer Info Card */}
              <div className="info_box">
                <h3 className="box_title">Buyer Information</h3>
                <div className="info_content">
                  <div className="info_item">
                    <span className="info_label">Buyer Code:</span>
                    <span className="info_value">
                      {order?.customer?.customer_code || "-"}
                    </span>
                  </div>
                  <div className="info_item">
                    <span className="info_label">Shipping Address:</span>
                    <span className="info_value">
                      {order?.shipping_address
                        ? `${order?.shipping_address?.address_line1 || ""}${
                            order?.shipping_address?.address_line2
                              ? ", " + order?.shipping_address?.address_line2
                              : ""
                          }, ${order.shipping_address.city || ""}, ${
                            order?.shipping_address?.state || ""
                          } - ${order?.shipping_address?.pincode || ""}`
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Products Card - Full Width */}
            <div className="overview_grid overview_grid_2">
              <div className="info_box">
                <h3 className="box_title">Products</h3>
                <div className="info_content">
                  {order.order_item ? (
                    Array.isArray(order.order_item) ? (
                      order.order_item.map((p, index) => (
                        <div key={index} className="info_item">
                          <span className="info_label">Product Name:</span>
                          <span className="info_value">
                            {p.product_name || "Product Name"}
                            {p.sku && (
                              <span
                                style={{
                                  display: "block",
                                  fontSize: "12px",
                                  color: "#6b7280",
                                  marginTop: "4px",
                                }}
                              >
                                SKU: {p.product_sku}
                                {" "}({p.sku ? p.sku : p.product_sku})
                              </span>
                            )}
                            <span
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                color: "#6b7280",
                                marginTop: "4px",
                              }}
                            >
                              Quantity: {p.quantity}
                            </span>
                          </span>
                        </div>
                      ))
                    ) : typeof order.vendor_products === "object" ? (
                      Object.values(order.vendor_products).map((p, index) => (
                        <div key={index} className="info_item">
                          <span className="info_label">Product Name:</span>
                          <span className="info_value">
                            {p.product_name || "Product Name"}
                            {p.sku && (
                              <span
                                style={{
                                  display: "block",
                                  fontSize: "0.875rem",
                                  color: "#6b7280",
                                  marginTop: "4px",
                                }}
                              >
                                SKU: {p.sku}
                              </span>
                            )}
                            <span
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                color: "#6b7280",
                                marginTop: "4px",
                              }}
                            >
                              Quantity: {p.quantity}
                            </span>
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="info_item">
                        <span className="info_label">Product Name:</span>
                        <span className="info_value">
                          {order.vendor_products?.product_name ||
                            "Product Name"}
                          {order.vendor_products?.sku && (
                            <span
                              style={{
                                display: "block",
                                fontSize: "0.875rem",
                                color: "#6b7280",
                                marginTop: "4px",
                              }}
                            >
                              SKU: {order.vendor_products.sku}
                            </span>
                          )}
                          <span
                            style={{
                              display: "block",
                              fontSize: "0.875rem",
                              color: "#6b7280",
                              marginTop: "4px",
                            }}
                          >
                            Quantity: {order.vendor_products?.quantity || 1}
                          </span>
                        </span>
                      </div>
                    )
                  ) : (
                    <div className="info_item">
                      <span className="info_value">No products found</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Card */}
            {order?.payment_status === "under_review" ||
            order?.payment_status === "rejected" ? (
              <div className="overview_grid overview_grid_2">
                <div className="info_box">
                  <div
                    className={`no_actions_message payment_review_message ${
                      order?.payment_status === "rejected"
                        ? "payment_rejected_message"
                        : ""
                    }`}
                  >
                    <div className="payment_review_icon">
                      <FileSearch size={40} />
                    </div>
                    <h4>
                      {order?.payment_status === "rejected"
                        ? "Payment Rejected"
                        : "Payment Review Under Process"}
                    </h4>
                    <p>
                      {order?.payment_status === "rejected"
                        ? "Your payment has been rejected. Please contact support for assistance."
                        : "Your payment is currently under review. We'll notify you once the review is complete."}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              orderStatus !== "cancelled" &&
              orderStatus !== "returned" && (
                <div className="overview_grid overview_grid_2">
                  <div className="info_box">
                    <h3 className="box_title">Actions</h3>
                    <div className="action_buttons">
                      {renderOrderActionButtons()}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {activeTab === "timeline" &&
          (() => {
            const timelineData = getTimelineData();
            return (
              <div className="vendor_overview_container">
                <div className="overview_grid overview_grid_2">
                  <div className="info_box">
                    <h3 className="box_title">Order Timeline</h3>
                    {timelineData && timelineData.length > 0 ? (
                      <div className="timeline">
                        {timelineData.map((item) => (
                          <div key={item.id} className="timeline_item">
                            <div
                              className={`timeline_dot ${
                                item.active ? "active" : ""
                              } ${item.completed ? "completed" : ""}`}
                            />
                            <div className="timeline_info">
                              <div className="timeline_title">
                                <span>{item.title}</span>
                                {item.timestamp && (
                                  <span className="timeline_time">
                                    {item.timestamp}
                                  </span>
                                )}
                              </div>
                              <p>{item.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="no_timeline_message">
                        <p>No timeline data available for this order.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

        {/* Returns Tab */}
        {activeTab === "returned" && (
          <div className="vendor_overview_container">
            {returnsData && returnsData.length > 0 ? (
              <div className="overview_grid overview_grid_2">
                <div className="info_box">
                  <h3 className="box_title">Returns & Refunds</h3>
                  <div className="returns_list">
                    {returnsData.map((returnItem) => (
                      <div
                        key={returnItem.id || returnItem.return_id}
                        className="return_item"
                      >
                        <div className="return_header">
                          <span className="return_id">
                            Return #
                            {returnItem.id || returnItem.return_id || "N/A"}
                          </span>
                          {returnItem.status && (
                            <span
                              className="return_status"
                              style={{
                                color: getStatusColor(returnItem.status),
                              }}
                            >
                              {returnItem.status}
                            </span>
                          )}
                        </div>
                        <div className="return_info">
                          {returnItem.reason && (
                            <div className="return_row">
                              <span className="return_label">Reason:</span>
                              <span className="return_value">
                                {returnItem.reason}
                              </span>
                            </div>
                          )}
                          {returnItem.requested && (
                            <div className="return_row">
                              <span className="return_label">Requested:</span>
                              <span className="return_value">
                                {returnItem.requested_date
                                  ? dayjs(returnItem.requested_date).format(
                                      "MMM DD, YYYY"
                                    )
                                  : returnItem.requested}
                              </span>
                            </div>
                          )}
                          {returnItem.processed && (
                            <div className="return_row">
                              <span className="return_label">Processed:</span>
                              <span className="return_value">
                                {returnItem.processed_date
                                  ? dayjs(returnItem.processed_date).format(
                                      "MMM DD, YYYY"
                                    )
                                  : returnItem.processed}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Order Information */}
                <div className="overview_grid">
                  <div className="info_box">
                    <h3 className="box_title">Order Information</h3>
                    <div className="info_content">
                      <div className="info_item">
                        <span className="info_label">Order Date:</span>
                        <span className="info_value">
                          {formatDateForDisplay(order?.order_date)}
                          {/* {order?.order_date
                            ? dayjs(order?.order_date).format("MMM DD, YYYY")
                            : "-"} */}
                        </span>
                      </div>
                      <div className="info_item">
                        <span className="info_label">Payment Method:</span>
                        <span className="info_value">{displayPaymentMode}</span>
                      </div>
                      <div className="info_item">
                        <span className="info_label">Payment Status:</span>
                        <span className="info_value">
                          {displayPaymentStatus}
                        </span>
                      </div>
                      <div className="info_item">
                        <span className="info_label">Total Items:</span>
                        <span className="info_value">
                          {order?.vendor_quantity}
                        </span>
                      </div>
                      <div className="info_item">
                        <span className="info_label">Total Amount:</span>
                        <span className="info_value amount">
                          ₹{formatIndianCurrency(order?.total_amount)}
                        </span>
                      </div>
                      <div className="info_item">
                        <span className="info_label">Order Status:</span>
                        <span
                          className={`status_badge status_badge--${orderStatus.toLowerCase()}`}
                        >
                          {orderStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Buyer Info Card */}
                  <div className="info_box">
                    <h3 className="box_title">Buyer Information</h3>
                    <div className="info_content">
                      <div className="info_item">
                        <span className="info_label">Buyer Name:</span>
                        <span className="info_value">
                          {order?.customer?.name || "-"}
                        </span>
                      </div>
                      <div className="info_item">
                        <span className="info_label">Shipping Address:</span>
                        <span className="info_value">
                          {order?.shipping_address
                            ? `${order?.shipping_address?.address_line1 || ""}${
                                order?.shipping_address?.address_line2
                                  ? ", " +
                                    order?.shipping_address?.address_line2
                                  : ""
                              }, ${order.shipping_address.city || ""}, ${
                                order?.shipping_address?.state || ""
                              } ${order?.shipping_address?.pincode || ""}`
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Products Card - Full Width */}
                <div className="overview_grid overview_grid_2">
                  <div className="info_box">
                    <h3 className="box_title">Products</h3>
                    <div className="info_content">
                      {order.vendor_products ? (
                        Array.isArray(order.vendor_products) ? (
                          order.vendor_products.map((p, index) => (
                            <div key={index} className="info_item">
                              <span className="info_label">Product Name:</span>
                              <span className="info_value">
                                {p.product_name || "Product Name"}
                                {p.sku && (
                                  <span
                                    style={{
                                      display: "block",
                                      fontSize: "0.875rem",
                                      color: "#6b7280",
                                      marginTop: "4px",
                                    }}
                                  >
                                    SKU: {p.sku}
                                  </span>
                                )}
                                <span
                                  style={{
                                    display: "block",
                                    fontSize: "0.875rem",
                                    color: "#6b7280",
                                    marginTop: "4px",
                                  }}
                                >
                                  Quantity: {p.quantity || 1}
                                </span>
                              </span>
                            </div>
                          ))
                        ) : typeof order.vendor_products === "object" ? (
                          Object.values(order.vendor_products).map(
                            (p, index) => (
                              <div key={index} className="info_item">
                                <span className="info_label">
                                  Product Name:
                                </span>
                                <span className="info_value">
                                  {p.product_name || "Product Name"}
                                  {p.sku && (
                                    <span
                                      style={{
                                        display: "block",
                                        fontSize: "0.875rem",
                                        color: "#6b7280",
                                        marginTop: "4px",
                                      }}
                                    >
                                      SKU: {p.sku}
                                    </span>
                                  )}
                                  <span
                                    style={{
                                      display: "block",
                                      fontSize: "0.875rem",
                                      color: "#6b7280",
                                      marginTop: "4px",
                                    }}
                                  >
                                    Quantity: {p.quantity || 1}
                                  </span>
                                </span>
                              </div>
                            )
                          )
                        ) : (
                          <div className="info_item">
                            <span className="info_label">Product Name:</span>
                            <span className="info_value">
                              {order.vendor_products?.product_name ||
                                "Product Name"}
                              {order.vendor_products?.sku && (
                                <span
                                  style={{
                                    display: "block",
                                    fontSize: "0.875rem",
                                    color: "#6b7280",
                                    marginTop: "4px",
                                  }}
                                >
                                  SKU: {order.vendor_products.sku}
                                </span>
                              )}
                              <span
                                style={{
                                  display: "block",
                                  fontSize: "0.875rem",
                                  color: "#6b7280",
                                  marginTop: "4px",
                                }}
                              >
                                Quantity: {order.vendor_products?.quantity || 1}
                              </span>
                            </span>
                          </div>
                        )
                      ) : (
                        <div className="info_item">
                          <span className="info_value">No products found</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Product Details Modal */}
        {/* <ProductDetailsModal
          isOpen={showDispatchModal}
          onClose={() => setShowDispatchModal(false)}
          onSubmit={handleProductDetailsSubmit}
          loading={productDetailsLoading}
          orderData={{
            ...order,
            vendor_products: Array.isArray(order?.vendor_products)
              ? order.vendor_products
              : [],
            vendor: order?.vendor || {},
            order_id: order?.id || orderId,
            order_date: order?.order_date,
            total_amount: order?.total_amount,
          }}
        /> */}

        {/* Upload Delivery Proof Modal */}
        {showDeliveryModal && (
          <div className="modal_overlay">
            <div className="upload_modal">
              <div className="modal_header">
                <h3>Upload Delivery Proof</h3>
                <button className="close_btn" onClick={handleCloseModal}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal_content">
                {deliveryProof ? (
                  <div className="selected_image_preview">
                    <div className="image_container">
                      <img
                        src={URL.createObjectURL(deliveryProof)}
                        alt="Selected Delivery Proof"
                      />
                    </div>
                    <div className="file_info">
                      <h4>Selected File:</h4>
                      <p>{deliveryProof.name}</p>
                      <p className="file_size">
                        {(deliveryProof.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <RippleButton
                      variant="outline"
                      onClick={() => setDeliveryProof(null)}
                      className="change_file_btn"
                    >
                      Change File
                    </RippleButton>
                  </div>
                ) : (
                  <div className="upload_area">
                    <Upload size={30} />
                    <p>Drag and drop your delivery proof image here</p>
                    <p className="upload_hint">or click to browse files</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files[0]) {
                          handleFileSelect(e.target.files[0]);
                        }
                      }}
                      className="file_input"
                    />
                  </div>
                )}
              </div>
              <div className="modal_footer">
                <RippleButton variant="outline" onClick={handleCloseModal}>
                  Cancel
                </RippleButton>
                <RippleButton
                  variant="primary"
                  onClick={handleFileUpload}
                  disabled={!deliveryProof}
                >
                  Upload
                </RippleButton>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Order Modal */}
        <CustomModal
          isOpen={showCancelModal}
          onClose={handleCloseCancelModal}
          title="Cancel Order"
          icon={<CircleX size={24} />}
          size="small"
          loading={loading}
          actions={[
            {
              variant: "outline",
              onClick: handleCloseCancelModal,
              children: "Cancel",
              disabled: loading,
            },
            {
              variant: "primary",
              onClick: handleConfirmCancelOrder,
              children: loading ? "Cancelling..." : "Confirm Cancellation",
              disabled: loading || !cancelReason.trim(),
            },
          ]}
          showFooter={true}
        >
          <div className="cancel_order_form">
            <Input
              label="Cancellation Reason"
              size="large"
              placeholder="Please provide a reason for cancellation"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              required
              error={!cancelReason.trim() && cancelReason !== ""}
              errorMessage={
                !cancelReason.trim() && cancelReason !== ""
                  ? "Cancellation reason is required"
                  : ""
              }
              disabled={loading}
            />
          </div>
        </CustomModal>
      </div>
    </>
  );
};

export default VendorOrderDetails;
