import React, { useState, useEffect, useRef } from "react";
import {
  IndianRupee,
  ShoppingCart,
  UserPlus,
  Download,
  UserX,
  X,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Clock,
  TrendingUp,
  FileText,
  Check,
  AlertCircle,
  Trash2,
  Percent,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";
import Select from "react-select";
import { toast } from "react-toastify";
import { Helmet } from "react-helmet-async";
import { api } from "../../utils/axiosUtils";
import SearchBar from "../../components/SearchBar";
import { formatIndianCurrency, isValidSearchTerm } from "../../common/common-functions";
import DataTable from "../../components/DataTable";
import { useDebounce } from "../../utils/hooks/useDebounce";

const RatePaymentModal = ({ isOpen, onClose, buyer, onRateSubmit }) => {
  const [selectedRating, setSelectedRating] = useState(null);

  const paymentRatingOptions = [
    {
      value: "on-time",
      label: "On-time (+0.1)",
      score: 0.1,
      icon: <Check size={16} color="#22c55e" />,
      color: "#22c55e",
    },
    {
      value: "delayed",
      label: "Delayed (-0.1)",
      score: -0.1,
      icon: <Clock size={16} color="#f59e0b" />,
      color: "#f59e0b",
    },
    {
      value: "risky",
      label: "Risky (-0.2)",
      score: -0.2,
      icon: <AlertCircle size={16} color="#ef4444" />,
      color: "#ef4444",
    },
  ];

  const formatOptionLabel = (option) => (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      {option.icon}
      <span>{option.label}</span>
    </div>
  );

  const handleSubmit = () => {
    if (selectedRating) {
      onRateSubmit(buyer, selectedRating);
      setSelectedRating(null);
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedRating(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="rate-payment-modal-overlay" onClick={handleClose}>
      <div className="rate-payment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Rate Payment Behavior</h3>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Payment Rating</label>
            <Select
              options={paymentRatingOptions}
              value={selectedRating}
              onChange={setSelectedRating}
              placeholder="Select payment rating..."
              formatOptionLabel={formatOptionLabel}
              isSearchable={false}
              className="payment-rating-select"
              classNamePrefix="react-select"
            />
          </div>
        </div>

        <div className="modal-footer">
          <RippleButton
            variant="outline"
            size="medium"
            onClick={handleClose}
            className="cancel-btn"
          >
            Cancel
          </RippleButton>
          <RippleButton
            variant="primary"
            size="medium"
            onClick={handleSubmit}
            disabled={!selectedRating}
            className="submit-btn"
          >
            Update Rating
          </RippleButton>
        </div>
      </div>
    </div>
  );
};

const AddSpecialPricingModal = ({
  isOpen,
  onClose,
  onAddPricing,
  editingRule,
  onUpdatePricing,
}) => {
  const [formData, setFormData] = useState({
    productCategory: "",
    discountPercentage: "",
    minimumQuantity: "",
  });
  const [errors, setErrors] = useState({});

  const productCategories = [
    { value: "electronics", label: "Electronics" },
    { value: "industrial", label: "Industrial" },
    { value: "steel", label: "Steel" },
    { value: "construction", label: "Construction" },
    { value: "automotive", label: "Automotive" },
    { value: "textiles", label: "Textiles" },
    { value: "machinery", label: "Machinery" },
    { value: "tools", label: "Tools" },
    { value: "other", label: "Other" },
  ];

  useEffect(() => {
    if (editingRule) {
      setFormData({
        productCategory: editingRule.productCategory || "",
        discountPercentage:
          editingRule.discountPercentage > 0
            ? editingRule.discountPercentage
            : "",
        minimumQuantity:
          editingRule.minimumQuantity > 0 ? editingRule.minimumQuantity : "",
      });
    } else {
      setFormData({
        productCategory: "",
        discountPercentage: "",
        minimumQuantity: "",
      });
    }
    setErrors({});
  }, [isOpen, editingRule]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.productCategory) {
      newErrors.productCategory = "Product category is required";
    }

    if (formData.discountPercentage && formData.discountPercentage > 100) {
      newErrors.discountPercentage =
        "Discount percentage must be between 1 and 100";
    }

    if (formData.minimumQuantity && formData.minimumQuantity < 0) {
      newErrors.minimumQuantity = "Minimum quantity cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const pricingRule = {
      id: editingRule?.id || Date.now(),
      productCategory: formData.productCategory,
      discountPercentage: formData.discountPercentage
        ? parseInt(formData.discountPercentage)
        : 0,
      minimumQuantity: formData.minimumQuantity
        ? parseInt(formData.minimumQuantity)
        : 0,
      createdAt: editingRule?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingRule) {
      onUpdatePricing(pricingRule);
    } else {
      onAddPricing(pricingRule);
    }

    handleClose();
  };

  const handleClose = () => {
    setFormData({
      productCategory: "",
      discountPercentage: "",
      minimumQuantity: "",
    });
    setErrors({});
    onClose();
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="add-pricing-modal-overlay" onClick={handleClose}>
      <div className="add-pricing-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Special Pricing</h3>
          <button className="close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label className="form-label">Product Category</label>
            <Select
              options={productCategories}
              value={productCategories.find(
                (cat) => cat.value === formData.productCategory
              )}
              onChange={(option) =>
                handleInputChange("productCategory", option?.value || "")
              }
              placeholder="e.g., Electronics, Industrial"
              className="option_select"
              isSearchable
            />
            {errors.productCategory && (
              <span className="input-error-message">
                {errors.productCategory}
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Discount Percentage (Optional)</label>
            <div className="input-with-icon">
              <Percent size={16} className="input-icon" />
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.discountPercentage}
                onChange={(e) =>
                  handleInputChange("discountPercentage", e.target.value)
                }
                placeholder="0"
                className={
                  errors.discountPercentage ? "input-error-message" : ""
                }
              />
            </div>
            {errors.discountPercentage && (
              <span className="input-error-message">
                {errors.discountPercentage}
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Minimum Quantity (Optional)</label>
            <Input
              type="number"
              min="0"
              value={formData.minimumQuantity}
              onChange={(e) =>
                handleInputChange("minimumQuantity", e.target.value)
              }
              placeholder="0"
              className={errors.minimumQuantity ? "input-error-message" : ""}
            />
            {errors.minimumQuantity && (
              <span className="input-error-message">
                {errors.minimumQuantity}
              </span>
            )}
          </div>
        </form>

        <div className="modal-footer">
          <RippleButton
            variant="outline"
            size="medium"
            onClick={handleClose}
            className="cancel-btn"
          >
            Cancel
          </RippleButton>
          <RippleButton
            variant="primary"
            size="medium"
            onClick={handleSubmit}
            className="submit_btn"
          >
            {editingRule ? "Update Discount" : "Add Discount"}
          </RippleButton>
        </div>
      </div>
    </div>
  );
};

const BuyerProfileSidebar = ({
  buyer,
  isOpen,
  onClose,
  onRatePayment,
  pricingRules,
  onAddPricing,
  onUpdatePricing,
  onDeletePricing,
  onBlockUser,
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [documents, setDocuments] = useState([
    {
      id: 1,
      name: "GST Certificate",
      type: "GST",
      uploadedDate: "1 Jan 2024",
      fileUrl: "#",
    },
    {
      id: 2,
      name: "Trade Agreement",
      type: "Agreement",
      uploadedDate: "1 Jan 2024",
      fileUrl: "#",
    },
  ]);

  // Initialize notes and messages for the buyer when sidebar opens
  useEffect(() => {
    if (buyer && isOpen) {
      const existingNotes = [
        {
          id: 1,
          text: "Largest client",
          createdAt: "2024-01-15T10:00:00Z",
          updatedAt: "2024-01-15T10:00:00Z",
        },
        {
          id: 2,
          text: "Industrial equipment specialist",
          createdAt: "2024-01-10T14:30:00Z",
          updatedAt: "2024-01-10T14:30:00Z",
        },
        {
          id: 3,
          text: "Excellent payment record",
          createdAt: "2024-01-05T09:15:00Z",
          updatedAt: "2024-01-05T09:15:00Z",
        },
        {
          id: 4,
          text: "Hello",
          createdAt: "2024-01-01T12:00:00Z",
          updatedAt: "2024-01-01T12:00:00Z",
        },
      ];
      setNotes(existingNotes);

      const existingMessages = [
        {
          id: 1,
          type: "announcement",
          text: "Special VIP pricing activated",
          createdAt: "2024-01-01T10:00:00Z",
        },
        {
          id: 2,
          type: "chat",
          text: "sdfg",
          createdAt: "2025-09-24T14:30:00Z",
        },
        {
          id: 3,
          type: "chat",
          text: "sdf",
          createdAt: "2025-09-24T15:00:00Z",
        },
        {
          id: 4,
          type: "chat",
          text: "sdfg",
          createdAt: "2025-09-24T15:30:00Z",
        },
      ];
      setMessages(existingMessages);

      // Initialize documents from selected buyer (from API) if available
      if (Array.isArray(buyer.documents) && buyer.documents.length > 0) {
        setDocuments(buyer.documents);
      } else {
        setDocuments([]);
      }
    }
  }, [buyer, isOpen]);

  if (!isOpen || !buyer) {
    return null;
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: <TrendingUp size={16} /> },
    { id: "orders", label: "Orders", icon: <ShoppingCart size={16} /> },
    // { id: "pricing", label: "Pricing", icon: <IndianRupee size={16} /> },
    // { id: "notes", label: "Notes", icon: <FileText size={16} /> },
    // { id: "messages", label: "Messages", icon: <MessageCircle size={16} /> },
    { id: "documents", label: "Documents", icon: <FileText size={16} /> },
  ];

  const renderOverviewContent = () => (
    <div className="overview-content">
      {/* Contact Information */}
      <div className="info-section">
        <h4>Contact Information</h4>
        <div className="info-grid">
          <div className="info-item">
            <Mail size={16} />
            <span>
              {buyer.email ||
                `${(buyer.name || "user").toLowerCase().replace(" ", ".")}@${(
                  buyer.company || "company"
                )
                  .toLowerCase()
                  .replace(/\s+/g, "")}.com`}
            </span>
          </div>
          <div className="info-item">
            <Phone size={16} />
            <span>{buyer.phone || "—"}</span>
          </div>
          <div className="info-item">
            <MapPin size={16} />
            <span>{buyer.store_name}</span>
          </div>
          <div className="info-item">
            <Calendar size={16} />
            <span>
              Member since:{" "}
              {buyer.createdAt
                ? new Date(buyer.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Business Statistics */}
      <div className="info-section">
        <h4>Business Statistics</h4>
        <div className="stats-grid">
          <div className="stat-item">
            <IndianRupee size={16} />
            <div>
              <span className="stat-value">
                ₹{buyer.totalSpend.toLocaleString("en-IN")}
              </span>
              <span className="stat-label">Total Spend</span>
            </div>
          </div>
          <div className="stat-item">
            <ShoppingCart size={16} />
            <div>
              <span className="stat-value">{buyer.totalOrders}</span>
              <span className="stat-label">Total Orders</span>
            </div>
          </div>
          <div className="stat-item">
            <Clock size={16} />
            <div>
              <span className="stat-value">{buyer.lastOrder}</span>
              <span className="stat-label">Last Order</span>
            </div>
          </div>
          <div className="stat-item">
            <TrendingUp size={16} />
            <div>
              <span className="stat-value">
                ₹
                {buyer.totalOrders > 0
                  ? (buyer.totalSpend / buyer.totalOrders).toLocaleString(
                      "en-IN"
                    )
                  : 0}
              </span>
              <span className="stat-label">Avg. Order Value</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tags & Categories */}
      {/* <div className="info-section">
        <h4>Tags & Categories</h4>
        <div className="tags-container">
          {buyer.tags.map((tag, index) => (
            <span
              key={index}
              className={`status_badge status_badge--${getTagClass(tag)}`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div> */}

      {/* Payment Behavior */}
      {/* <div className="info-section">
        <h4>Payment Behavior</h4>
        <div className="payment-score">
          <div className="score-display">
            <Shield size={16} />
            <span className="score-value">{buyer.paymentScore}/5.0</span>
            <RippleButton
              variant="outline"
              size="small"
              className="rate-btn"
              onClick={() => onRatePayment(buyer)}
            >
              Rate Payment
            </RippleButton>
          </div>
          <p className="score-description">
            Based on {buyer.totalOrders} orders
          </p>
        </div>
      </div> */}
    </div>
  );

  const getTagClass = (tag) => {
    switch (tag) {
      case "VIP":
        return "tag-vip";
      case "Large Orders":
        return "tag-large-orders";
      case "Premium":
        return "tag-premium";
      case "High Volume":
        return "tag-high-volume";
      case "Regular":
        return "tag-regular";
      case "Fast Payment":
        return "tag-fast-payment";
      case "Risky":
        return "tag-risky";
      case "Payment Issues":
        return "tag-payment-issues";
      case "New":
        return "tag-new";
      case "Potential":
        return "tag-potential";
      default:
        return "tag-default";
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "paid":
        return "status-paid";
      case "awaiting_payment":
        return "status_awaiting-payment";
      case "Blocked":
        return "status-blocked";
      default:
        return "status-default";
    }
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      const note = {
        id: Date.now(),
        text: newNote.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setNotes([note, ...notes]);
      setNewNote("");
      toast.success("Note added successfully");
    }
  };

  const handleEditNote = (noteId) => {
    const note = notes.find((n) => n.id === noteId);
    if (note) {
      setEditingNoteId(noteId);
      setEditingNoteText(note.text);
    }
  };

  const handleUpdateNote = () => {
    if (editingNoteText.trim()) {
      setNotes(
        notes.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                text: editingNoteText.trim(),
                updatedAt: new Date().toISOString(),
              }
            : note
        )
      );
      setEditingNoteId(null);
      setEditingNoteText("");
      toast.success("Note updated successfully");
    }
  };

  const handleDeleteNote = (noteId) => {
    setNotes(notes.filter((note) => note.id !== noteId));
    toast.success("Note deleted successfully");
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditingNoteText("");
  };

  const formatNoteDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatMessageDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: Date.now(),
        type: "chat",
        text: newMessage.trim(),
        createdAt: new Date().toISOString(),
      };
      setMessages([message, ...messages]);
      setNewMessage("");
      toast.success("Message sent successfully");
    }
  };

  const handleUploadDocument = () => {
    // Create a file input element
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif";
    fileInput.multiple = true;
    fileInput.style.display = "none";

    fileInput.onchange = (event) => {
      const files = Array.from(event.target.files);
      if (files.length > 0) {
        handleFileUpload(files);
      }
      // Clean up the input element
      document.body.removeChild(fileInput);
    };

    // Append to body and trigger the file input
    document.body.appendChild(fileInput);
    fileInput.click();
  };

  const handleFileUpload = (files) => {
    files.forEach((file) => {
      const newDocument = {
        id: Date.now() + Math.random(),
        name: file.name,
        type: getFileType(file.name),
        uploadedDate: new Date().toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        fileUrl: URL.createObjectURL(file),
        file: file,
      };

      setDocuments((prev) => [...prev, newDocument]);
    });

    toast.success(`${files.length} document(s) uploaded successfully`);
  };

  const getFileType = (fileName) => {
    const extension = fileName.split(".").pop().toLowerCase();
    const typeMap = {
      pdf: "PDF",
      doc: "Document",
      docx: "Document",
      jpg: "Image",
      jpeg: "Image",
      png: "Image",
      gif: "Image",
    };
    return typeMap[extension] || "File";
  };

  const handleDownloadDocument = (documentId) => {
    const doc = documents.find((doc) => doc.id === documentId);
    if (doc) {
      if (doc.file) {
        // Download the actual file
        const link = document.createElement("a");
        link.href = doc.fileUrl;
        link.download = doc.name;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // For sample documents, just show a message
        toast.info(`Downloading ${doc.name}`);
      }
    }
  };

  const handleDeleteDocument = (documentId) => {
    setDocuments(documents.filter((doc) => doc.id !== documentId));
    toast.success("Document deleted successfully");
  };

  return (
    <>
      <Helmet>
        <title>Buyer Management | BuildMart</title>
      </Helmet>
      <div className="buyer-profile-sidebar-overlay" onClick={onClose}>
        <div
          className="buyer-profile-sidebar"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sidebar-header">
            <div className="buyer-info">
              <div className="buyer-avatar">
                <div className="avatar-placeholder">👤</div>
              </div>
              <div className="buyer-details">
                <h3>#{buyer.name}</h3>
                <p className="company-location">• {buyer.store_name}</p>
                <div className="badges">
                  <span
                    className={`status_badge status_badge--${getStatusBadgeClass(
                      buyer.status
                    )}`}
                  >
                    {buyer.status}
                  </span>
                  {/* <div className="rating">
                    <Star size={14} fill="currentColor" />
                    <span>4.9/5.0</span>
                  </div> */}
                </div>
              </div>
            </div>
            <div className="header-actions">
              <RippleButton
                variant="danger"
                size="small"
                className="block-btn"
                onClick={() => onBlockUser && onBlockUser(buyer)}
              >
                <UserX size={14} />
                Block
              </RippleButton>
              <button className="close-btn" onClick={onClose}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="sidebar-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="tab-icon">{tab.icon}</span>
                <span className="tab-label">{tab.label}</span>
                {tab.id === "orders" && (
                  <span className="tab-badge">{buyer?.totalOrders || 0}</span>
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="sidebar-content">
            {activeTab === "overview" && renderOverviewContent()}
            {activeTab === "orders" && (
              <div className="orders-content">
                <div className="orders-header">
                  <h4>Order History</h4>
                  <p className="orders-subtitle">
                    Complete order history for this buyer
                  </p>
                </div>

                <div className="orders-stats">
                  <div className="stat-card">
                    <div className="stat-icon">
                      <ShoppingCart size={20} />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">
                        {buyer?.totalOrders || 0}
                      </span>
                      <span className="stat-label">Total Orders</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">
                      <IndianRupee size={20} />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">
                        ₹{buyer?.totalSpend?.toLocaleString("en-IN") || 0}
                      </span>
                      <span className="stat-label">Total Spent</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">
                      <Clock size={20} />
                    </div>
                    <div className="stat-content">
                      <span className="stat-value">
                        {buyer?.lastOrder || "N/A"}
                      </span>
                      <span className="stat-label">Last Order</span>
                    </div>
                  </div>
                </div>

                <div className="orders-table-container">
                  <div className="orders-table">
                    <div className="table-header">
                      <div className="header-cell">Order ID</div>
                      <div className="header-cell">Date</div>
                      <div className="header-cell">Amount</div>
                      <div className="header-cell">Items</div>
                      {/* <div className="header-cell">Status</div> */}
                      <div className="header-cell">Payment Status</div>
                    </div>

                    <div className="table-body">
                      {Array.isArray(buyer.orders) &&
                      buyer.orders.length > 0 ? (
                        buyer.orders.map((o) => (
                          <div key={o.orderNumber} className="table-row">
                            <div className="table-cell order-id">
                              #{o.orderNumber}
                            </div>
                            <div className="table-cell order-date">
                              {o.createdAt
                                ? new Date(o.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    }
                                  )
                                : "—"}
                            </div>
                            <div className="table-cell order-amount">
                              ₹{(o.totalAmount || 0).toLocaleString("en-IN")}
                            </div>
                            <div className="table-cell order-items">
                              {o.totalItems || 0}
                            </div>
                            {/* <div className="table-cell order-status">
                              <span className="status_badge status_badge--completed">Completed</span>
                            </div> */}
                            <div className="table-cell order-payment">
                              <span
                                className={`status_badge status_badge--${getStatusBadgeClass(
                                  o.paymentStatus
                                )}`}
                              >
                                {o.paymentStatus || "—"}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="table-row">
                          <div
                            className="table-cell"
                            style={{
                              gridColumn: "1 / -1",
                              textAlign: "center",
                            }}
                          >
                            No orders found
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* {activeTab === "pricing" && (
              <div className="pricing-content">
                <div className="pricing-header">
                  <h4>Special Pricing Rules</h4>
                  <RippleButton
                    variant="primary"
                    size="medium"
                    onClick={() => {
                      setEditingRule(null);
                      setIsPricingModalOpen(true);
                    }}
                    className="add-discount-btn"
                  >
                    <Plus size={16} />
                    Add Discount
                  </RippleButton>
                </div>

                <div className="pricing-rules-container">
                  {pricingRules && pricingRules.length > 0 ? (
                    pricingRules.map((rule) => (
                      <div key={rule.id} className="pricing-rule-card">
                        <div className="rule-content">
                          <div className="rule-category">
                            {rule.productCategory.charAt(0).toUpperCase() +
                              rule.productCategory.slice(1)}
                          </div>
                          <div className="rule-description">
                            {rule.discountPercentage > 0 && (
                              <span>{rule.discountPercentage}% discount</span>
                            )}
                            {rule.minimumQuantity > 0 && (
                              <span>
                                {rule.discountPercentage > 0 ? " (min. " : ""}
                                {rule.discountPercentage > 0
                                  ? rule.minimumQuantity
                                  : `Min. ${rule.minimumQuantity} items`}
                                {rule.discountPercentage > 0 ? " items)" : ""}
                              </span>
                            )}
                            {rule.discountPercentage === 0 &&
                              rule.minimumQuantity === 0 && (
                                <span>No special pricing</span>
                              )}
                          </div>
                        </div>
                        <div className="rule-actions">
                          {rule.discountPercentage > 0 && (
                            <span className="status_badge status_badge--discount">
                              % {rule.discountPercentage}%
                            </span>
                          )}
                          <div className="rule-buttons">
                            <button
                              className="edit-btn"
                              onClick={() => {
                                setEditingRule(rule);
                                setIsPricingModalOpen(true);
                              }}
                              title="Edit rule"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => onDeletePricing(rule.id)}
                              title="Delete rule"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-pricing-rules">
                      <div className="no-rules-icon">
                        <Tag size={48} />
                      </div>
                      <h5>No Special Pricing Rules</h5>
                      <p>
                        Create custom pricing rules for this buyer to offer
                        special discounts.
                      </p>
                      <RippleButton
                        variant="outline"
                        size="medium"
                        onClick={() => {
                          setEditingRule(null);
                          setIsPricingModalOpen(true);
                        }}
                        className="create-first-rule-btn"
                      >
                        <Plus size={16} />
                        Create First Rule
                      </RippleButton>
                    </div>
                  )}
                </div>
              </div>
            )} */}
            {/* {activeTab === "notes" && (
              <div className="notes-content">
                <div className="notes-header">
                  <h4>Internal Notes</h4>
                </div>

                <div className="add-note-section">
                  <div className="note-input-container">
                    <textarea
                      className="note-textarea"
                      placeholder="Add a note about this buyer..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      rows={3}
                    />
                    <RippleButton
                      variant="primary"
                      size="small"
                      onClick={handleAddNote}
                      disabled={!newNote.trim()}
                      className="add-note-btn"
                    >
                      <Plus size={16} />
                      Add
                    </RippleButton>
                  </div>
                </div>

                <div className="notes-list">
                  {notes.length > 0 ? (
                    notes.map((note) => (
                      <div key={note.id} className="note-item">
                        {editingNoteId === note.id ? (
                          <div className="note-edit-mode">
                            <textarea
                              className="note-edit-textarea"
                              value={editingNoteText}
                              onChange={(e) =>
                                setEditingNoteText(e.target.value)
                              }
                              rows={2}
                            />
                            <div className="note-edit-actions">
                              <RippleButton
                                variant="primary"
                                size="small"
                                onClick={handleUpdateNote}
                                disabled={!editingNoteText.trim()}
                                className="save-note-btn"
                              >
                                <Check size={14} />
                                Save
                              </RippleButton>
                              <RippleButton
                                variant="outline"
                                size="small"
                                onClick={handleCancelEdit}
                                className="cancel-note-btn"
                              >
                                <X size={14} />
                                Cancel
                              </RippleButton>
                            </div>
                          </div>
                        ) : (
                          <div className="note-display-mode">
                            <div className="note-text">{note.text}</div>
                            <div className="note-meta">
                              <span className="note-date">
                                {formatNoteDate(note.updatedAt)}
                              </span>
                              <div className="note-actions">
                                <button
                                  className="note-action-btn edit-btn"
                                  onClick={() => handleEditNote(note.id)}
                                  title="Edit note"
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  className="note-action-btn delete-btn"
                                  onClick={() => handleDeleteNote(note.id)}
                                  title="Delete note"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="no-notes">
                      <div className="no-notes-icon">
                        <FileText size={48} />
                      </div>
                      <h5>No Notes Yet</h5>
                      <p>
                        Add your first note about this buyer to get started.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )} */}
            {/* {activeTab === "messages" && (
              <div className="messages-content">
                <div className="messages-header">
                  <h4>Communication History</h4>
                </div>

                <div className="message-input-section">
                  <div className="message-input-container">
                    <textarea
                      className="message-textarea"
                      placeholder="Send a message to this buyer..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      rows={3}
                    />
                    <div className="message-actions">
                      <RippleButton
                        variant="primary"
                        size="medium"
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="send-message-btn"
                      >
                        <MessageCircle size={16} />
                        Send
                      </RippleButton>
                    </div>
                  </div>
                </div>

                <div className="messages-history">
                  {messages.length > 0 ? (
                    messages.map((message) => (
                      <div key={message.id} className="message-item">
                        <div className="message-header">
                          <span
                            className={`status_badge status_badge--${message.type}`}
                          >
                            {message.type}
                          </span>
                          <span className="message-date">
                            {formatMessageDate(message.createdAt)}
                          </span>
                        </div>
                        <div className="message-content">{message.text}</div>
                      </div>
                    ))
                  ) : (
                    <div className="no-messages">
                      <div className="no-messages-icon">
                        <MessageCircle size={48} />
                      </div>
                      <h5>No Messages Yet</h5>
                      <p>Start a conversation with this buyer.</p>
                    </div>
                  )}
                </div>
              </div>
            )} */}
            {activeTab === "documents" && (
              <div className="documents-tab">
                <div className="documents-header">
                  <h4>Documents & Compliance</h4>
                  <button
                    className="upload-document-btn"
                    onClick={handleUploadDocument}
                  >
                    <FileText size={16} />
                    Upload Document
                  </button>
                </div>

                <div className="documents-list">
                  {documents.length > 0 ? (
                    documents.map((document) => (
                      <div key={document.id} className="document-card">
                        <div className="document-icon">
                          <FileText size={24} />
                        </div>
                        <div className="document-info">
                          <h5>{document.name}</h5>
                          <p>
                            {document.type} • Uploaded {document.uploadedDate}
                          </p>
                        </div>
                        <div className="document-actions">
                          <button
                            className="download-btn"
                            onClick={() => handleDownloadDocument(document.id)}
                            title="Download"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteDocument(document.id)}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="documents-empty-state">
                      <div className="empty-state-icon">
                        <FileText size={48} />
                      </div>
                      <h5>No Documents Uploaded</h5>
                      <p>Upload your compliance documents to get started.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add Special Pricing Modal */}
        <AddSpecialPricingModal
          isOpen={isPricingModalOpen}
          onClose={() => {
            setIsPricingModalOpen(false);
            setEditingRule(null);
          }}
          onAddPricing={onAddPricing}
          onUpdatePricing={onUpdatePricing}
          editingRule={editingRule}
        />
      </div>
    </>
  );
};

const VendorBuyerManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  const [selectedBuyers, setSelectedBuyers] = useState([]);
  const [showActionsDropdown, setShowActionsDropdown] = useState(null);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [rateModalBuyer, setRateModalBuyer] = useState(null);
  const [pricingRules, setPricingRules] = useState({
    1: [
      // Sample pricing rules for Sneha Reddy (ID: 1)
      {
        id: 1,
        productCategory: "industrial",
        discountPercentage: 20,
        minimumQuantity: 50,
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-01-15T10:00:00Z",
      },
      {
        id: 2,
        productCategory: "steel",
        discountPercentage: 25,
        minimumQuantity: 100,
        createdAt: "2024-01-10T14:30:00Z",
        updatedAt: "2024-01-10T14:30:00Z",
      },
      {
        id: 3,
        productCategory: "construction",
        discountPercentage: 11,
        minimumQuantity: 11111,
        createdAt: "2024-01-05T09:15:00Z",
        updatedAt: "2024-01-05T09:15:00Z",
      },
    ],
  });
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [buyerToBlock, setBuyerToBlock] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [paginationMeta, SetPaginationMeta] = useState({});
  const [buyerDashboard, setBuyerDashboard] = useState({
    totalSales: 0,
    totalOrders: 0,
    newBuyers: 0,
  });
  const actionCellRefs = useRef({});
  const [showFilters, setShowFilters] = useState(false);
  const statusFilterOptions = [
    { value: "all", label: "All" },
    { value: "repeat", label: "Repeat" },
    { value: "new", label: "New" },
  ];
  const [selectedStatusFilter, setSelectedStatusFilter] = useState(
    statusFilterOptions[0]
  );
  const categoryFilterOptions = [
    { value: "all", label: "All Category" },
    { value: "industrial", label: "Industrial" },
    { value: "construction", label: "Construction" },
    { value: "electrical", label: "Electrical" },
    { value: "hardware", label: "Hardware" },
  ];
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState(
    categoryFilterOptions[0]
  );

  const specialFilterOptions = [
    { value: "none", label: "Select special" },
    { value: "vip", label: "VIP" },
    { value: "high_value", label: "High Value" },
    { value: "delayed_payments", label: "Delayed Payments" },
  ];
  const [selectedSpecialFilter, setSelectedSpecialFilter] = useState(
    specialFilterOptions[0]
  );
  const toggleFilters = () => {
    setShowFilters((prev) => !prev);
  };
  // const [buyers, setBuyers] = useState([
  //   {
  //     id: 1,
  //     name: "Sneha Reddy",
  //     company: "Southern Steel Co.",
  //     city: "Chennai",
  //     totalSpend: 4200000,
  //     totalOrders: 67,
  //     lastOrder: "18 Jan 2024",
  //     status: "VIP",
  //     paymentScore: 4.9,
  //     tags: ["VIP", "Large Orders", "Premium"],
  //   },
  //   {
  //     id: 2,
  //     name: "Rajesh Kumar",
  //     company: "TechCorp Solutions",
  //     city: "Mumbai",
  //     totalSpend: 2850000,
  //     totalOrders: 45,
  //     lastOrder: "15 Jan 2024",
  //     status: "VIP",
  //     paymentScore: 4.8,
  //     tags: ["VIP", "High Volume"],
  //   },
  //   {
  //     id: 3,
  //     name: "Priya Sharma",
  //     company: "Digital Marketing Co",
  //     city: "Delhi",
  //     totalSpend: 1200000,
  //     totalOrders: 32,
  //     lastOrder: "12 Jan 2024",
  //     status: "Active",
  //     paymentScore: 4.5,
  //     tags: ["Regular", "Fast Payment"],
  //   },
  //   {
  //     id: 4,
  //     name: "Amit Patel",
  //     company: "Manufacturing Inc",
  //     city: "Ahmedabad",
  //     totalSpend: 850000,
  //     totalOrders: 28,
  //     lastOrder: "10 Jan 2024",
  //     status: "Blocked",
  //     paymentScore: 2.1,
  //     tags: ["Risky", "Payment Issues"],
  //   },
  //   {
  //     id: 5,
  //     name: "Vikash Singh",
  //     company: "Logistics Pro",
  //     city: "Pune",
  //     totalSpend: 650000,
  //     totalOrders: 15,
  //     lastOrder: "08 Jan 2024",
  //     status: "Active",
  //     paymentScore: 4.0,
  //     tags: ["New", "Potential"],
  //   },
  // ]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const isClickInsideActionCell = Object.values(
        actionCellRefs.current
      ).some((ref) => ref && ref.contains(event.target));

      if (!isClickInsideActionCell) {
        setShowActionsDropdown(null);
      }
    };

    if (showActionsDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showActionsDropdown]);
  // Debug state changes
  useEffect(() => {}, [
    isSidebarOpen,
    selectedBuyer,
    isBlockModalOpen,
    buyerToBlock,
  ]);

  // Removed demo mapping and loader; buyers will now be populated only from API

  // Fetch buyers from API and populate live data
  // const fetchBuyers = async (page = 1, perPage = 10) => {
  //   const cleanedSearch = debouncedSearch?.trim();

  // // 🚫 FE GUARD — no API call
  // if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
  //   setBuyers([]);
  //   SetPaginationMeta({
  //     current_page: 1,
  //     per_page: perPage,
  //     total_count: 0,
  //     last_page: 1,
  //   });
  //   setBuyerDashboard({
  //     totalSales: 0,
  //     totalOrders: 0,
  //     newBuyers: 0,
  //   });
  //   setIsLoading(false);
  //   return;
  // }
  //   try {
  //     setIsLoading(true);

  //     const params = new URLSearchParams();
  //     params.append("page", page);
  //     params.append("per_page", perPage);

  //     if (debouncedSearch) {
  //       params.append("search", debouncedSearch);
  //     }

  //     const response = await api.get(`/vendor/buyers?${params.toString()}`);

  //     const items = Array.isArray(response?.data)
  //       ? response.data
  //       : Array.isArray(response?.data?.data)
  //       ? response.data.data
  //       : response?.data?.buyer_details || [];
  //     const meta = response?.data?.pagination|| null;
  //     if (Array.isArray(items)) {
  //       const mapped = items.map((it) => {
  //         const cleanRevenue =
  //           typeof it.revenue === "string"
  //             ? Number(it.revenue.replace(/[^\d.]/g, "")) || 0
  //             : Number(it.revenue) || 0;

  //         const status =
  //           (it.type || "").charAt(0).toUpperCase() + (it.type || "").slice(1);

  //         return {
  //           id: it.id,
  //           name: it.customer_code,
  //           company: it.store_name || "—",
  //           store_name: it.store_name || "—",
  //           email: "",
  //           phone: "",
  //           totalSpend: cleanRevenue,
  //           totalOrders: it.orders || 0,
  //           lastOrder: it.last_order || "N/A",
  //           status,
  //         };
  //       });

  //       setBuyers(mapped);
  //       SetPaginationMeta(meta);
  //       // Dashboard stats (fallback)
  //       const dash = response?.data?.buyer_dashboard || {};
  //       setBuyerDashboard({
  //         totalSales:
  //           Number(dash?.total_sales) ||
  //           mapped.reduce((s, b) => s + b.totalSpend, 0),
  //         totalOrders:
  //           Number(dash?.total_orders) ||
  //           mapped.reduce((s, b) => s + b.totalOrders, 0),
  //         newBuyers:
  //           Number(dash?.new_buyers_last_month) ||
  //           mapped.filter((b) => (b.status || "").toLowerCase() === "new")
  //             .length,
  //       });
  //     } else {
  //       setBuyers([]);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching buyers:", error);
  //     toast.error("Failed to load buyers. Please try again later.");
  //     setBuyers([]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   // Load live buyers, falling back to provided sample data if empty or error
  //   fetchBuyers(currentPage, rowsPerPage);
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [debouncedSearch, rowsPerPage]);

  // Check if all buyers are selected
  const isAllSelected =
    selectedBuyers.length === buyers.length && buyers.length > 0;

  // Filter buyers by search term across common fields
  const filteredBuyers = React.useMemo(() => {
    const term = (searchTerm || "").trim().toLowerCase();
    const statusVal = (selectedStatusFilter?.value || "all").toLowerCase();
    const categoryVal = (selectedCategoryFilter?.value || "all").toLowerCase();
    const specialVal = (selectedSpecialFilter?.value || "none").toLowerCase();

    // Helper function to format date as DD/MM/YYYY
    const formatDateForSearch = (isoDate) => {
      try {
        const date = new Date(isoDate);
        if (isNaN(date.getTime())) return "";
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      } catch (e) {
        return "";
      }
    };

    const matchesTerm = (b) => {
      if (!term) return true;
      const matches = (val) =>
        (val || "").toString().toLowerCase().includes(term);

      // Format total spend for search (remove currency symbols and commas)

      // Format date for search - handle multiple date formats
      let dateMatches = false;
      if (b.lastOrder && b.lastOrder !== "N/A") {
        const lastOrderStr = b.lastOrder.toString().toLowerCase();
        // Check original format (e.g., "18 Jan 2024")
        if (lastOrderStr.includes(term)) dateMatches = true;

        // Try to parse and format dates in various formats
        try {
          // Check if lastOrder is a valid date string
          const lastOrderDate = new Date(b.lastOrder);
          if (!isNaN(lastOrderDate.getTime())) {
            // Format as DD/MM/YYYY
            const formattedLastOrder = formatDateForSearch(b.lastOrder)
              .toLowerCase()
              .replace(/\//g, "");
            const termNoSlash = term.replace(/\//g, "").replace(/\s/g, "");
            if (formattedLastOrder.includes(termNoSlash)) dateMatches = true;

            // Also check individual date components
            const day = String(lastOrderDate.getDate()).padStart(2, "0");
            const month = String(lastOrderDate.getMonth() + 1).padStart(2, "0");
            const year = lastOrderDate.getFullYear().toString();
            const monthNames = [
              "jan",
              "feb",
              "mar",
              "apr",
              "may",
              "jun",
              "jul",
              "aug",
              "sep",
              "oct",
              "nov",
              "dec",
            ];
            const monthName = monthNames[lastOrderDate.getMonth()];

            if (
              day.includes(term) ||
              month.includes(term) ||
              year.includes(term) ||
              monthName.includes(term)
            ) {
              dateMatches = true;
            }
          }
        } catch (e) {
          // If date parsing fails, just use string matching
        }
      }

      // Also check createdAt if available
      if (b.createdAt && !dateMatches) {
        try {
          const createdDate = new Date(b.createdAt);
          if (!isNaN(createdDate.getTime())) {
            const formattedCreated = formatDateForSearch(b.createdAt)
              .toLowerCase()
              .replace(/\//g, "");
            const termNoSlash = term.replace(/\//g, "").replace(/\s/g, "");
            if (formattedCreated.includes(termNoSlash)) dateMatches = true;
          }
        } catch (e) {
          // Ignore parsing errors
        }
      }

      return (
        matches(b.name) ||
        matches(b.company) ||
        matches(b.store_name) ||
        matches(b.email) ||
        matches(b.phone) ||
        matches(b.status) ||
        dateMatches ||
        matches(b.lastOrder) ||
        matches(b.totalOrders)
      );
    };

    const matchesStatus = (b) => {
      if (statusVal === "all") return true;
      const status = (b.status || b.type || "").toLowerCase();
      return status === statusVal;
    };

    const matchesCategory = (b) => {
      if (categoryVal === "all") return true;
      const category = (b.category || "").toLowerCase();
      if (category) return category.includes(categoryVal);
      const company = (b.company || "").toLowerCase();
      return company.includes(categoryVal);
    };

    const matchesSpecial = (b) => {
      if (specialVal === "none") return true;
      const tags = Array.isArray(b.tags)
        ? b.tags.map((t) => String(t).toLowerCase())
        : [];
      if (specialVal === "vip")
        return (b.status || "").toLowerCase() === "vip" || tags.includes("vip");
      if (specialVal === "high_value")
        return tags.includes("high value") || (b.totalSpend || 0) > 1000000;
      if (specialVal === "delayed_payments")
        return tags.includes("delayed payments");
      return true;
    };

    return buyers.filter(
      (b) =>
        matchesTerm(b) &&
        matchesStatus(b) &&
        matchesCategory(b) &&
        matchesSpecial(b)
    );
  }, [
    buyers,
    searchTerm,
    selectedStatusFilter,
    selectedCategoryFilter,
    selectedSpecialFilter,
  ]);

  const handleViewProfile = (buyer) => {
    // Close dropdown first
    setShowActionsDropdown(null);

    // Set buyer first
    setSelectedBuyer(buyer);

    // Then open sidebar
    setIsSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
    setSelectedBuyer(null);
  };

  const handleRatePayment = (buyer) => {
    setRateModalBuyer(buyer);
    setIsRateModalOpen(true);
  };

  const handleCloseRateModal = () => {
    setIsRateModalOpen(false);
    setRateModalBuyer(null);
  };

  const handleRateSubmit = (buyer, rating) => {
    toast.info(`Payment rating updated for ${buyer.name}: ${rating.label}`);
  };

  // Pricing management functions
  const handleAddPricing = (pricingRule) => {
    if (!selectedBuyer) return;

    const buyerId = selectedBuyer.id;
    setPricingRules((prev) => ({
      ...prev,
      [buyerId]: [...(prev[buyerId] || []), pricingRule],
    }));

    toast.info(`Pricing rule added for ${selectedBuyer.name}`, {
      variant: "success",
    });
  };

  const handleUpdatePricing = (updatedRule) => {
    if (!selectedBuyer) return;

    const buyerId = selectedBuyer.id;
    setPricingRules((prev) => ({
      ...prev,
      [buyerId]: (prev[buyerId] || []).map((rule) =>
        rule.id === updatedRule.id ? updatedRule : rule
      ),
    }));

    toast.info(`Pricing rule updated for ${selectedBuyer.name}`, {
      variant: "success",
    });
  };

  const handleDeletePricing = (ruleId) => {
    if (!selectedBuyer) return;

    const buyerId = selectedBuyer.id;
    setPricingRules((prev) => ({
      ...prev,
      [buyerId]: (prev[buyerId] || []).filter((rule) => rule.id !== ruleId),
    }));

    toast.info(`Pricing rule deleted for ${selectedBuyer.name}`, {
      variant: "success",
    });
  };

  // Block user functionality
  const handleBlockUser = (buyer) => {
    setBuyerToBlock(buyer);
    setIsBlockModalOpen(true);
  };

  const handleConfirmBlock = () => {
    if (!buyerToBlock) return;

    setBuyers((prevBuyers) =>
      prevBuyers.map((buyer) =>
        buyer.id === buyerToBlock.id ? { ...buyer, status: "Blocked" } : buyer
      )
    );

    if (selectedBuyer && selectedBuyer.id === buyerToBlock.id) {
      setIsSidebarOpen(false);
      setSelectedBuyer(null);
    }

    toast.error(`${buyerToBlock.name} has been blocked`, {
      variant: "success",
    });

    setIsBlockModalOpen(false);
    setBuyerToBlock(null);
  };

  const handleCancelBlock = () => {
    setIsBlockModalOpen(false);
    setBuyerToBlock(null);
  };

  const handleSelectAll = () => {
    if (selectedBuyers.length === buyers.length) {
      setSelectedBuyers([]);
    } else {
      setSelectedBuyers(buyers.map((buyer) => buyer.id));
    }
  };

  const handleSelectBuyer = (buyerId) => {
    if (selectedBuyers.includes(buyerId)) {
      setSelectedBuyers(selectedBuyers.filter((id) => id !== buyerId));
    } else {
      setSelectedBuyers([...selectedBuyers, buyerId]);
    }
  };

  const toggleActionsDropdown = (buyerId, event) => {
    if (event) {
      event.stopPropagation();
    }
    setShowActionsDropdown(showActionsDropdown === buyerId ? null : buyerId);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "VIP":
        return "status-vip";
      case "Active":
        return "status-active";
      case "Blocked":
        return "status-blocked";
      // Map provided types to existing badge styles
      case "Repeat":
        return "status-active";
      case "New":
        return "status-default";
      default:
        return "status-default";
    }
  };

  // Close dropdown when clicking outside - temporarily disabled for debugging
  // useEffect(() => {
  //   const handleClickOutside = (event) => {
  //     if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
  //       setShowActionsDropdown(null);
  //     }
  //   };

  //   document.addEventListener("click", handleClickOutside);
  //   return () => {
  //     document.removeEventListener("click", handleClickOutside);
  //   };
  // }, []);

  const formatDateForDisplay = (dateValue) => {
    // Handle already formatted strings or "N/A"
    if (!dateValue || dateValue === "N/A" || typeof dateValue !== "string") {
      return dateValue || "N/A";
    }

    // If it's already in a readable format (e.g., "18 Jan 2024"), return as is
    if (
      dateValue.includes("Jan") ||
      dateValue.includes("Feb") ||
      dateValue.includes("Mar") ||
      dateValue.includes("Apr") ||
      dateValue.includes("May") ||
      dateValue.includes("Jun") ||
      dateValue.includes("Jul") ||
      dateValue.includes("Aug") ||
      dateValue.includes("Sep") ||
      dateValue.includes("Oct") ||
      dateValue.includes("Nov") ||
      dateValue.includes("Dec")
    ) {
      return dateValue;
    }

    // Try to parse as ISO date
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) {
        return dateValue; // Return original if invalid date
      }
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (e) {
      return dateValue; // Return original on error
    }
  };
  const buyerDataColumns = [
    {
      key: "name",
      label: "Buyer",
      render: (_, row) => (
        <div className="buyer-info">
          <div className="buyer-content">
            <div className="buyer-avatar">👤</div>
            <div className="buyer-details">
              <div className="buyer-name">{row.name}</div>
              <div className="buyer-location">{row.store_name || "—"}</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "totalSpend",
      label: "Total Spend",
      render: (_, row) => (
        <span className="total-spend">
          ₹{formatIndianCurrency(row.totalSpend || 0)}
        </span>
      ),
    },
    {
      key: "totalOrders",
      label: "Orders",
      render: (_, row) => row.totalOrders || 0,
    },
    {
      key: "lastOrder",
      label: "Last Order",
      render: (_, row) => formatDateForDisplay(row.lastOrder) || "—",
    },
    {
      key: "status",
      label: "Status",
      render: (_, row) => (
        <span
          className={`status_badge status_badge--${getStatusBadgeClass(
            row.status || "Unknown"
          )}`}
        >
          {row.status || "Unknown"}
        </span>
      ),
    },
  ];
  return (
    <>
      <div className="vendor_buyer_management">
        <div className="page_header">
          <h1>Buyer Management</h1>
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
                    <IndianRupee size={20} />
                  </div>
                  <h6>Total Sales</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>₹{formatIndianCurrency(buyerDashboard.totalSales)}</h3>
                    <p>Current Month</p>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(34, 197, 94, 0.1)" }}
                  >
                    <ShoppingCart size={20} />
                  </div>
                  <h6>Total Orders</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>
                      {(buyerDashboard.totalOrders || 0).toLocaleString(
                        "en-IN"
                      )}
                    </h3>
                    <p>Current Month</p>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(245, 158, 11, 0.1)" }}
                  >
                    <UserPlus size={20} />
                  </div>
                  <h6>New Buyers</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>
                      {(buyerDashboard.newBuyers || 0).toLocaleString("en-IN")}
                    </h3>
                    <p>Current Month</p>
                  </div>
                </div>
              </div>

              {/* <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(239, 68, 68, 0.1)" }}
                  >
                    <RotateCcw size={20} />
                  </div>
                  <h6>Refund Rate</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>3.2%</h3>
                    <div className="comparison_badge refund">
                      <span className="trend_down">↘</span>
                      <span className="percentage">2.1%</span>
                      <span className="vs_text">vs last month</span>
                    </div>
                  </div>
                </div>
              </div> */}
            </div>
          </div>
        </div>

        <div className="buyer_database_section">
          <div className="page_content">
            <div className="buyer_database_container">
              <div className="section_header">
                <h3>Buyer Management</h3>
              </div>
              <div className="search_filters">
                <SearchBar
                  placeholder="Search buyers by Buyer code, store name, or status..."
                  value={searchTerm}
                  onChange={setSearchTerm}
                />
                {/* <RippleButton
                  variant="outline"
                  size="medium"
                  className="filters_btn"
                >
                  <Filter size={16} />
                  Filters
                </RippleButton> */}
              </div>
              {showFilters && (
                <div className="filter_section">
                  <div className="input_container_main order_filter_section">
                    <div className="filter_item" style={{ zIndex: 14 }}>
                      <Select
                        options={statusFilterOptions}
                        value={selectedStatusFilter}
                        onChange={(value) => setSelectedStatusFilter(value)}
                        className="option_select"
                        placeholder="Select status"
                        isClearable
                        isSearchable={false}
                      />
                    </div>
                    <div className="filter_item" style={{ zIndex: 13 }}>
                      <Select
                        options={categoryFilterOptions}
                        value={selectedCategoryFilter}
                        onChange={(value) => setSelectedCategoryFilter(value)}
                        className="option_select"
                        placeholder="All Category"
                        isClearable
                        isSearchable={false}
                      />
                    </div>
                    <div className="filter_item" style={{ zIndex: 12 }}>
                      <Select
                        options={specialFilterOptions}
                        value={selectedSpecialFilter}
                        onChange={(value) => setSelectedSpecialFilter(value)}
                        className="option_select"
                        placeholder="Select special"
                        isClearable
                        isSearchable={false}
                      />
                    </div>
                  </div>
                </div>
              )}
              <DataTable
                columns={buyerDataColumns}
                data={buyers}
                isLoading={isLoading}
                loadingText="Loading buyers..."
                noDataMessage="No buyers found."
                totalCount={paginationMeta?.total_count}
                pagination={{
                  rowsPerPage,
                  totalRows: paginationMeta?.total_count,
                  currentPage,
                  onPageChange: setCurrentPage,
                  onRowsPerPageChange: (val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  },
                  rowsPerPageOptions: [10, 20, 50, 100,125],
                }}
                renderCustomTable={() => (
                  <>
                    {isLoading ? (
                      <div className="table_loading_wrapper">
                        <div className="loading_container">
                          <div className="spinner"></div>
                          <div className="loading_text">Loading buyers...</div>
                        </div>
                      </div>
                    ) : (
                      <table className="order_table">
                        <thead>
                          <tr>
                            {buyerDataColumns.map((col) => (
                              <th key={col.accessor}>{col.label}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {buyers.map((buyer) => (
                            <tr key={buyer.id} className="buyer-row">
                              {buyerDataColumns.map((col) => (
                                <td key={col.accessor}>
                                  {col.render
                                    ? col.render(buyer[col.accessor], buyer)
                                    : buyer[col.accessor]}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </div>
      </div>
      <BuyerProfileSidebar
        buyer={selectedBuyer}
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        onRatePayment={handleRatePayment}
        pricingRules={selectedBuyer ? pricingRules[selectedBuyer.id] || [] : []}
        onAddPricing={handleAddPricing}
        onUpdatePricing={handleUpdatePricing}
        onDeletePricing={handleDeletePricing}
        onBlockUser={handleBlockUser}
      />
      <RatePaymentModal
        isOpen={isRateModalOpen}
        onClose={handleCloseRateModal}
        buyer={rateModalBuyer}
        onRateSubmit={handleRateSubmit}
      />

      {/* Block User Confirmation Modal */}
      {isBlockModalOpen && (
        <div className="block-modal-overlay" onClick={handleCancelBlock}>
          <div className="block-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Block Buyer</h3>
              <button className="close-btn" onClick={handleCancelBlock}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="warning-icon">
                <AlertCircle size={48} color="#ef4444" />
              </div>
              <p>
                Are you sure you want to block{" "}
                <strong>#{buyerToBlock?.name}</strong>?
              </p>
              <p className="warning-text">
                This action will prevent the buyer from placing new orders and
                accessing your products.
              </p>
            </div>
            <div className="modal-footer">
              <RippleButton
                variant="outline"
                size="medium"
                onClick={handleCancelBlock}
                className="cancel-btn"
              >
                Cancel
              </RippleButton>
              <RippleButton
                variant="danger"
                size="medium"
                onClick={handleConfirmBlock}
                className="confirm-btn"
              >
                <UserX size={16} />
                Block Buyer
              </RippleButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VendorBuyerManagement;
