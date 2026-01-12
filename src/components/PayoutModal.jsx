import React, { useState } from "react";
import {
  X,
  Eye,
  ArrowRight,
  Info,
  Download,
  FileText,
  Calendar,
  Building2,
  MapPin,
  IndianRupee,
  Percent,
  Minus,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import DataTable from "./DataTable";

const PayoutModal = ({ isOpen, onClose, payoutData }) => {
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [isAllSelected, setIsAllSelected] = useState(false);

  if (!isOpen) return null;

  // Sample order breakdown data for the modal
  const orderBreakdownData = [
    {
      id: "ORD-12345",
      buyer: "ABC Construction Ltd.",
      orderValue: "₹10,10,000",
      gst: "₹1,81,800",
      tcs: "-₹5,000",
      tds: "-₹10,000",
      commission: "-₹23,600",
      netEarning: "₹9,71,400",
      status: "Settled",
      nextSettlement: "2024-09-22",
      orderDate: "2024-09-15",
      productCount: 5,
      paymentMode: "Bank Transfer",
    },
    {
      id: "ORD-12346",
      buyer: "XYZ Builders Pvt Ltd.",
      orderValue: "₹7,58,000",
      gst: "₹1,36,440",
      tcs: "-₹3,750",
      tds: "-₹7,500",
      commission: "-₹17,700",
      netEarning: "₹7,29,050",
      status: "Processing",
      nextSettlement: "2024-09-25",
      orderDate: "2024-09-18",
      productCount: 3,
      paymentMode: "Bank Transfer",
    },
    {
      id: "ORD-12347",
      buyer: "PQR Infrastructure",
      orderValue: "₹5,05,000",
      gst: "₹90,900",
      tcs: "-₹2,500",
      tds: "-₹5,000",
      commission: "-₹11,800",
      netEarning: "₹4,85,700",
      status: "Pending",
      nextSettlement: "2024-09-27",
      orderDate: "2024-09-20",
      productCount: 2,
      paymentMode: "Bank Transfer",
    },
  ];

  // Define columns for the DataTable
  const columns = [
    {
      accessor: "id",
      label: "Order ID",
      render: (value, row) => (
        <div className="order-id">
          {value}
          <ArrowRight size={16} className="arrow" />
        </div>
      ),
    },
    {
      accessor: "buyer",
      label: "Buyer",
    },
    {
      accessor: "orderValue",
      label: "Order Value",
      render: (value) => <span className="amount order-value">{value}</span>,
    },
    {
      accessor: "gst",
      label: (
        <span>
          GST <Info size={14} className="info-icon" />
        </span>
      ),
      render: (value) => <span className="amount gst">{value}</span>,
    },
    {
      accessor: "tcs",
      label: (
        <span>
          TCS <Info size={14} className="info-icon" />
        </span>
      ),
      render: (value) => <span className="amount tcs">{value}</span>,
    },
    {
      accessor: "tds",
      label: (
        <span>
          TDS <Info size={14} className="info-icon" />
        </span>
      ),
      render: (value) => <span className="amount tds">{value}</span>,
    },
    {
      accessor: "commission",
      label: (
        <span>
          Commission <Info size={14} className="info-icon" />
        </span>
      ),
      render: (value) => <span className="amount commission">{value}</span>,
    },
    {
      accessor: "netEarning",
      label: "Net Earning",
      render: (value) => <span className="amount net-earning">{value}</span>,
    },
    {
      accessor: "status",
      label: "Status",
      render: (value) => (
        <span className={`status-badge ${getStatusClass(value)}`}>{value}</span>
      ),
    },
    {
      accessor: "nextSettlement",
      label: "Next Settlement",
    },
    {
      accessor: "actions",
      label: "Actions",
      render: (value, row) => (
        <button className="view-details-btn">
          <Eye size={16} />
          View Details
        </button>
      ),
    },
  ];

  const getStatusClass = (status) => {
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

  const handleSelectRow = (orderId) => {
    setSelectedOrders((prev) => {
      if (prev.includes(orderId)) {
        return prev.filter((id) => id !== orderId);
      } else {
        return [...prev, orderId];
      }
    });
  };

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedOrders([]);
      setIsAllSelected(false);
    } else {
      setSelectedOrders(orderBreakdownData.map((order) => order.id));
      setIsAllSelected(true);
    }
  };

  // Calculate totals
  const totalOrderValue = orderBreakdownData.reduce(
    (sum, order) => sum + parseFloat(order.orderValue.replace(/[₹,]/g, "")),
    0
  );
  const totalNetEarning = orderBreakdownData.reduce(
    (sum, order) => sum + parseFloat(order.netEarning.replace(/[₹,]/g, "")),
    0
  );
  const totalCommission = orderBreakdownData.reduce(
    (sum, order) => sum + parseFloat(order.commission.replace(/[₹,-]/g, "")),
    0
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content payout-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <IndianRupee size={24} />
            <h3>Payout Details</h3>
            <span className="payout-subtitle">Order-Level Breakdown</span>
          </div>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          {/* Payout Summary */}
          <div className="payout-summary">
            <div className="summary-cards">
              <div className="summary-card">
                <div className="card-icon">
                  <IndianRupee size={24} />
                </div>
                <div className="card-content">
                  <h4>Total Order Value</h4>
                  <div className="card-value">
                    ₹{totalOrderValue.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="summary-card">
                <div className="card-icon">
                  <Percent size={24} />
                </div>
                <div className="card-content">
                  <h4>Total Commission</h4>
                  <div className="card-value">
                    ₹{totalCommission.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="summary-card">
                <div className="card-icon">
                  <CheckCircle size={24} />
                </div>
                <div className="card-content">
                  <h4>Net Payout</h4>
                  <div className="card-value positive">
                    ₹{totalNetEarning.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Breakdown Table */}
          <div className="order-breakdown-section">
            <div className="section-header">
              <h3>Order-Level Breakdown</h3>
              <p>
                Detailed view of all orders with commission and tax calculations
              </p>
            </div>

            <div className="table-container">
              <DataTable
                columns={columns}
                data={orderBreakdownData}
                selectedRows={selectedOrders}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                isAllSelected={isAllSelected}
              />
            </div>
          </div>

          {/* Payout Actions */}
          <div className="payout-actions">
            <div className="action-buttons">
              <button className="export-btn csv">
                <FileText size={18} />
                Export CSV
              </button>
              <button className="export-btn pdf">
                <Download size={18} />
                Export PDF
              </button>
              <button className="payout-btn primary">
                <IndianRupee size={18} />
                Process Payout
              </button>
            </div>
            <div className="selected-info">
              {selectedOrders.length > 0 && (
                <span className="selected-count">
                  {selectedOrders.length} orders selected
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayoutModal;
