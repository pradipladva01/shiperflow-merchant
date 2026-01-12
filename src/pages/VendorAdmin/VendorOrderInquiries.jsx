import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";
import FileUpload from "../../components/FileUpload";
import CustomModal from "../../components/CustomModal";
import { Download, Eye } from "lucide-react";
import { toast } from "react-toastify";
import { Helmet } from "react-helmet-async";
import { api } from "../../utils/axiosUtils";
import SearchBar from "../../components/SearchBar";
import DataTable from "../../components/DataTable";
import {
  formatIndianCurrency,
  isValidSearchTerm,
} from "../../common/common-functions";
import { useDebounce } from "../../utils/hooks/useDebounce";

const navTabs = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "responded", label: "Responded" },
  { key: "approved", label: "Approved" },
  { key: "converted", label: "Converted" },
];

const resolveInquiriesPayload = (payload) => {
  if (!payload) return { list: [], meta: null, status_counts: null };

  // New API response structure with status_counts
  if (payload?.data?.data && Array.isArray(payload.data.data)) {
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
    status_counts: payload?.status_counts || null,
  };
};

const VendorOrderInquiries = () => {
  // Main data
  const [inquiries, setInquiries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloadSalesOrder, setIsDownloadSalesOrder] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTab, setSelectedTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const [selectedRows, setSelectedRows] = useState([]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [statusCounts, setStatusCounts] = useState(null);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const isFetchingRef = useRef(false);
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Quote & chat states
  const [quoteForm, setQuoteForm] = useState({
    moq_price: "",
    moq_quantity: "",
    quotation_price: "",
    message: "",
    notes: "",
  });
  const [quoteFormErrors, setQuoteFormErrors] = useState({});
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isSendingQuote, setIsSendingQuote] = useState(false);

  // File upload and message states
  const [messageText, setMessageText] = useState("");
  const [timelineMessages, setTimelineMessages] = useState([]);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(false);
  const timelineMessagesRef = useRef(null);

  // API Functions
  const fetchInquiries = useCallback(
    async (showLoading = false, page, perPage, status) => {
      const cleanedSearch = debouncedSearch?.trim();

      // 🚫 FE GUARD — stop here, no API call
      if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
        setInquiries([]);
        setPaginationMeta({
          current_page: 1,
          per_page: rowsPerPage,
          total: 0,
          last_page: 1,
        });
        setStatusCounts({
          total_count:0,
          pending:0,
          responded:0,
          approved:0,
          converted:0
        });
        return;
      }
      // Prevent duplicate calls
      if (isFetchingRef.current) {
        return;
      }

      try {
        isFetchingRef.current = true;
        if (showLoading) {
          setIsLoading(true);
        }

        const pageNum =
          page !== undefined && page !== null ? page : currentPage;
        const perPageNum =
          perPage !== undefined && perPage !== null ? perPage : rowsPerPage;
        const statusValue =
          status !== undefined && status !== null ? status : selectedTab;

        const params = {
          page: pageNum,
          per_page: perPageNum,
          status: statusValue === "all" ? "all" : statusValue,
        };

        if (debouncedSearch) {
          params.search = debouncedSearch.trim();
        }

        const response = await api.get("/vendor/inquiries", {
          params,
        });
        const { list, meta, status_counts } = resolveInquiriesPayload(
          response?.data
        );

        setInquiries(list);
        setPaginationMeta(meta);
        if (status_counts) {
          setStatusCounts(status_counts);
        }
      } catch (e) {
        setInquiries([]);
        setPaginationMeta(null);
        toast.error("Failed to load inquiries");
      } finally {
        isFetchingRef.current = false;
        if (showLoading) {
          setIsLoading(false);
        }
      }
    },
    [currentPage, rowsPerPage, selectedTab, debouncedSearch]
  );

  // Fetch inquiries when pagination, rowsPerPage, or selectedTab changes
  useEffect(() => {
    fetchInquiries(true, currentPage, rowsPerPage, selectedTab);
  }, [currentPage, rowsPerPage, selectedTab, debouncedSearch]);

  // Search filter
  const searchFilter = useCallback(
    (inquiry) => {
      if (!searchTerm.trim()) return true;

      const searchTermLower = searchTerm.toLowerCase().trim();

      // Search in inquiry ID
      const inquiryIdMatch =
        inquiry.inquiry_number &&
        inquiry.inquiry_number.toLowerCase().includes(searchTermLower);

      // Search in buyer code
      const buyerCodeMatch =
        inquiry.user?.customer_code &&
        inquiry.user.customer_code.toLowerCase().includes(searchTermLower);

      // Search in product name
      const productNameMatch =
        inquiry.product?.name &&
        inquiry.product.name.toLowerCase().includes(searchTermLower);

      // Search in quantity
      const quantityMatch =
        inquiry.quantity_required?.toString().includes(searchTerm) ||
        inquiry.quantity?.toString().includes(searchTerm);

      // Search in status
      const statusMatch =
        inquiry.status &&
        inquiry.status.toLowerCase().includes(searchTermLower);

      return (
        inquiryIdMatch ||
        buyerCodeMatch ||
        productNameMatch ||
        quantityMatch ||
        statusMatch
      );
    },
    [searchTerm]
  );

  // Apply search filter to inquiries (client-side filtering)
  const displayInquiries = useMemo(() => {
    return inquiries.filter(searchFilter);
  }, [inquiries, searchFilter]);

  const formatDateForDisplay = (date) => {
    if (!date) return "-";
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleStatusTabClick = (statusKey) => {
    setSelectedTab(statusKey);
    setCurrentPage(1); // Reset to page 1 when tab changes
  };

  const openDetailsModal = (inquiry) => {
    setSelectedInquiry(inquiry);
    setActiveTab("details");
    setShowModal(true);
  };

  // Extract timeline from inquiry API
  const extractTimelineFromInquiry = async (inquiryId) => {
    try {
      setIsLoadingTimeline(true);
      const response = await api.get(
        `/vendor/inquiries/${inquiryId}/chat/timeline`
      );

      if (response.status >= 200 && response.status < 300) {
        const timelineData = response.data?.data?.timeline || [];
        setTimelineMessages(timelineData);
        toast.success("Timeline loaded successfully!");
      } else {
        throw new Error(response.data?.message || "Failed to fetch timeline");
      }
    } catch (error) {
      let errorMessage = "Failed to load timeline. Please try again.";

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
      setTimelineMessages([]);
    } finally {
      setIsLoadingTimeline(false);
    }
  };

  const respondToInquiry = async (inquiryId, quoteFormData, attachedFiles) => {
    try {
      setIsSendingQuote(true);

      const formData = new FormData();

      if (quoteFormData.moq_price) {
        formData.append("moq_price", quoteFormData.moq_price);
      }
      if (quoteFormData.moq_quantity) {
        formData.append("moq_quantity", quoteFormData.moq_quantity);
      }
      if (quoteFormData.quotation_price) {
        formData.append("quotation_price", quoteFormData.quotation_price);
      }
      if (quoteFormData.message) {
        formData.append("message", quoteFormData.message);
      }
      if (quoteFormData.notes) {
        formData.append("notes", quoteFormData.notes);
      }

      // Add response_type to payload
      formData.append("response_type", "quotation");

      if (attachedFiles && attachedFiles.length > 0) {
        attachedFiles.forEach((file, index) => {
          formData.append(`quotation_file`, file);
        });
      }

      const response = await api.post(
        `/vendor/inquiries/${inquiryId}/respond`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status >= 200 && response.status < 300) {
        // Refresh inquiries list after response
        fetchInquiries(true, currentPage, rowsPerPage, selectedTab);
        toast.success("Response sent successfully!");

        if (activeTab === "timeline") {
          // Refresh timeline after sending response
          await extractTimelineFromInquiry(inquiryId);
        }

        setShowModal(false);
      } else {
        throw new Error(response.data?.message || "Failed to send response");
      }
    } catch (error) {
      let errorMessage = "Failed to send response. Please try again.";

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
      setIsSendingQuote(false);
    }
  };

  const sendMessage = async (inquiryId, messageData) => {
    try {
      setIsLoading(true);

      const formData = new FormData();
      formData.append("message", messageData.message);
      formData.append("message_type", "text");

      const response = await api.post(
        `/vendor/inquiries/${inquiryId}/chat/message`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status >= 200 && response.status < 300) {
        // Refresh timeline after sending message to show chat instead of timeline
        await extractTimelineFromInquiry(inquiryId);
        toast.success("Message sent successfully!");
      } else {
        throw new Error(response.data?.message || "Failed to send message");
      }
    } catch (error) {
      let errorMessage = "Failed to send message. Please try again.";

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
      setIsLoading(false);
    }
  };

  const handleSelectRow = (rowId) => {
    setSelectedRows((prev) =>
      prev.includes(rowId)
        ? prev.filter((id) => id !== rowId)
        : [...prev, rowId]
    );
  };

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedRows([]);
    } else {
      setSelectedRows(inquiries.map((item) => item.id));
    }
    setIsAllSelected(!isAllSelected);
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      responded: "status_badge status_badge--responded",
      pending: "status_badge status_badge--pending",
      cancelled: "status_badge status_badge--cancelled",
      approved: "status_badge status_badge--approved",
      rejected: "status_badge status_badge--rejected",
      converted: "status_badge status_badge--converted",
      quoted: "status_badge status_badge--quoted",
    };
    return statusClasses[status] || "status_badge";
  };

  // Define columns for DataTable
  const inquiryDataColumns = [
    {
      label: "Inquiry ID",
      accessor: "inquiry_number",
      render: (val) => (
        <div className="order_id" style={{ fontSize: "13px" }}>
          {val || "-"}
        </div>
      ),
    },
    {
      label: "Buyer Code",
      accessor: "user",
      render: (val) => (
        <div className="buyer_name">{val?.customer_code || "-"}</div>
      ),
    },
    {
      label: "Product(s)",
      accessor: "product",
      render: (val, row) => (
        <div>
          <div className="product_name">
            {val?.name || "Unknown Product"}
            {row.variation?.sku && ` (${row.variation.sku})`}
          </div>
          <div className="product_quantity">
            Qty: {formatIndianCurrency(row.quantity_required) || "-"}
          </div>
        </div>
      ),
    },
    {
      label: "Inquiry Date",
      accessor: "created_at",
      render: (val) => <span>{formatDateForDisplay(val)}</span>,
    },
    {
      label: "Status",
      accessor: "status",
      render: (val) => (
        <span
          className={`status_badge status_badge--${
            val?.toLowerCase() || "pending"
          }`}
        >
          {val || "Pending"}
        </span>
      ),
    },
    {
      label: "Actions",
      accessor: "action",
      render: (_, row) => (
        <div className="action_column">
          <div className="action_buttons">
            <RippleButton
              variant="outline"
              className="download_btn"
              size="small"
              onClick={() => openDetailsModal(row)}
              title="View Details"
            >
              <Eye size={16} />
            </RippleButton>
          </div>
        </div>
      ),
    },
  ];
  // Tab counts using status_counts from API
  const getTabCount = useCallback(
    (tabKey) => {
      if (searchTerm.trim()) {
        // When searching, filter inquiries client-side
        const searched = inquiries.filter(searchFilter);
        if (tabKey === "all") return searched.length;
        return searched.filter((i) => i.status?.toLowerCase() === tabKey)
          .length;
      }

      // Use status_counts from API if available
      if (statusCounts) {
        return statusCounts[tabKey] ?? 0;
      }

      // Fallback to filtering inquiries
      if (tabKey === "all") return inquiries.length;
      return inquiries.filter((i) => i.status?.toLowerCase() === tabKey).length;
    },
    [searchTerm, inquiries, statusCounts, searchFilter]
  );

  // Reset to page 1 when search term or tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedTab]);

  // Reset tab to details if inquiry is converted and activeTab is quote
  useEffect(() => {
    if (selectedInquiry?.status === "converted" && activeTab === "quote") {
      setActiveTab("details");
    }
  }, [selectedInquiry?.status, activeTab]);

  // Clear errors when switching to quote tab
  useEffect(() => {
    if (activeTab === "quote") {
      setQuoteFormErrors({
        moq_quantity: "",
        quotation_price: "",
        quotation_file: "",
      });
    }
  }, [activeTab]);

  // File upload handlers
  const handleFileSelect = (files) => {
    setAttachedFiles(files);
    if (files?.length && quoteFormErrors.quotation_file) {
      setQuoteFormErrors((prev) => ({
        ...prev,
        quotation_file: "",
      }));
    }
  };

  const handleFileRemove = (files) => {
    setAttachedFiles(files);
    if (!files?.length) {
      setQuoteFormErrors((prev) => ({
        ...prev,
        quotation_file: "",
      }));
    }
  };

  // Message sending functionality
  const handleSendMessage = async () => {
    if (messageText.trim() || attachedFiles.length > 0) {
      const messageData = {
        message: messageText.trim(),
        quotation_file: attachedFiles,
      };

      await sendMessage(selectedInquiry?.id, messageData);

      if (!isLoading) {
        setMessageText("");
        setAttachedFiles([]);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Quote form handlers
  const handleQuoteFormChange = (field, value) => {
    setQuoteForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (quoteFormErrors[field]) {
      setQuoteFormErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  // Handle quote submission
  const handleSendQuote = async () => {
    try {
      // Validate selected inquiry
      if (!selectedInquiry?.id) {
        toast.error("No inquiry selected. Please select an inquiry first.", {
          variant: "error",
        });
        return;
      }

      const errors = {
        moq_quantity: "",
        quotation_price: "",
        quotation_file: "",
      };

      let hasErrors = false;

      // Validate MOQ Quantity
      if (!quoteForm.moq_quantity || quoteForm.moq_quantity.trim() === "") {
        errors.moq_quantity = "MOQ Quantity is required";
        hasErrors = true;
      } else if (
        isNaN(quoteForm.moq_quantity) ||
        parseFloat(quoteForm.moq_quantity) <= 0
      ) {
        errors.moq_quantity = "MOQ Quantity must be a valid positive number";
        hasErrors = true;
      }

      // Validate Quotation Price
      if (
        !quoteForm.quotation_price ||
        quoteForm.quotation_price.trim() === ""
      ) {
        errors.quotation_price = "Price per product is required";
        hasErrors = true;
      } else if (
        isNaN(quoteForm.quotation_price) ||
        parseFloat(quoteForm.quotation_price) <= 0
      ) {
        errors.quotation_price =
          "Price per product must be a valid positive number";
        hasErrors = true;
      }

      if (!attachedFiles || attachedFiles.length === 0) {
        errors.quotation_file = "Quotation file is required";
        hasErrors = true;
      }

      // Set errors if any
      if (hasErrors) {
        setQuoteFormErrors(errors);
        return;
      }

      await respondToInquiry(selectedInquiry.id, quoteForm, attachedFiles);

      if (!isSendingQuote) {
        setQuoteForm({
          moq_price: "",
          moq_quantity: "",
          quotation_price: "",
          message: "",
          notes: "",
          response_type: "quotation",
        });
        setQuoteFormErrors({
          moq_quantity: "",
          quotation_price: "",
          quotation_file: "",
        });
        setAttachedFiles([]);
      }
    } catch (error) {
      let errorMessage = "Failed to send quote. Please try again.";

      if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage, { variant: "error" });
    }
  };

  const handleDownloadPurchaseOrder = async () => {
    if (!selectedInquiry || !selectedInquiry.id) {
      toast.error("No inquiry selected");
      return;
    }

    try {
      setIsDownloadSalesOrder(true);
      const response = await api.download(
        `/vendor/inquiries/${selectedInquiry.id}/download/so`
      );

      if (response.data) {
        // Get content type from headers
        const contentType =
          response.headers["content-type"] || "application/pdf";

        let blob;

        if (response.data instanceof Blob) {
          const arrayBuffer = await response.data.arrayBuffer();
          blob = new Blob([arrayBuffer], { type: contentType });
        } else {
          blob = new Blob([response.data], { type: contentType });
        }

        // Create blob URL for download
        const url = window.URL.createObjectURL(blob);

        // Create download link
        const link = document.createElement("a");
        link.href = url;
        link.download = `Sales_Order_${
          selectedInquiry.inquiry_number || selectedInquiry.id
        }.pdf`;
        link.style.display = "none";

        // Add to DOM, trigger download, and cleanup
        document.body.appendChild(link);
        link.click();

        // Clean up after download starts
        setTimeout(() => {
          if (document.body.contains(link)) {
            document.body.removeChild(link);
          }
          window.URL.revokeObjectURL(url);
        }, 300);
      } else {
        throw new Error("No data received from server");
      }
    } catch (error) {
      let errorMessage = "Failed to download Sales Order. Please try again.";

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

      console.error("Error downloading sales order:", error);
      toast.error(errorMessage);
    } finally {
      setIsDownloadSalesOrder(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Order Inquiries | BuildMart</title>
      </Helmet>
      <div className="inquiries_page">
        <div className="page_header">
          <h1>Order Inquiries</h1>
        </div>
        <div className="orders_container">
          <SearchBar
            placeholder="Search by inquiry ID, buyer code, product, or status..."
            value={searchTerm}
            onChange={setSearchTerm}
          />
          <DataTable
            columns={inquiryDataColumns}
            data={displayInquiries}
            isLoading={isLoading}
            loadingText="Loading inquiries..."
            noDataMessage="No inquiries found."
            totalCount={paginationMeta?.total_count || paginationMeta?.total}
            tabs={{
              tabs: navTabs.map((tab) => ({
                key: tab.key,
                label: tab.label,
                count:
                  statusCounts?.[tab.key === "all" ? "total_count" : tab.key],
              })),
              activeTab: selectedTab,
              onTabClick: handleStatusTabClick,
            }}
            pagination={{
              rowsPerPage,
              totalRows: searchTerm.trim()
                ? displayInquiries.length
                : paginationMeta?.total || displayInquiries.length,
              currentPage,
              onPageChange: setCurrentPage,
              onRowsPerPageChange: (val) => {
                setRowsPerPage(Number(val));
                setCurrentPage(1);
              },
              rowsPerPageOptions: [10, 20, 50, 100, 125],
            }}
          />
        </div>
        <CustomModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={`Inquiry : ${selectedInquiry?.inquiry_number || ""}`}
          subtitle={
            selectedInquiry && (
              <>
                <span className={getStatusBadge(selectedInquiry.status)}>
                  {selectedInquiry.status}
                </span>
              </>
            )
          }
          size="large"
          className="inquiry_modal"
          contentClassName="inquiry_modal_content"
        >
          <div className="modal_tabs">
            <button
              className={`tab_btn ${activeTab === "details" ? "active" : ""}`}
              onClick={() => setActiveTab("details")}
            >
              Details
            </button>
            {selectedInquiry?.responses &&
              selectedInquiry.responses.length > 0 && (
                <button
                  className={`tab_btn ${
                    activeTab === "responded" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("responded")}
                >
                  Responded
                </button>
              )}
            {selectedInquiry?.status !== "converted" &&
              selectedInquiry?.status !== "approved" && (
                <button
                  className={`tab_btn ${activeTab === "quote" ? "active" : ""}`}
                  onClick={() => setActiveTab("quote")}
                >
                  Quote
                </button>
              )}
          </div>
          <div className="modal_body">
            {activeTab === "details" && (
              <div className="inquiry_details">
                <div className="details_grid_container">
                  <div className="detail_section">
                    <div className="product_details">
                      <div className="product_details_grid">
                        <div className="product_info_card">
                          <div className="info_label">Product</div>
                          <div className="info_value">
                            {selectedInquiry?.product?.name ||
                              selectedInquiry?.product ||
                              "Unknown Product"}
                            {selectedInquiry?.variation?.sku &&
                              ` (${selectedInquiry.variation.sku})`}
                          </div>
                        </div>
                        {/* <div className="product_info_card">
                          <div className="info_label">Subject</div>
                          <div className="info_value">
                            {selectedInquiry?.subject || "No subject provided"}
                          </div>
                        </div> */}
                        <div className="product_info_card">
                          <div className="info_label">MOQ</div>
                          <div className="info_value">
                            {selectedInquiry?.quantity_required ||
                              selectedInquiry?.quantity ||
                              "Unknown Quantity"}
                          </div>
                        </div>
                        <div className="product_info_card">
                          <div className="info_label">Per Unit Price</div>
                          {selectedInquiry?.total_price === null ||
                          selectedInquiry?.total_price === undefined ||
                          selectedInquiry?.total_price === "" ? (
                            <div className="description_content">
                              Awaiting quotation approval
                            </div>
                          ) : (
                            <div className="info_value">
                              ₹
                              {formatIndianCurrency(
                                selectedInquiry?.total_price || 0
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {/* {selectedInquiry?.description && (
                        <div className="product_info_card">
                          <div className="info_label">Description</div>
                          <div className="description_content">
                            {selectedInquiry.description}
                          </div>
                        </div>
                      )} */}
                      <div className="product_details_grid">
                        <div className="product_info_card">
                          <div className="info_label">Inquiry Date</div>
                          <div className="info_value">
                            {selectedInquiry?.created_at
                              ? formatDateForDisplay(selectedInquiry.created_at)
                              : selectedInquiry?.date
                              ? formatDateForDisplay(selectedInquiry.date)
                              : "Date not available"}
                          </div>
                        </div>
                        {/* <div className="product_info_card">
                          <div className="info_label">Buyer Notes</div>
                          <div className="info_value">
                            {selectedInquiry?.description ||
                              selectedInquiry?.notes ||
                              selectedInquiry?.message ||
                              "No additional notes provided"}
                          </div>
                        </div> */}
                        {(selectedInquiry?.image_url ||
                          selectedInquiry?.inquiry_image) && (
                          <div className="product_info_card product_image_card">
                            <div className="info_label">Quotation File :</div>
                            <div className="info_value image_container">
                              {(() => {
                                const imageUrl =
                                  selectedInquiry?.quotation_file_url ||
                                  selectedInquiry?.inquiry_image ||
                                  selectedInquiry?.image_url;
                                const urlPath = imageUrl?.split("?")[0] || "";
                                const isImage =
                                  /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(
                                    urlPath
                                  );
                                return isImage ? (
                                  <>
                                    <img
                                      src={imageUrl}
                                      alt="Quotation file"
                                      className="inquiry_image"
                                      onError={(e) => {
                                        e.target.style.display = "none";
                                      }}
                                      style={{
                                        width: "100px",
                                        height: "100px",
                                        objectFit: "cover",
                                        borderRadius: "4px",
                                        border: "1px solid #e5e7eb",
                                      }}
                                    />
                                    <RippleButton
                                      variant="primary"
                                      className="button_alignment"
                                      size="small"
                                      onClick={() =>
                                        window.open(
                                          imageUrl,
                                          "_blank",
                                          "noopener,noreferrer"
                                        )
                                      }
                                    >
                                      View
                                    </RippleButton>
                                  </>
                                ) : (
                                  <a
                                    href={imageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="download_link"
                                  >
                                    View/Download file
                                  </a>
                                );
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                {selectedInquiry?.status === "converted" && (
                  <div className="converted_actions">
                    <RippleButton
                      variant="primary"
                      onClick={handleDownloadPurchaseOrder}
                      className="download_po_btn"
                      disabled={isDownloadSalesOrder}
                      loading={isDownloadSalesOrder}
                    >
                      <Download size={18} />
                      {isLoading ? "Downloading..." : "Download Sales Order"}
                    </RippleButton>
                  </div>
                )}
              </div>
            )}
            {selectedInquiry?.responses &&
              selectedInquiry.responses.length > 0 && (
                <>
                  {activeTab === "responded" && (
                    <div className="vendor_response_section">
                      <h4>Response</h4>
                      {selectedInquiry?.responses &&
                      selectedInquiry.responses.length > 0 ? (
                        <div className="vendor_responses_list">
                          {selectedInquiry.responses.map((response, index) => (
                            <div
                              key={response.id || index}
                              className="vendor_response_item"
                            >
                              {/* <div className="response_header">
                                <span className="response_number">
                                  #
                                  {response.responded_by?.vendor_code
                                    ? response.responded_by?.vendor_code
                                    : response.responded_by?.customer_code}
                                  - Response
                                </span>
                              </div> */}
                              {response.responded_by?.vendor_code ? (
                                <div className="response_header">
                                  <h6>Vendor Response</h6>
                                  <span className="response_number">
                                    #{" "}
                                    {response.responded_by?.vendor_code
                                      ? response.responded_by?.vendor_code
                                      : response.responded_by?.customer_code}
                                  </span>
                                </div>
                              ) : (
                                <div className="response_header">
                                  <span className="response_number">
                                    #
                                    {response.responded_by?.vendor_code
                                      ? response.responded_by?.vendor_code
                                      : response.responded_by?.customer_code}
                                  </span>
                                  <h6>Buyer Response</h6>
                                </div>
                              )}
                              <div className="vendor_response_details">
                                <div className="response_item">
                                  <span className="response_label">
                                    Quotation Price:
                                  </span>
                                  <span className="response_value">
                                    ₹
                                    {formatIndianCurrency(
                                      response.quotation_price || 0
                                    )}
                                  </span>
                                </div>
                                <div className="response_item">
                                  <span className="response_label">
                                    MOQ Quantity:
                                  </span>
                                  <span className="response_value">
                                    {response.moq_quantity || "N/A"}
                                  </span>
                                </div>
                                {response.message && (
                                  <div className="response_item">
                                    <span className="response_label">
                                      Message:
                                    </span>
                                    <span className="response_value">
                                      {response.message ||
                                        "No message provided"}
                                    </span>
                                  </div>
                                )}
                                {response.quotation_file_url && (
                                  <div className="response_item">
                                    <div className="response_label">
                                      Quotation file:
                                    </div>
                                    <div className="response_value">
                                      {(() => {
                                        const fileUrl =
                                          response.quotation_file_url;
                                        const urlPath =
                                          fileUrl?.split("?")[0] || "";
                                        const isImage =
                                          /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(
                                            urlPath
                                          );
                                        return isImage ? (
                                          <>
                                            <img
                                              src={fileUrl}
                                              alt="Quotation file"
                                              className="inquiry_image"
                                              onError={(e) => {
                                                e.target.style.display = "none";
                                              }}
                                              style={{
                                                width: "100px",
                                                height: "100px",
                                                objectFit: "cover",
                                                borderRadius: "4px",
                                                border: "1px solid #e5e7eb",
                                              }}
                                            />
                                            <RippleButton
                                              variant="primary"
                                              className="button_alignment"
                                              size="small"
                                              onClick={() =>
                                                window.open(
                                                  fileUrl,
                                                  "_blank",
                                                  "noopener,noreferrer"
                                                )
                                              }
                                            >
                                              View
                                            </RippleButton>
                                          </>
                                        ) : (
                                          <a
                                            href={fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="download_link"
                                          >
                                            View/Download file
                                          </a>
                                        );
                                      })()}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="vendor_response_details">
                          <div className="response_item">
                            <span className="response_label">
                              Quoted Price:
                            </span>
                            <span className="response_value">
                              ₹
                              {formatIndianCurrency(
                                selectedInquiry?.quoted_price || 0
                              )}
                            </span>
                          </div>
                          <div className="response_item">
                            <span className="response_label">
                              Delivery Time:
                            </span>
                            <span className="response_value">
                              {selectedInquiry?.delivery_time || "N/A"}
                            </span>
                          </div>
                          <div className="response_item full_width">
                            <span className="response_label">Message:</span>
                            <span className="response_value">
                              {selectedInquiry?.vendor_response ||
                                "No response provided"}
                            </span>
                          </div>
                        </div>
                      )}
                      {/* <div className="response_actions">
      <RippleButton
        variant="success"
        className="accept_quote_btn"
        onClick={handleRespondInquiry}
        disabled={isLoading}
        loading={isLoading}
      >
        Respond
      </RippleButton>
      <RippleButton
        variant="success"
        className="accept_quote_btn"
        onClick={handleAcceptQuote}
        disabled={isLoading}
        loading={isLoading}
      >
        {isLoading
          ? "Processing..."
          : selectedInquiry?.status === "approved"
          ? "Convert to Order"
          : "Accept Order"}
      </RippleButton>
    </div> */}
                    </div>
                  )}
                </>
              )}
            {activeTab === "quote" &&
              selectedInquiry?.status !== "converted" && (
                <div className="quote_form">
                  <div className="form_group">
                    <Input
                      required
                      label="Moq Quantity"
                      type="number"
                      size="large"
                      value={quoteForm.moq_quantity}
                      onChange={(e) => {
                        let value = e.target.value;

                        // Allow empty value
                        if (value === "") {
                          handleQuoteFormChange("moq_quantity", value);
                          return;
                        }

                        // Remove any non-numeric characters except decimal point
                        value = value.replace(/[^0-9.]/g, "");

                        // Ensure only one decimal point
                        const parts = value.split(".");
                        if (parts.length > 2) {
                          value = parts[0] + "." + parts.slice(1).join("");
                        }

                        // Split into integer and decimal parts
                        const [integerPart, decimalPart = ""] =
                          value.split(".");

                        // Limit integer part to 7 digits
                        const limitedInteger = integerPart.slice(0, 7);

                        // Limit decimal part to 2 digits
                        const limitedDecimal = decimalPart.slice(0, 2);

                        // Reconstruct the value
                        let finalValue = limitedInteger;
                        if (limitedDecimal) {
                          finalValue += "." + limitedDecimal;
                        } else if (value.includes(".") && !decimalPart) {
                          // Allow decimal point if user is typing it
                          finalValue += ".";
                        }

                        // Only update if the value is valid
                        if (
                          finalValue === "" ||
                          (!isNaN(finalValue) && parseFloat(finalValue) > 0)
                        ) {
                          handleQuoteFormChange("moq_quantity", finalValue);
                        }
                      }}
                      error={!!quoteFormErrors.moq_quantity}
                      errorMessage={quoteFormErrors.moq_quantity}
                      placeholder="Enter MOQ Quantity"
                    />
                  </div>
                  <div className="form_group">
                    <Input
                      required
                      label="Price per Unit (Inc GST)"
                      type="number"
                      size="large"
                      value={quoteForm.quotation_price}
                      onChange={(e) => {
                        let value = e.target.value;

                        // Allow empty value
                        if (value === "") {
                          handleQuoteFormChange("quotation_price", value);
                          return;
                        }

                        // Remove any non-numeric characters except decimal point
                        value = value.replace(/[^0-9.]/g, "");

                        // Ensure only one decimal point
                        const parts = value.split(".");
                        if (parts.length > 2) {
                          value = parts[0] + "." + parts.slice(1).join("");
                        }

                        // Split into integer and decimal parts
                        const [integerPart, decimalPart = ""] =
                          value.split(".");

                        // Limit decimal part to 2 digits
                        const limitedDecimal = decimalPart.slice(0, 2);

                        // Reconstruct the value
                        let finalValue = integerPart;
                        if (limitedDecimal) {
                          finalValue += "." + limitedDecimal;
                        } else if (value.includes(".") && !decimalPart) {
                          // Allow decimal point if user is typing it
                          finalValue += ".";
                        }

                        // Only update if the value is valid
                        if (
                          finalValue === "" ||
                          (!isNaN(finalValue) && parseFloat(finalValue) > 0)
                        ) {
                          handleQuoteFormChange("quotation_price", finalValue);
                        }
                      }}
                      error={!!quoteFormErrors.quotation_price}
                      errorMessage={quoteFormErrors.quotation_price}
                      placeholder="Enter Price per product"
                    />
                  </div>
                  <div className="form_group">
                    <FileUpload
                      required
                      label="Quotation file"
                      files={attachedFiles}
                      onFileSelect={handleFileSelect}
                      onFileRemove={handleFileRemove}
                      accept="*/*"
                      maxSize={10}
                      size="small"
                      placeholder="Upload files or drag and drop"
                      error={!!quoteFormErrors.quotation_file}
                      errorMessage={quoteFormErrors.quotation_file}
                    />
                  </div>
                </div>
              )}
          </div>

          {activeTab === "quote" && selectedInquiry?.status !== "converted" && (
            <div className="modal_footer">
              <RippleButton
                variant="primary"
                onClick={handleSendQuote}
                disabled={isSendingQuote}
                icon={
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22,2 15,22 11,13 2,9 22,2" />
                  </svg>
                }
              >
                {isSendingQuote ? "Sending..." : "Send Quote"}
              </RippleButton>
            </div>
          )}
        </CustomModal>
      </div>
    </>
  );
};

export default VendorOrderInquiries;
