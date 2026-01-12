import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import RippleButton from "./../../components/RippleButton";
import { ConfirmModal } from "./../../components/CustomModal";
import CustomModal from "../../components/CustomModal";
import { CircleX, Eye, Package, ChevronUp, ChevronDown } from "lucide-react";
import DataTable from "./../../components/DataTable";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { api } from "../../utils/axiosUtils";
import SearchBar from "../../components/SearchBar";
import FileUpload from "../../components/FileUpload";
import {
  formatIndianCurrency,
  isValidSearchTerm,
} from "../../common/common-functions";
import { toast } from "react-toastify";
import { useDebounce } from "../../utils/hooks/useDebounce";

dayjs.extend(isBetween);
dayjs.extend(utc);
dayjs.extend(timezone);

const navTabs = [
  { key: "all", label: "All Orders" },
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "dispatched", label: "Dispatched" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Canceled" },
  { key: "returned", label: "Returned" },
];

const resolveOrdersPayload = (payload) => {
  if (!payload) return { list: [], meta: null, status_counts: null };

  // New API response structure with status_counts
  if (payload?.orders?.data && Array.isArray(payload.orders.data)) {
    return {
      list: payload.orders.data,
      meta: payload.orders,
      status_counts: payload.status_counts || null,
    };
  }

  if (Array.isArray(payload?.orders)) {
    return {
      list: payload.orders,
      meta: payload,
      status_counts: payload.status_counts || null,
    };
  }

  if (Array.isArray(payload?.data?.data)) {
    return {
      list: payload.data.data,
      meta: payload.data,
      status_counts: payload.status_counts || null,
    };
  }

  if (Array.isArray(payload?.data)) {
    return {
      list: payload.data,
      meta: payload,
      status_counts: payload.status_counts || null,
    };
  }

  if (Array.isArray(payload)) {
    return { list: payload, meta: null, status_counts: null };
  }

  return {
    list: [],
    meta: payload,
    status_counts: payload.status_counts || null,
  };
};

