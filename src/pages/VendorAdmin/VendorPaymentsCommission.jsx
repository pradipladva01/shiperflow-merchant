import React, { useState, useEffect, useMemo } from "react";
import {
  TrendingUp,
  FileText,
  Download,
  Clock,
  Users,
  Eye,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";
import { Helmet } from "react-helmet-async";
import { api } from "../../utils/axiosUtils";
import { toast } from "react-toastify";
import DataTable from "../../components/DataTable";
import SearchBar from "../../components/SearchBar";
import CustomModal from "../../components/CustomModal";
import Input from "../../components/Input";
import {
  formatIndianCurrency,
  isValidSearchTerm,
} from "../../common/common-functions";
import { useDebounce } from "../../utils/hooks/useDebounce";

const VendorPaymentsCommission = () => {
  const [orderData, setOrderData] = useState([]);
  const [payoutHistory, setPayoutHistory] = useState([]);
  const [isLoadingOrderBreakdown, setIsLoadingOrderBreakdown] = useState(false);
  const [isLoadingPayoutHistory, setIsLoadingPayoutHistory] = useState(false);
  const [searchOrderId, setSearchOrderId] = useState("");
  const [searchPayoutId, setSearchPayoutId] = useState("");
  const [dashboardSummary, setDashboardSummary] = useState({
    totalSales: 0,
    totalCommission: 0,
    netEarnings: 0,
    payouts: 0,
    totalSalesChange: "0%",
    totalCommissionChange: "0%",
    netEarningsChange: "0%",
    payoutsChange: "0%",
  });
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [payoutCurrentPage, setPayoutCurrentPage] = useState(1);
  const [payoutRowsPerPage, setPayoutRowsPerPage] = useState(10);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderPagination, setOrderPagination] = useState({});
  const [payoutPagination, setPayoutPagination] = useState({});
  const debouncedSearch = useDebounce(searchOrderId, 500);
  const payoutDebouncedSearch = useDebounce(searchPayoutId, 500);

  const formatDateForDisplay = (isoDate) => {
    if (!isoDate) return "";
    const date = new Date(isoDate);
    if (isNaN(date.getTime())) return isoDate || "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const fetchOrderBreakdown = async (page = 1, perPage = 10) => {
    const cleanedSearch = debouncedSearch?.trim();

    // 🚫 FE GUARD — no API call
    if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
      setOrderData([]);
      setOrderPagination({
        current_page: 1,
        per_page: perPage,
        total_count: 0,
        total: 0,
        last_page: 1,
      });
      setIsLoadingOrderBreakdown(false);
      return;
    }

    try {
      setIsLoadingOrderBreakdown(true);

      const params = new URLSearchParams();

      if (debouncedSearch) {
        params.append("search", debouncedSearch);
      }

      params.append("page", page);
      params.append("per_page", perPage);

      const response = await api.get(
        `/vendor/payments/order-level-breakdown?${params.toString()}`
      );

      if (response.status >= 200 && response.status < 300) {
        const data = response.data?.data || response.data || [];
        const orders = Array.isArray(data) ? data : data.orders || [];

        const mappedOrders = orders.map((order) => ({
          id: order.order_id || order.id || order.orderId || "N/A",
          orderIdNumber:
            order.order_id_number ||
            order.orderIdNumber ||
            order.order_id ||
            order.id ||
            order.orderId ||
            "N/A",
          buyer: order.buyer_name || order.buyer || order.buyerName || "N/A",
          orderValue:
            order.order_value || order.orderValue || order.total_amount || 0,
          gst: order.gst || order.gst_amount || order.gstAmount || 0,
          tcs: order.tcs || order.tcs_amount || order.tcsAmount || 0,
          tds: order.tds || order.tds_amount || order.tdsAmount || 0,
          commission:
            order.commission ||
            order.commission_amount ||
            order.commissionAmount ||
            0,
          netEarning:
            order.net_earning || order.netEarning || order.net_earnings || 0,
          status: order.status || order.order_status || "Pending",
          nextSettlement: formatDateForDisplay(order.next_settlement),
        }));
        setOrderData(mappedOrders);
        setOrderPagination(data?.pagination);
      } else {
        throw new Error(
          response.data?.message || "Failed to fetch order breakdown"
        );
      }
    } catch (error) {
      let errorMessage = "Failed to load order breakdown. Please try again.";

      if (error.response) {
        errorMessage =
          error.response.data?.message ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "Unable to connect to server. Please check your internet connection.";
      } else {
        errorMessage = error.message || "An unexpected error occurred.";
      }

      toast.error(errorMessage, { variant: "error" });
      setOrderData([]);
    } finally {
      setIsLoadingOrderBreakdown(false);
    }
  };

  const fetchPayoutHistory = async (page = 1, perPage = 10) => {
    const cleanedSearch = payoutDebouncedSearch?.trim();

    // 🚫 FE GUARD — stop here, no API call
    if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
      setPayoutHistory([]);
      setPayoutPagination({
        current_page: 1,
        per_page: perPage,
        total: 0,
        last_page: 1,
      });
      return;
    }
    try {
      setIsLoadingPayoutHistory(true);
      const params = new URLSearchParams();

      if (payoutDebouncedSearch) {
        params.append("search", payoutDebouncedSearch);
      }

      params.append("page", page);
      params.append("per_page", perPage);
      const response = await api.get(
        `/vendor/payments/payout-history?${params.toString()}`
      );

      if (response.status >= 200 && response.status < 300) {
        const data = response.data?.data || response.data || [];
        const payouts = Array.isArray(data) ? data : data.payouts || [];

        const mappedPayouts = payouts.map((payout) => ({
          id: payout.settlement_id || payout.id || "N/A",
          settlementId: payout.settlement_id || "N/A",
          orderId: payout.order_id || "N/A",
          transactionId: payout.transaction_id || "N/A",
          date: formatDateForDisplay(
            payout.date_iso || payout.transaction_date || payout.date
          ),
          dateIso: payout.date_iso || payout.transaction_date || payout.date,
          transactionDate:
            payout.transaction_date || payout.date_iso || payout.date,
          amount:
            payout.amount || payout.payout_amount || payout.total_amount || 0,
          status: payout.status || payout.payout_status || "Pending",
          vendorPaymentStatus:
            payout.vendor_payment_status || payout.status || "Pending",
          mode:
            payout.mode ||
            payout.payment_mode ||
            payout.paymentMode ||
            "Bank Transfer",
          receiptFilePath: payout.receipt_file_path || null,
          receiptFileUrl: payout.receipt_file_url || null,
          month: payout.month || "N/A",
          settlementMonth: payout.settlement_month || "N/A",
          invoiceId: payout.invoice_id || null,
          invoiceUrl: payout.invoice_url || null,
          createdAt: payout.created_at || null,
          updatedAt: payout.updated_at || null,
          orders: payout.orders_count
            ? `${payout.orders_count} ${
                payout.orders_count === 1 ? "order" : "orders"
              }`
            : payout.orders || "0 orders",
        }));
        setPayoutPagination(data?.pagination);
        setPayoutHistory(mappedPayouts);
      } else {
        throw new Error(
          response.data?.message || "Failed to fetch payout history"
        );
      }
    } catch (error) {
      let errorMessage = "Failed to load payout history. Please try again.";

      if (error.response) {
        errorMessage =
          error.response.data?.message ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "Unable to connect to server. Please check your internet connection.";
      } else {
        errorMessage = error.message || "An unexpected error occurred.";
      }

      toast.error(errorMessage, { variant: "error" });
      setPayoutHistory([]);
    } finally {
      setIsLoadingPayoutHistory(false);
    }
  };

  const fetchDashboardSummary = async () => {
    try {
      setIsLoadingDashboard(true);
      const response = await api.get(
        "/vendor/payments/payments-commission-summary"
      );

      if (response.status >= 200 && response.status < 300) {
        const data = response.data?.data || response.data || {};

        const extractValue = (field) => {
          if (!field) return 0;
          if (typeof field === "object" && field.value !== undefined) {
            return field.value;
          }
          if (typeof field === "number") return field;
          return 0;
        };

        const extractChange = (field) => {
          if (!field) return "0%";
          if (typeof field === "object") {
            return field.change_percentage || field.changePercentage || "0%";
          }
          if (typeof field === "string") return field;
          return "0%";
        };

        setDashboardSummary({
          totalSales: extractValue(data.total_sales || data.totalSales),
          totalCommission: extractValue(
            data.total_commission || data.totalCommission
          ),
          netEarnings: extractValue(data.net_earnings || data.netEarnings),
          payouts: extractValue(data.payouts || data.total_payouts),
          totalSalesChange: extractChange(data.total_sales || data.totalSales),
          totalCommissionChange: extractChange(
            data.total_commission || data.totalCommission
          ),
          netEarningsChange: extractChange(
            data.net_earnings || data.netEarnings
          ),
          payoutsChange: extractChange(data.payouts || data.total_payouts),
        });
      } else {
        throw new Error(
          response.data?.message || "Failed to fetch dashboard summary"
        );
      }
    } catch (error) {
      let errorMessage = "Failed to load dashboard summary. Please try again.";

      if (error.response) {
        errorMessage =
          error.response.data?.message ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "Unable to connect to server. Please check your internet connection.";
      } else {
        errorMessage = error.message || "An unexpected error occurred.";
      }

      toast.error(errorMessage, { variant: "error" });
    } finally {
      setIsLoadingDashboard(false);
    }
  };

  const handleDownloadInvoice = async (orderIdNumber) => {
    if (!orderIdNumber) {
      toast.error("Order ID missing. Please try again.", { variant: "error" });
      return;
    }

    try {
      setDownloadingInvoiceId(orderIdNumber);
      const response = await api.get(
        `/vendor/payments/order/${orderIdNumber}/invoice`,
        {
          responseType: "blob",
        }
      );

      const contentType =
        response.headers?.["content-type"] || "application/pdf";
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice-${orderIdNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      let errorMessage = "Unable to download invoice. Please try again.";

      if (error.response) {
        errorMessage =
          error.response.data?.message ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "Unable to connect to server. Please check your internet connection.";
      } else {
        errorMessage = error.message || errorMessage;
      }

      toast.error(errorMessage, { variant: "error" });
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  useEffect(() => {
    fetchDashboardSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchOrderBreakdown(1, rowsPerPage);
  }, [debouncedSearch, rowsPerPage]);

  useEffect(() => {
    fetchPayoutHistory(1, payoutRowsPerPage);
  }, [payoutDebouncedSearch, payoutRowsPerPage]);

  // Filter order data based on search term
  const filteredOrderData = useMemo(() => {
    const term = (searchOrderId || "").trim().toLowerCase();
    if (!term) return orderData;

    return orderData.filter((order) => {
      const matches = (val) =>
        (val || "").toString().toLowerCase().includes(term);
      return (
        matches(order.id) ||
        matches(order.buyer) ||
        matches(order.status) ||
        matches(order.orderValue) ||
        matches(order.netEarning) ||
        matches(order.nextSettlement)
      );
    });
  }, [orderData, searchOrderId]);

  // Filter payout history based on search term - searches through ALL data
  const filteredPayoutHistory = useMemo(() => {
    const term = (searchPayoutId || "").trim().toLowerCase();
    if (!term) return payoutHistory;

    return payoutHistory.filter((payout) => {
      // Settlement ID match
      const settlementIdMatch = (payout.settlementId || payout.id || "")
        .toString()
        .toLowerCase()
        .includes(term);

      // Transaction ID match
      const transactionIdMatch = (payout.transactionId || "")
        .toString()
        .toLowerCase()
        .includes(term);

      // Order ID match
      const orderIdMatch = (payout.orderId || "")
        .toString()
        .toLowerCase()
        .includes(term);

      // Date match - handle different date formats
      let dateMatch = false;
      if (payout.date) {
        const dateStr = payout.date.toString().toLowerCase();
        // Remove separators for flexible matching (DD/MM/YYYY, DD-MM-YYYY, etc.)
        const dateWithoutSeparators = dateStr.replace(/[-/]/g, "");
        const termWithoutSeparators = term.replace(/[-/]/g, "");
        dateMatch =
          dateStr.includes(term) ||
          dateWithoutSeparators.includes(termWithoutSeparators);
      }

      // Status match
      const statusMatch = (payout.status || "")
        .toString()
        .toLowerCase()
        .includes(term);

      // Mode match
      const modeMatch = (payout.mode || "")
        .toString()
        .toLowerCase()
        .includes(term);

      // Orders match
      const ordersMatch = (payout.orders || "")
        .toString()
        .toLowerCase()
        .includes(term);

      return (
        settlementIdMatch ||
        transactionIdMatch ||
        orderIdMatch ||
        dateMatch ||
        statusMatch ||
        modeMatch ||
        ordersMatch
      );
    });
  }, [payoutHistory, searchPayoutId]);

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case "settled":
        return "status-settled";
      case "processing":
        return "status-processing";
      case "pending":
        return "status-pending";
      case "completed":
        return "status-completed";
      default:
        return "status-default";
    }
  };

  const orderBreakdownColumns = [
    {
      label: "Order ID",
      accessor: "id",
      render: (val) => (
        <div className="order-id" style={{ fontSize: "13px" }}>
          {val}
        </div>
      ),
    },
    {
      label: "Buyer",
      accessor: "buyer",
    },
    {
      label: "Order Value",
      accessor: "orderValue",
      render: (val) => {
        const numValue = parseFloat(val) || 0;
        return (
          <span className="amount order-value">
            ₹{formatIndianCurrency(numValue)}
          </span>
        );
      },
    },
    {
      label: "GST",
      accessor: "gst",
      render: (val) => (
        <div
          className="amount gst"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          ₹{formatIndianCurrency(val)}
        </div>
      ),
    },
    {
      label: "TCS",
      accessor: "tcs",
      render: (val) => (
        <div
          className="amount deduction"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          ₹{formatIndianCurrency(val)}
        </div>
      ),
    },
    {
      label: "TDS",
      accessor: "tds",
      render: (val) => (
        <div
          className="amount deduction"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          ₹{formatIndianCurrency(val)}
        </div>
      ),
    },
    {
      label: "Commission",
      accessor: "commission",
      render: (val) => (
        <div
          className="amount deduction"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          ₹{formatIndianCurrency(val)}
        </div>
      ),
    },
    {
      label: "Net Earning",
      accessor: "netEarning",
      render: (val) => (
        <span className="amount net-earning">₹{formatIndianCurrency(val)}</span>
      ),
    },
    {
      label: "Next Settlement",
      accessor: "nextSettlement",
    },
    {
      label: "Recipt",
      accessor: "invoice",
      render: (val, row) => (
        <RippleButton
          className="view_pdf_btn"
          size="sm"
          onClick={() => handleDownloadInvoice(row.orderIdNumber)}
          disabled={downloadingInvoiceId === row.orderIdNumber}
        >
          <Download size={16} />
          {downloadingInvoiceId === row.orderIdNumber ? "Loading..." : "PDF"}
        </RippleButton>
      ),
    },
  ];

  const handleViewPayout = (payout) => {
    setSelectedPayout(payout);
    setShowPayoutModal(true);
  };

  const payoutHistoryColumns = [
    {
      label: "Settlement ID",
      accessor: "settlementId",
      render: (val) => (
        <div style={{ fontSize: "13px", fontWeight: "500" }}>{val}</div>
      ),
    },
    {
      label: "Date",
      accessor: "date",
    },
    {
      label: "Amount",
      accessor: "amount",
      render: (val) => {
        const numValue = parseFloat(val) || 0;
        return (
          <span className="amount order-value">
            ₹{formatIndianCurrency(numValue)}
          </span>
        );
      },
    },
    {
      label: "Transaction ID",
      accessor: "transactionId",
      render: (val) => <div style={{ fontSize: "13px" }}>{val || "N/A"}</div>,
    },
    {
      label: "Status",
      accessor: "status",
      render: (val) => (
        <span
          className={`status_badge status_badge--${getStatusBadgeClass(val)}`}
        >
          {val}
        </span>
      ),
    },
    {
      label: "Mode",
      accessor: "mode",
    },
    {
      label: "Actions",
      accessor: "actions",
      render: (val, row) => (
        <RippleButton
          variant="outline"
          className="download_btn"
          size="small"
          onClick={() => handleViewPayout(row)}
        >
          <Eye size={16} />
        </RippleButton>
      ),
    },
  ];

  return (
    <>
      <Helmet>
        <title>Payments & Commission | BuildMart</title>
      </Helmet>
      <div className="vendor-payments-commission">
        <div className="page_header">
          <h1>Payments & Commission</h1>
        </div>
        <div className="dashboard_section">
          <div className="page_content">
            <div className="card_main">
              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
                  >
                    <FileText size={20} />
                  </div>
                  <h6>Total Sales</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>
                      ₹{formatIndianCurrency(dashboardSummary.totalSales)}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(34, 197, 94, 0.1)" }}
                  >
                    <TrendingUp size={20} />
                  </div>
                  <h6>Total Commission</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>
                      ₹{formatIndianCurrency(dashboardSummary.totalCommission)}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(245, 158, 11, 0.1)" }}
                  >
                    <Clock size={20} />
                  </div>
                  <h6>Net Earnings</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>
                      ₹{formatIndianCurrency(dashboardSummary.netEarnings)}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(239, 68, 68, 0.1)" }}
                  >
                    <Users size={20} />
                  </div>
                  <h6>Payouts</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>₹{formatIndianCurrency(dashboardSummary.payouts)}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="main-content">
          <div className="left-section">
            <div className="orders_container">
              <div className="section-header">
                <h3>Order-Level Breakdown</h3>
              </div>
              <SearchBar
                placeholder="Search by order ID or buyer code..."
                value={searchOrderId}
                onChange={setSearchOrderId}
              />
              <DataTable
                columns={orderBreakdownColumns}
                data={orderData}
                isLoading={isLoadingOrderBreakdown}
                loadingText="Loading order breakdown..."
                totalCount={
                  orderPagination?.total_count || orderPagination?.total
                }
                pagination={{
                  rowsPerPage,
                  totalRows: orderPagination?.total,
                  currentPage,
                  onPageChange: setCurrentPage,
                  onRowsPerPageChange: (val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  },
                  rowsPerPageOptions: [10, 20, 50, 100, 125],
                }}
              />
              {!isLoadingOrderBreakdown && filteredOrderData.length === 0 && (
                <h6 className="no_data_found">No order found.</h6>
              )}
            </div>
            <div className="orders_container">
              <div className="section-header">
                <h3>Payout History</h3>
              </div>
              <SearchBar
                placeholder="Search by settlement ID or status..."
                value={searchPayoutId}
                onChange={setSearchPayoutId}
              />
              <DataTable
                columns={payoutHistoryColumns}
                data={filteredPayoutHistory}
                isLoading={isLoadingPayoutHistory}
                loadingText="Loading payout history..."
                totalCount={payoutPagination?.total_count}
                pagination={{
                  payoutRowsPerPage,
                  totalRows: payoutPagination?.total_count,
                  payoutCurrentPage,
                  onPageChange: setPayoutCurrentPage,
                  onRowsPerPageChange: (val) => {
                    setPayoutRowsPerPage(Number(val));
                    setPayoutCurrentPage(1);
                  },
                  rowsPerPageOptions: [10, 20, 50, 100, 125],
                }}
              />
              {!isLoadingPayoutHistory &&
                filteredPayoutHistory.length === 0 && (
                  <h6 className="no_data_found">No payout history found.</h6>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Payout Details Modal */}
      <CustomModal
        isOpen={showPayoutModal}
        onClose={() => setShowPayoutModal(false)}
        title="Payment Verification"
        size="medium"
        showFooter={true}
      >
        {selectedPayout && (
          <div className="payment-verification-modal-content">
            <div className="form-group mb-2">
              <div className="image_conatiner">
                <div className="input-label">Proof</div>
                {selectedPayout.receiptFileUrl ? (
                  <img
                    src={`${selectedPayout.receiptFileUrl}`}
                    alt="Proof"
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                      border: "1px solid #e0e0e0",
                      borderRadius: "10px",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100px",
                      height: "100px",
                      border: "1px solid #e0e0e0",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#999",
                    }}
                  >
                    No Image
                  </div>
                )}
              </div>
            </div>
            <div className="form-group mb-2">
              <Input
                label="Transaction Reference"
                type="text"
                value={selectedPayout.transactionId || ""}
                placeholder="Enter transaction reference"
                className="form-input"
                size="large"
                disabled
              />
            </div>
            <div className="form-group">
              <Input
                label="Transfer Date"
                type="date"
                value={
                  selectedPayout.transactionDate
                    ? new Date(selectedPayout.transactionDate)
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
                className="form-input"
                size="large"
                disabled
              />
            </div>
          </div>
        )}
      </CustomModal>
    </>
  );
};

export default VendorPaymentsCommission;