const VendorOrder = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCancelOrderModal, setShowCancelOrderModal] = useState(false);
  const [selectedCancelOrder, setSelectedCancelOrder] = useState(null);
  const [expandedOrders, setExpandedOrders] = useState(new Set());
  const [searchOrdersTerm, setSearchOrdersTerm] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showGstHoldModal, setShowGstHoldModal] = useState(false);
  const [selectedOrderForGstHold, setSelectedOrderForGstHold] = useState(null);
  const [gstHoldImage, setGstHoldImage] = useState([]);
  const [uploadingGstHold, setUploadingGstHold] = useState(false);
  const [statusCounts, setStatusCounts] = useState(null);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const isFetchingRef = useRef(false);
  const searchDebounce = useDebounce(searchOrdersTerm , 500);

  const toggleOrderExpansion = (orderId) => {
    setExpandedOrders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  const orderDataColumns = [
    {
      label: "Product",
      accessor: "product_details",
      render: (val, row) => {
        const productDetails = Array.isArray(val)
          ? val
          : Object.values(val || {});

        return (
          <div className="product_image_cell">
            <div
              className="order_items_images"
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "4px",
              }}
            >
              {productDetails && productDetails.length > 0 ? (
                <>
                  {val.slice(0, 2).map((img, index) => (
                    <div
                      key={index}
                      style={{
                        width: "40px",
                        height: "40px",
                        position: "relative",
                        borderRadius: "4px",
                        overflow: "hidden",
                        border: "1px solid #e5e7eb",
                        backgroundColor: "#f3f4f6",
                        alignItems: "center",
                      }}
                    >
                      {img.image_url ? (
                        <img
                          src={img?.image_url && `${img.image_url}`}
                          alt={img?.product_name || "Product"}
                        />
                      ) : (
                        <Package size={16} />
                      )}
                    </div>
                  ))}
                  {productDetails.length > 2 && (
                    <span
                      className="more_items"
                      style={{
                        fontSize: "11px",
                        color: "#6b7280",
                        fontWeight: "500",
                        whiteSpace: "nowrap",
                      }}
                    >
                      +{productDetails.length - 1}
                    </span>
                  )}
                </>
              ) : (
                <div
                  className="product_image_placeholder"
                  style={{
                    width: "35px",
                    height: "35px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "4px",
                    border: "1px solid #e5e7eb",
                    color: "#9ca3af",
                  }}
                >
                  <Package size={16} />
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      label: "Order ID",
      accessor: "order_number",
      render: (val, row) => (
        <div className="order_number_cell">
          <span className="order_id" style={{ fontSize: "13px" }}>
            {val && val.length > 25 ? val.substring(0, 25) + "..." : val}{" "}
          </span>
        </div>
      ),
    },
    {
      label: "Buyer Code",
      accessor: "customer_code",
      render: (val, row) => (
        <div className="customer_cell">
          <span className="customer_name" style={{ fontSize: "13px" }}>
            {val && val.length > 15 ? val.substring(0, 15) + "..." : val}
          </span>
        </div>
      ),
    },
    {
      label: "Amount",
      accessor: "vendor_subtotal",
      render: (val, row) => {
        const vendorSubtotal =
          parseFloat(val || row?.vendor_subtotal || 0).toLocaleString(
            "en-IN"
          ) || 0;
        return (
          <div className="amount_cell">
            <div
              style={{ display: "flex", flexDirection: "column", gap: "2px" }}
            >
              <span
                className="amount"
                style={{ fontSize: "13px", fontWeight: "600" }}
              >
                ₹{vendorSubtotal}
              </span>
              {/* <span
                style={{
                  fontSize: "11px",
                  color: "#666",
                  fontWeight: "400",
                }}
              >
                (₹{vendorSubtotal} + ₹
                {razorpay_commision_amount.toLocaleString("en-IN")} Razorpay
                Commision + ₹{shippingAmount.toLocaleString("en-IN")} shipping
                charges)
              </span> */}
            </div>
          </div>
        );
      },
    },
    {
      label: "Payment Status",
      accessor: "payment_status",
      render: (val, row) => {
        const displayStatus = val
          ? val
              .replace(/_/g, " ")
              .split(" ")
              .map(
                (word) =>
                  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
              )
              .join(" ")
          : "";
        const statusClass = val ? val.toLowerCase().replace(/_/g, "-") : "";

        const displayPaymentMode = row.payment_method
          ? row.payment_method
              .replace(/_/g, " ")
              .split(" ")
              .map(
                (word) =>
                  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
              )
              .join(" ")
          : "";
        const paymentModeClass = row.payment_method
          ? row.payment_method.toLowerCase().replace(/_/g, "-")
          : "";

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span className={`status_badge status_badge--${statusClass}`}>
              {displayStatus}
            </span>
            <span className={`status_badge status_badge--${paymentModeClass}`}>
              {displayPaymentMode}
            </span>
          </div>
        );
      },
    },
    {
      label: "Date",
      accessor: "date",
      render: (val, row) => {
        const orderDate = dayjs.utc(val).tz("Asia/Kolkata");
        const formattedDate = orderDate.format("DD/MM/YYYY");
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span className="date" style={{ fontSize: "12px" }}>
              {formattedDate}
            </span>
          </div>
        );
      },
    },
    {
      label: "Order Status",
      accessor: "order_status",
      render: (val, row) => {
        // Use order_status from API, fallback to vendor_order_status if order_status is not available
        const status = val || row?.order_status || row?.vendor_order_status;
        if (!status)
          return (
            <span style={{ fontSize: "12px", padding: "4px 8px" }}>N/A</span>
          );
        const statusLower = status.toLowerCase();
        return (
          <span
            className={`status_badge status_badge--${statusLower}`}
            style={{ fontSize: "12px", padding: "4px 8px" }}
          >
            {statusLower === "returns"
              ? "Returned"
              : statusLower === "cancelled"
              ? "Cancelled"
              : status}
          </span>
        );
      },
    },
    {
      label: "GST Hold",
      accessor: "gst_hold",
      render: (val, row) => {
        const gstHoldImage = row?.gst_hold_image;
        const gstHoldImageUrl = row?.gst_hold_image_url;
        const gstVerifyFlag = row?.gst_verify_flag;
        const vendorOrderStatus = row?.vendor_order_status;

        if (
          !gstHoldImage &&
          !gstHoldImageUrl &&
          vendorOrderStatus?.toLowerCase() === "delivered"
        ) {
          return (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "2px" }}
            >
              <RippleButton
                variant="outline"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedOrderForGstHold(row);
                  setShowGstHoldModal(true);
                  setGstHoldImage([]);
                }}
              >
                Upload GST Hold Image
              </RippleButton>
            </div>
          );
        }

        // If gst_hold_image or gst_hold_image_url exists, show status badge with gst_verify_flag
        if (gstHoldImage || gstHoldImageUrl) {
          const verifyStatus = gstVerifyFlag
            ? String(gstVerifyFlag)
                .replace(/_/g, " ")
                .split(" ")
                .map(
                  (word) =>
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                )
                .join(" ")
            : "Pending";
          const statusClass = gstVerifyFlag
            ? String(gstVerifyFlag).toLowerCase().replace(/_/g, "-")
            : "pending";

          return (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "2px" }}
            >
              <span
                className={`status_badge status_badge--${statusClass}`}
                style={{ fontSize: "12px", padding: "4px 8px" }}
              >
                {verifyStatus}
              </span>
            </div>
          );
        }

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span className="date" style={{ fontSize: "12px" }}>
              {val || "-"}
            </span>
          </div>
        );
      },
    },
    {
      label: "Actions",
      accessor: "action",
      render: (val, row) => (
        <div className="action_column">
          <div className="action_buttons">
            <RippleButton
              variant="outline"
              className="download_btn"
              size="small"
              onClick={() => navigate(`/vendor/orders/${row.id}`)}
            >
              <Eye size={16} />
            </RippleButton>
          </div>
        </div>
      ),
    },
  ];

const fetchOrders = useCallback(
  async (showLoading = false, page, perPage, status, search) => {
    const searchValue =
      search !== undefined && search !== null ? search : searchDebounce;

    const cleanedSearch = searchValue?.trim();

    // 🚫 FE GUARD
    if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
      setOrders([]);
      setPaginationMeta({
        current_page: 1,
        per_page: rowsPerPage,
        total: 0,
        last_page: 1,
      });
      setStatusCounts(null);
      if (showLoading) setLoading(false);
      return;
    }

    if (isFetchingRef.current) return;

    try {
      isFetchingRef.current = true;
      if (showLoading) setLoading(true);

      setSelectedOrders([]);
      setExpandedOrders(new Set());

      const pageNum = page ?? currentPage;
      const perPageNum = perPage ?? rowsPerPage;
      const statusValue = status ?? activeTab;

      const params = {
        page: pageNum,
        per_page: perPageNum,
        status: statusValue === "all" ? "all" : statusValue,
        ...(cleanedSearch && { search: cleanedSearch }),
      };

      const response = await api.get("/vendor/orders", { params });

      const { list, meta, status_counts } = resolveOrdersPayload(
        response?.data
      );

      const normalized = list.map((o) => {
        let productDetails = o.vendor_products || [];
        if (!Array.isArray(productDetails)) {
          productDetails = Object.values(productDetails);
        }

        return {
          ...o,
          product_details: productDetails,
          date: o.order_date || o.date,
          order_status:
            (o.order_status || "").toLowerCase() === "returned"
              ? "returned"
              : (o.order_status || "").toLowerCase(),
        };
      });

      setOrders(normalized);
      setPaginationMeta(meta);
      if (status_counts) setStatusCounts(status_counts);
    } catch (e) {
      setOrders([]);
      setPaginationMeta(null);
    } finally {
      isFetchingRef.current = false;
      if (showLoading) setLoading(false);
    }
  },
  [currentPage, rowsPerPage, activeTab, searchDebounce]
);

useEffect(() => {
  fetchOrders(true, currentPage, rowsPerPage, activeTab, searchDebounce);
}, [currentPage, rowsPerPage, activeTab, searchDebounce, fetchOrders]);


  const formatDate = (date) => dayjs(date).format("DD-MM-YYYY");

  const handleStatusTabClick = (statusKey) => {
    setActiveTab(statusKey);
    setCurrentPage(1); // Reset to page 1 when tab changes
  };

  const searchFilter = useCallback(
    (order) => {
      if (!searchOrdersTerm.trim()) return true;

      const searchTerm = searchOrdersTerm.toLowerCase().trim();

      const orderIdMatch =
        order.order_number &&
        order.order_number.toLowerCase().includes(searchTerm);

      // Search in buyer code
      const buyerCodeMatch =
        order.customer_code &&
        order.customer_code.toLowerCase().includes(searchTerm);

      // Search in product names
      const productDetails = Array.isArray(order.product_details)
        ? order.product_details
        : Array.isArray(order.vendor_products)
        ? order.vendor_products
        : Object.values(order.product_details || order.vendor_products || {});

      const productNameMatch = productDetails.some(
        (product) =>
          product?.product_name &&
          product.product_name.toLowerCase().includes(searchTerm)
      );

      // Search in order status (both raw and formatted)
      const orderStatusRaw = order.order_status
        ? order.order_status.toLowerCase()
        : "";
      const orderStatusFormatted = order.order_status
        ? order.order_status === "returns"
          ? "returned"
          : order.order_status.toLowerCase()
        : "";
      const orderStatusMatch =
        orderStatusRaw.includes(searchTerm) ||
        orderStatusFormatted.includes(searchTerm);

      // Search in payment status (both raw and formatted)
      const paymentStatusRaw = order.payment_status
        ? order.payment_status.toLowerCase().replace(/_/g, " ")
        : "";
      const paymentStatusFormatted = order.payment_status
        ? order.payment_status
            .replace(/_/g, " ")
            .split(" ")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join(" ")
            .toLowerCase()
        : "";
      const paymentMethodRaw = order.payment_method
        ? order.payment_method.toLowerCase().replace(/_/g, " ")
        : "";
      const paymentMethodFormatted = order.payment_method
        ? order.payment_method
            .replace(/_/g, " ")
            .split(" ")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join(" ")
            .toLowerCase()
        : "";
      const paymentStatusMatch =
        paymentStatusRaw.includes(searchTerm) ||
        paymentStatusFormatted.includes(searchTerm) ||
        paymentMethodRaw.includes(searchTerm) ||
        paymentMethodFormatted.includes(searchTerm);

      // Search in date (formatted as DD-MM-YYYY)
      let dateMatch = false;
      if (order.date || order.order_date) {
        try {
          const orderDate = dayjs
            .utc(order.date || order.order_date)
            .tz("Asia/Kolkata");
          const formattedDate = orderDate.format("DD-MM-YYYY");
          const formattedDateWithSlashes = orderDate.format("DD/MM/YYYY");
          const formattedDateWithoutSeparators = formattedDate.replace(
            /[-/]/g,
            ""
          );
          const searchTermWithoutSeparators = searchTerm.replace(/[-/]/g, "");

          dateMatch =
            formattedDate.toLowerCase().includes(searchTerm) ||
            formattedDateWithSlashes.toLowerCase().includes(searchTerm) ||
            formattedDateWithoutSeparators.includes(
              searchTermWithoutSeparators
            );
        } catch (e) {
          // If date parsing fails, skip date search
        }
      }

      return (
        orderIdMatch ||
        buyerCodeMatch ||
        productNameMatch ||
        orderStatusMatch ||
        paymentStatusMatch ||
        dateMatch
      );
    },
    [searchOrdersTerm]
  );

  // Apply search filter to orders (client-side filtering)
  const displayOrders = useMemo(() => {
    return orders.filter(searchFilter);
  }, [orders, searchFilter]);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchOrdersTerm]);

  const handleSingleCancel = () => {
    if (!selectedCancelOrder) return;

    const updatedData = orders.map((o) =>
      o.id === selectedCancelOrder.id ? { ...o, order_status: "cancelled" } : o
    );

    setOrders(updatedData);

    setShowCancelOrderModal(false);
    setSelectedCancelOrder(null);
  };

  return (
    <>
      <Helmet>
        <title>Orders | BuildMart</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>Orders Management</h1>
          <RippleButton variant="outline" size="small" onClick={() => {
            navigate("/vendor/orders/add");
          }}>
            + Add Product
          </RippleButton>
        </div>
        <div className="orders_container">
          <SearchBar
            placeholder="Search by Order ID, Buyer Code or Status..."
            value={searchOrdersTerm}
            onChange={setSearchOrdersTerm}
          />
          <DataTable
            isLoading={loading}
            selectedRows={[]}
            loadingText="Loading orders..."
            data={orders}
            totalCount={paginationMeta?.total_count || paginationMeta?.total}
            tabs={{
              tabs: navTabs.map((tab) => ({
                key: tab.key,
                label: tab.label,
                count: statusCounts?.[tab.key] ?? 0,
              })),
              activeTab,
              onTabClick: handleStatusTabClick,
            }}
            pagination={{
              rowsPerPage,
              totalRows: searchOrdersTerm.trim()
                ? orders.length
                : paginationMeta?.total || orders.length,
              currentPage,
              onPageChange: setCurrentPage,
              onRowsPerPageChange: (val) => {
                setRowsPerPage(Number(val));
                setCurrentPage(1);
              },
              rowsPerPageOptions: [10, 20, 50, 100, 125],
            }}
            noDataMessage="Orders not found."
            renderCustomTable={() => (
              <>
                {/* {loading ? (
                  <div className="table_loading_wrapper">
                    <div className="loading_container">
                      <PageLoader />
                      <div className="loading_text">Loading orders...</div>
                    </div>
                  </div>
                ) : (
                )} */}
                <table className="order_table">
                  <thead>
                    <tr>
                      {orderDataColumns.map((col) => (
                        <th key={col.accessor}>{col.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const isExpanded = expandedOrders.has(order.id);
                      const productDetails = Array.isArray(
                        order.product_details
                      )
                        ? order.product_details
                        : Object.values(order.product_details || {});
                      const hasMultipleProducts = productDetails.length > 1;
                      const isExpandable = hasMultipleProducts;

                      return (
                        <React.Fragment key={order.id}>
                          <tr
                            className={`order_row ${
                              isExpandable ? "expandable_row" : ""
                            } ${isExpanded ? "expanded" : ""}`}
                            onClick={() => {
                              if (isExpandable) {
                                toggleOrderExpansion(order.id);
                              }
                            }}
                            style={{
                              cursor: isExpandable ? "pointer" : "default",
                            }}
                          >
                            {orderDataColumns.map((col) => (
                              <td
                                key={col.accessor}
                                onClick={(e) => {
                                  if (col.accessor === "action") {
                                    e.stopPropagation();
                                  }
                                }}
                              >
                                {col.accessor === "product_details" &&
                                isExpandable ? (
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "8px",
                                    }}
                                  >
                                    {col.render
                                      ? col.render(order[col.accessor], order)
                                      : order[col.accessor]}
                                    <span
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        color: "#6b7280",
                                        transition: "transform 0.2s ease",
                                      }}
                                    >
                                      {isExpanded ? (
                                        <ChevronUp size={16} />
                                      ) : (
                                        <ChevronDown size={16} />
                                      )}
                                    </span>
                                  </div>
                                ) : col.render ? (
                                  col.render(order[col.accessor], order)
                                ) : (
                                  order[col.accessor]
                                )}
                              </td>
                            ))}
                          </tr>
                          {isExpanded &&
                            hasMultipleProducts &&
                            productDetails.map((product, productIndex) => (
                              <tr
                                key={`${order.id}-product-${productIndex}`}
                                className="expanded_product_row"
                              >
                                <td>
                                  <div className="product_image_cell">
                                    <div
                                      className="order_items_images"
                                      style={{
                                        display: "flex",
                                        flexDirection: "row",
                                        alignItems: "center",
                                        gap: "4px",
                                      }}
                                    >
                                      <div
                                        style={{
                                          width: "40px",
                                          height: "40px",
                                        }}
                                      >
                                        {product.image_url ? (
                                          <img
                                            src={
                                              product?.image_url &&
                                              `${product.image_url}`
                                            }
                                            alt={
                                              product?.product_name || "Product"
                                            }
                                            style={{
                                              width: "100%",
                                              height: "100%",
                                              objectFit: "cover",
                                            }}
                                          />
                                        ) : (
                                          <div
                                            style={{
                                              width: "100%",
                                              height: "100%",
                                              display: "flex",
                                              alignItems: "center",
                                              justifyContent: "center",
                                            }}
                                          >
                                            <Package size={16} />
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="order_number_cell">
                                    <span
                                      className="order_id"
                                      style={{
                                        fontSize: "13px",
                                        color: "#6b7280",
                                      }}
                                    >
                                      {product?.product_name &&
                                      product?.product_name.length > 25
                                        ? product?.product_name.substring(
                                            0,
                                            25
                                          ) + "..."
                                        : product?.product_name}{" "}
                                      {product?.product_variants?.sku && (
                                        <span style={{ color: "#9ca3af" }}>
                                          ({product.product_variants.sku})
                                        </span>
                                      )}
                                    </span>
                                    <div className="customer_cell">
                                      <span
                                        className="customer_name"
                                        style={{
                                          fontSize: "13px",
                                          color: "#6b7280",
                                        }}
                                      >
                                        Qty: {product?.quantity || 1}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="customer_cell">
                                    <span
                                      className="customer_name"
                                      style={{
                                        fontSize: "13px",
                                        color: "#6b7280",
                                      }}
                                    >
                                      #{order.customer_code || "N/A"}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <div className="amount_cell">
                                    <span
                                      className="amount"
                                      style={{
                                        fontSize: "13px",
                                        fontWeight: "600",
                                        color: "#6b7280",
                                      }}
                                    >
                                      ₹
                                      {parseFloat(
                                        product?.sub_total ||
                                          product?.unit_price ||
                                          0
                                      ).toLocaleString("en-IN")}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "4px",
                                    }}
                                  >
                                    <span
                                      className={`status_badge status_badge--${order.payment_status
                                        ?.toLowerCase()
                                        .replace(/_/g, "-")}`}
                                    >
                                      {order.payment_status
                                        ? order.payment_status
                                            .replace(/_/g, " ")
                                            .split(" ")
                                            .map(
                                              (word) =>
                                                word.charAt(0).toUpperCase() +
                                                word.slice(1).toLowerCase()
                                            )
                                            .join(" ")
                                        : ""}
                                    </span>
                                    <span
                                      className={`status_badge status_badge--${order.payment_method
                                        ?.toLowerCase()
                                        .replace(/_/g, "-")}`}
                                    >
                                      {order.payment_method
                                        ? order.payment_method
                                            .replace(/_/g, " ")
                                            .split(" ")
                                            .map(
                                              (word) =>
                                                word.charAt(0).toUpperCase() +
                                                word.slice(1).toLowerCase()
                                            )
                                            .join(" ")
                                        : ""}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "2px",
                                    }}
                                  >
                                    <span
                                      className="date"
                                      style={{
                                        fontSize: "12px",
                                        color: "#6b7280",
                                      }}
                                    >
                                      {formatDate(order.date)}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <span
                                    className={`status_badge status_badge--${order.order_status?.toLowerCase()}`}
                                    style={{
                                      fontSize: "12px",
                                      padding: "4px 8px",
                                      opacity: 0.7,
                                    }}
                                  >
                                    {order.order_status === "returns"
                                      ? "Returned"
                                      : order.order_status}
                                  </span>
                                </td>
                                <td></td>
                                <td></td>
                              </tr>
                            ))}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}
          />
        </div>
      </div>
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={() => {
          const remainingSelected = selectedOrders.filter(
            (id) => !displayOrders.some((order) => order.id === id)
          );
          setSelectedOrders(remainingSelected);
          setShowCancelModal(false);
        }}
        title="Cancel Selected Orders"
        message="Are you sure you want to cancel selected orders?"
        confirmText="Yes"
        cancelText="No"
        confirmVariant="danger"
        icon={<CircleX />}
      />
      <ConfirmModal
        isOpen={showCancelOrderModal}
        onClose={() => {
          setShowCancelOrderModal(false);
          setSelectedCancelOrder(null);
        }}
        onConfirm={() => handleSingleCancel()}
        title="Cancel Order"
        message="Are you sure you want to cancel this order?"
        confirmText="Yes"
        cancelText="No"
        confirmVariant="danger"
        icon={<CircleX />}
      />
      <CustomModal
        isOpen={showGstHoldModal}
        onClose={() => {
          setShowGstHoldModal(false);
          setSelectedOrderForGstHold(null);
          setGstHoldImage([]);
        }}
        title="Upload GST Hold Image"
        size="small"
        showFooter={true}
        actions={[
          {
            variant: "outline",
            size: "medium",
            onClick: () => {
              setShowGstHoldModal(false);
              setSelectedOrderForGstHold(null);
              setGstHoldImage([]);
            },
            children: "Cancel",
          },
          {
            variant: "primary",
            size: "medium",
            onClick: async () => {
              if (gstHoldImage.length === 0 || !selectedOrderForGstHold) {
                return;
              }

              const file = gstHoldImage[0];
              if (!(file instanceof File)) {
                toast.error("Please upload a valid image file");
                return;
              }

              setUploadingGstHold(true);
              try {
                const formData = new FormData();
                formData.append("gst_hold_image", file);

                const orderId = selectedOrderForGstHold.id;
                const response = await api.upload(
                  `/vendor/payments/order/${orderId}/upload-gst-hold-image`,
                  formData
                );

                if (
                  response.data &&
                  response.status >= 200 &&
                  response.status < 300
                ) {
                  toast.success("GST Hold Image uploaded successfully");
                  setShowGstHoldModal(false);
                  setSelectedOrderForGstHold(null);
                  setGstHoldImage([]);
                  // Refresh orders list
                  fetchOrders(
                    true,
                    currentPage,
                    rowsPerPage,
                    activeTab,
                    searchOrdersTerm
                  );
                } else {
                  toast.error(
                    response.data?.message || "Failed to upload GST Hold Image"
                  );
                }
              } catch (error) {
                toast.error(
                  error.response?.data?.message ||
                    "Failed to upload GST Hold Image. Please try again."
                );
              } finally {
                setUploadingGstHold(false);
              }
            },
            children: "Submit",
            disabled:
              gstHoldImage.length === 0 ||
              !selectedOrderForGstHold ||
              uploadingGstHold,
            loading: uploadingGstHold,
          },
        ]}
      >
        <FileUpload
          label="GST Hold Image"
          accept="image/*"
          multiple={false}
          files={gstHoldImage}
          onFileSelect={(files) => setGstHoldImage(files)}
          onFileRemove={(files) => setGstHoldImage(files)}
          required={true}
          maxSize={5}
        />
      </CustomModal>
    </>
  );
};

export default VendorOrder;
