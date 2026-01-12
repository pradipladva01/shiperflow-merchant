import React, { useState, useRef, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import SearchBar from "../../components/SearchBar";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import DataTable from "../../components/DataTable";
import { api } from "../../utils/axiosUtils";
import {
  formatIndianCurrency,
  isValidSearchTerm,
} from "../../common/common-functions";
import { useDebounce } from "../../utils/hooks/useDebounce";
import { toast } from "react-toastify";
import RippleButton from "../../components/RippleButton";
import CustomModal from "../../components/CustomModal";
import Input from "../../components/Input";
import Select from "react-select";
import { MoreHorizontal, Trash2 } from "lucide-react";
dayjs.extend(isBetween);

const processedOrderNavTabs = [
  { key: "all", label: "All Shipments" },
  { key: "ready_to_ship", label: "Ready to Ship" },
  { key: "pending_pickup", label: "Pending Pickup" },
  { key: "in_transit", label: "In Transit" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "undelivered", label: "Undelivered" },
  { key: "delivered", label: "Delivered" },
  { key: "rto_in_transit", label: "RTO In Transit" },
  { key: "rto_delivered", label: "RTO Delivered" },
  { key: "rto_out_for_delivery", label: "RTO Out for Delivery" },
];

const MerchantProcessedOrders = () => {
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedShipments, setSelectedShipments] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shipments, setShipments] = useState(() => {
    const savedShipments = JSON.parse(
      localStorage.getItem("shipments") || "[]"
    );
    return savedShipments.length > 0 ? savedShipments : [];
  });
  const [statusCounts, setStatusCounts] = useState(null);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const isFetchingRef = useRef(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [isRefreshModalOpen, setIsRefreshModalOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBulkShipping, setIsBulkShipping] = useState(false);
  const [selectedBulkAction, setSelectedBulkAction] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const actionCellRefs = useRef({});

  const [editingCell, setEditingCell] = useState(null);
  const [tempValues, setTempValues] = useState({});

  const fetchShipments = useCallback(
    async (showLoading = false, page, perPage, status, search) => {
      const searchValue =
        search !== undefined && search !== null ? search : debouncedSearchTerm;

      const cleanedSearch = searchValue?.trim();

      if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
        setShipments([]);
        setPaginationMeta({
          current_page: 1,
          per_page: rowsPerPage,
          total: 0,
          last_page: 1,
        });
        setStatusCounts(null);
        return;
      }
      if (isFetchingRef.current) return;

      try {
        isFetchingRef.current = true;
        if (showLoading) setIsLoading(true);

        const pageNum = page ?? currentPage;
        const perPageNum = perPage ?? rowsPerPage;
        const statusValue = status ?? activeTab;

        const response = await api.get("/shiprocket/orders", {
          params: {
            page: pageNum,
            per_page: perPageNum,
            status: statusValue === "all" ? "all" : statusValue,
            ...(cleanedSearch && { search: cleanedSearch }),
          },
        });

        const rootData = response?.data?.data;
        const status_counts = response?.data?.status_counts || null;
        const pagination = response?.data?.pagination || null;

        let apiShipments = [];
        if (
          response?.data?.orders &&
          Array.isArray(response?.data?.orders?.data)
        ) {
          apiShipments = response?.data?.orders.data;
        } else if (
          response?.data?.shipments &&
          Array.isArray(response?.data?.shipments?.data)
        ) {
          apiShipments = response?.data?.shipments.data;
        } else if (Array.isArray(rootData)) {
          apiShipments = rootData;
        } else if (rootData && Array.isArray(rootData.data)) {
          apiShipments = rootData.data;
        } else if (Array.isArray(response?.data?.data?.data)) {
          apiShipments = response?.data?.data?.data;
        } else if (Array.isArray(response?.data?.orders)) {
          apiShipments = response?.data?.orders;
        } else if (Array.isArray(response?.data?.shipments)) {
          apiShipments = response?.data?.shipments;
        }

        setShipments(apiShipments);
        const paginationData =
          response?.data?.shipments &&
          typeof response?.data?.shipments === "object" &&
          !Array.isArray(response?.data?.shipments)
            ? response.data.shipments
            : pagination || rootData;
        setPaginationMeta(paginationData);

        if (
          paginationData?.current_page &&
          paginationData.current_page !== currentPage
        ) {
          setCurrentPage(paginationData.current_page);
        }

        if (status_counts) {
          setStatusCounts(status_counts);
        }

        localStorage.setItem("shipments", JSON.stringify(apiShipments));
      } catch (error) {
        console.error("Error fetching shipments:", error);
        const savedShipments = JSON.parse(
          localStorage.getItem("shipments") || "[]"
        );
        setShipments(savedShipments.length > 0 ? savedShipments : []);
        setPaginationMeta(null);
      } finally {
        isFetchingRef.current = false;
        if (showLoading) {
          setIsLoading(false);
        }
      }
    },
    [currentPage, rowsPerPage, activeTab, debouncedSearchTerm]
  );

  useEffect(() => {
    fetchShipments(
      true,
      currentPage,
      rowsPerPage,
      activeTab,
      debouncedSearchTerm
    );
  }, [
    currentPage,
    rowsPerPage,
    activeTab,
    debouncedSearchTerm,
    fetchShipments,
  ]);

  const handleStatusTabClick = (statusKey) => {
    setActiveTab(statusKey);
    setCurrentPage(1);
  };

  const searchFilter = (shipment) => {
    if (!searchTerm.trim()) return true;

    const searchTermLower = searchTerm.toLowerCase().trim();

    const orderId = (shipment.order_id || shipment.orderId || "")
      .toString()
      .toLowerCase();
    const invoiceNumber = (shipment.invoice_number || "")
      .toString()
      .toLowerCase();
    const customerName = (shipment.customer_name || "")
      .toString()
      .toLowerCase();
    const customerMobile = (shipment.customer_mobile || "")
      .toString()
      .toLowerCase();
    const customerEmail = (shipment.customer_emailid || "")
      .toString()
      .toLowerCase();
    const productName = (
      shipment.product_name ||
      shipment.productName ||
      ""
    ).toLowerCase();
    const customerAddress = (
      shipment.customer_address ||
      shipment.customerAddress ||
      ""
    ).toLowerCase();
    const zipCode = (
      shipment.customer_pincode ||
      shipment.zip_code ||
      shipment.zipCode ||
      ""
    )
      .toString()
      .toLowerCase();
    const status = (
      shipment.status ||
      shipment.raw_data?.financial_status ||
      ""
    ).toLowerCase();

    return (
      orderId.includes(searchTermLower) ||
      invoiceNumber.includes(searchTermLower) ||
      productName.includes(searchTermLower) ||
      customerName.includes(searchTermLower) ||
      customerMobile.includes(searchTermLower) ||
      customerEmail.includes(searchTermLower) ||
      customerAddress.includes(searchTermLower) ||
      zipCode.includes(searchTermLower) ||
      status.includes(searchTermLower)
    );
  };
  const hasSearchOrFilters = searchTerm.trim();

  const displayNewOrders = hasSearchOrFilters
    ? shipments
        .filter((shipment) => {
          if (activeTab === "all") return true;
          const statusValue =
            shipment.status || shipment.raw_data?.financial_status || "";
          return (
            typeof statusValue === "string" &&
            statusValue.toLowerCase() === activeTab
          );
        })
        .filter(searchFilter)
    : shipments;

  const getShipmentKey = (shipment) => {
    return shipment.id || shipment.order_id || JSON.stringify(shipment);
  };

  const paginatedNewOrdes = (() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return displayNewOrders.slice(startIndex, endIndex).map((shipment) => ({
      ...shipment,
      id: getShipmentKey(shipment),
    }));
  })();

  const handleSelectRow = (shipmentKey) => {
    setSelectedShipments((prev) => {
      if (prev.includes(shipmentKey)) {
        return prev.filter((key) => key !== shipmentKey);
      } else {
        return [...prev, shipmentKey];
      }
    });
  };

  const handleSelectAll = () => {
    const allKeys = paginatedNewOrdes.map((shipment) => shipment.id);
    const allSelected = allKeys.every((key) => selectedShipments.includes(key));
    if (allSelected) {
      setSelectedShipments([]);
    } else {
      setSelectedShipments(allKeys);
    }
  };

  const isAllSelected =
    paginatedNewOrdes.length > 0 &&
    paginatedNewOrdes.every((shipment) =>
      selectedShipments.includes(shipment.id)
    );

  const handleBulkShip = async () => {
    if (selectedShipments.length === 0) {
      toast.warning("Please select at least one order to ship");
      return;
    }

    try {
      setIsBulkShipping(true);
      // TODO: Replace with actual bulk ship API endpoint
      // Example API call:
      // const response = await api.post("/shopify/bulk-ship", {
      //   order_ids: selectedShipments,
      // });

      toast.success(
        `${selectedShipments.length} order(s) shipped successfully!`
      );
      setSelectedShipments([]);
      fetchShipments(
        true,
        currentPage,
        rowsPerPage,
        activeTab,
        debouncedSearchTerm
      );
    } catch (error) {
      console.error("Error bulk shipping:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to bulk ship orders. Please try again."
      );
    } finally {
      setIsBulkShipping(false);
    }
  };

  const bulkActionOptions = [
    { value: "ship_now", label: "Ship Now" },
    { value: "archive", label: "Archive Orders" },
    { value: "bulk_dimension", label: "Bulk Dimension" },
    { value: "change_pickup", label: "Change Pickup Address" },
    { value: "delete", label: "Delete Orders" },
  ];

  const handleBulkActionChange = (selectedOption) => {
    if (!selectedOption) {
      setSelectedBulkAction(null);
      return;
    }

    setSelectedBulkAction(selectedOption);
    // Reset select value after action
    setTimeout(() => {
      setSelectedBulkAction(null);
    }, 100);
  };

  const toggleDropdown = (orderId, event) => {
    event.stopPropagation();
    setOpenDropdownId(openDropdownId === orderId ? null : orderId);
  };

  const shouldOpenUpward = (element) => {
    if (!element) return false;
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const dropdownHeight = 250;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    return spaceBelow < dropdownHeight && spaceAbove > dropdownHeight;
  };

  const closeDropdown = () => {
    setOpenDropdownId(null);
  };

  const handleDelete = async (orderId) => {
    try {
      // TODO: Replace with actual delete API endpoint
      // const response = await api.delete(`/shiprocket/orders/${orderId}`);

      toast.success("Order deleted successfully");
      closeDropdown();
      fetchShipments(
        true,
        currentPage,
        rowsPerPage,
        activeTab,
        debouncedSearchTerm
      );
    } catch (error) {
      console.error("Error deleting order:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to delete order. Please try again."
      );
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      const isClickInsideActionCell = Object.values(
        actionCellRefs.current
      ).some((ref) => ref && ref.contains(event.target));

      if (!isClickInsideActionCell) {
        closeDropdown();
      }
    };

    if (openDropdownId) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdownId]);

  const handleCellClick = (shipment, field) => {
    const shipmentKey = getShipmentKey(shipment);
    const cellKey = `${shipmentKey}-${field}`;
    setEditingCell(cellKey);
    let value = "";
    if (field === "dead_weight") {
      value = shipment.shipment_weight || shipment.weight || "";
    } else if (field === "length") {
      value = shipment.shipment_length || shipment.length || "";
    } else if (field === "width") {
      value = shipment.shipment_width || shipment.width || "";
    } else if (field === "height") {
      value = shipment.shipment_height || shipment.height || "";
    } else if (field === "vol_weight") {
      value = shipment.volumetric_weight || shipment.vol_weight || "";
    }
    setTempValues((prev) => ({
      ...prev,
      [cellKey]: value,
    }));
  };

  const handleTempInputChange = (shipment, field, value) => {
    const shipmentKey = getShipmentKey(shipment);
    const cellKey = `${shipmentKey}-${field}`;
    let cleanValue = value === "" ? "" : value.replace(/[^0-9.]/g, "");
    const parts = cleanValue.split(".");
    if (parts.length > 2) {
      cleanValue = parts[0] + "." + parts.slice(1).join("");
    }
    setTempValues((prev) => ({ ...prev, [cellKey]: cleanValue }));
  };

  const handleSaveField = (shipment, field) => {
    const shipmentKey = getShipmentKey(shipment);
    const cellKey = `${shipmentKey}-${field}`;
    let tempValue = tempValues[cellKey];
    if (tempValue === undefined || tempValue === "") {
      setEditingCell(null);
      setTempValues((prev) => {
        const newTemp = { ...prev };
        delete newTemp[cellKey];
        return newTemp;
      });
      return;
    }

    const numericValue = parseFloat(tempValue) || 0;
    if (numericValue < 0) {
      toast.warning("Value cannot be negative");
      return;
    }

    const updatedShipments = shipments.map((s) => {
      const sKey = getShipmentKey(s);
      if (sKey === shipmentKey) {
        const updated = { ...s };
        if (field === "dead_weight") {
          updated.shipment_weight = numericValue.toString();
        } else if (field === "length") {
          updated.shipment_length = numericValue.toString();
        } else if (field === "width") {
          updated.shipment_width = numericValue.toString();
        } else if (field === "height") {
          updated.shipment_height = numericValue.toString();
        } else if (field === "vol_weight") {
          updated.volumetric_weight = numericValue.toString();
        }
        return updated;
      }
      return s;
    });

    setShipments(updatedShipments);
    localStorage.setItem("shipments", JSON.stringify(updatedShipments));

    setEditingCell(null);
    setTempValues((prev) => {
      const newTemp = { ...prev };
      delete newTemp[cellKey];
      return newTemp;
    });
  };

  const getCurrentValue = (shipment, field) => {
    const shipmentKey = getShipmentKey(shipment);
    const cellKey = `${shipmentKey}-${field}`;
    let value = "";
    if (field === "dead_weight") {
      value =
        tempValues[cellKey] !== undefined
          ? tempValues[cellKey]
          : shipment.shipment_weight || shipment.weight || "";
    } else if (field === "length") {
      value =
        tempValues[cellKey] !== undefined
          ? tempValues[cellKey]
          : shipment.shipment_length || shipment.length || "";
    } else if (field === "width") {
      value =
        tempValues[cellKey] !== undefined
          ? tempValues[cellKey]
          : shipment.shipment_width || shipment.width || "";
    } else if (field === "height") {
      value =
        tempValues[cellKey] !== undefined
          ? tempValues[cellKey]
          : shipment.shipment_height || shipment.height || "";
    } else if (field === "vol_weight") {
      value =
        tempValues[cellKey] !== undefined
          ? tempValues[cellKey]
          : shipment.volumetric_weight || shipment.vol_weight || "";
    }

    if (value === 0 || value === "0" || value === "") {
      return "";
    }
    return value;
  };

  const processedOrderDataColumns = [
    {
      label: "Order ID",
      accessor: "order_id",
      render: (val, row) => (
        <span className="order_id" title={val || row.orderId}>
          #{val || row.orderId || row.order_id || "N/A"}
        </span>
      ),
    },
    {
      label: "Channel ID",
      accessor: "channel_id",
      render: (val, row) => (
        <span
          className="channel_id"
          title={val || row.channelId || row.channel_id}
        >
          {val || row.channelId || row.channel_id || "N/A"}
        </span>
      ),
    },
    {
      label: "Order Date",
      accessor: "order_date",
      render: (val, row) => {
        const date =
          val || row.order_date || row.created_at || row.raw_data?.created_at;
        return (
          <span className="order_date">
            {date ? dayjs(date).format("DD MMM YYYY") : "N/A"}
          </span>
        );
      },
    },
    {
      label: "New Shipment Date",
      accessor: "shipment_date",
      render: (val, row) => {
        const date =
          val || row.shipment_date || row.shipmentDate || row.new_shipment_date;
        return (
          <span className="shipment_date">
            {date ? dayjs(date).format("DD MMM YYYY") : "N/A"}
          </span>
        );
      },
    },
    {
      label: "Customer",
      accessor: "customer",
      render: (val, row) => {
        const customerName = row.customer_name || row.customerName || "";
        const customerEmail = row.customer_emailid || row.customerEmail || "";
        const customerMobile = row.customer_mobile || row.customerMobile || "";

        return (
          <div className="customer_info">
            {customerName && (
              <span title={customerName}>
                <strong>Name:</strong> {customerName}
              </span>
            )}
            {customerEmail && (
              <span title={customerEmail}>
                <strong>Email:</strong> {customerEmail}
              </span>
            )}
            {customerMobile && (
              <span title={customerMobile}>
                <strong>Mobile:</strong> {customerMobile}
              </span>
            )}
            {!customerName && !customerEmail && !customerMobile && (
              <span>N/A</span>
            )}
          </div>
        );
      },
    },
    {
      label: "Product Weight",
      accessor: "product_weight",
      render: (val, row) => {
        const weight =
          val || row.product_weight || row.shipment_weight || row.weight || "0";
        return (
          <span className="product_weight">
            {parseFloat(weight).toFixed(2)} kg
          </span>
        );
      },
    },
    {
      label: "Amount",
      accessor: "amount",
      render: (val, row) => (
        <span className="amount">
          ₹
          {formatIndianCurrency(
            val || row.amount || row.order_amount || row.total_amount || 0
          )}
        </span>
      ),
    },
    {
      label: "Payment Method",
      accessor: "payment_method",
      render: (val, row) => {
        const paymentMethod =
          val ||
          row.payment_method ||
          row.paymentMethod ||
          row.payment_mode ||
          row.raw_data?.financial_status ||
          "N/A";
        const methodKey = paymentMethod
          ? paymentMethod.toLowerCase().replace(/\s+/g, "_")
          : "n/a";
        return (
          <span className={`status_badge status_badge--${methodKey}`}>
            {paymentMethod}
          </span>
        );
      },
    },
    {
      label: "Courier",
      accessor: "courier",
      render: (val, row) => {
        const courier =
          val || row.courier || row.courier_name || row.courierName || "N/A";
        return (
          <span className="courier" title={courier}>
            {courier}
          </span>
        );
      },
    },
    {
      label: "AWB",
      accessor: "awb",
      render: (val, row) => {
        const awb = val || row.awb || row.awb_number || row.awbNumber || "N/A";
        return (
          <span className="awb" title={awb}>
            {awb}
          </span>
        );
      },
    },
    {
      label: "Actions",
      accessor: "actions",
      render: (val, row) => {
        const isOpen = openDropdownId === row.id;
        const shouldOpenUp =
          isOpen && shouldOpenUpward(actionCellRefs.current[row.id]);

        return (
          <div
            className="action_cell"
            ref={(el) => {
              if (el) {
                actionCellRefs.current[row.id] = el;
              }
            }}
          >
            <RippleButton
              className="more_icon"
              onClick={(e) => toggleDropdown(row.id, e)}
            >
              <MoreHorizontal size={16} />
            </RippleButton>
            {isOpen && (
              <div
                className={`action_dropdown ${
                  shouldOpenUp ? "dropdown-up" : ""
                }`}
                style={{
                  zIndex: 99999,
                  position: "fixed",
                  ...(shouldOpenUp
                    ? {
                        bottom: `${
                          window.innerHeight -
                          actionCellRefs.current[
                            row.id
                          ]?.getBoundingClientRect().top +
                          10
                        }px`,
                        right: `${
                          window.innerWidth -
                          actionCellRefs.current[
                            row.id
                          ]?.getBoundingClientRect().right
                        }px`,
                      }
                    : {
                        top: `${
                          actionCellRefs.current[
                            row.id
                          ]?.getBoundingClientRect().bottom + 4
                        }px`,
                        right: `${
                          window.innerWidth -
                          actionCellRefs.current[
                            row.id
                          ]?.getBoundingClientRect().right
                        }px`,
                      }),
                }}
              >
                <div
                  className="dropdown_item delete_item"
                  onClick={() => handleDelete(row.id)}
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </div>
              </div>
            )}
          </div>
        );
      },
    },
    {
      label: "Status",
      accessor: "status",
      render: (val, row) => {
        const statusValue =
          row.status ||
          row.shipment_status ||
          row.raw_data?.financial_status ||
          "pending";
        const statusKey = statusValue
          ? statusValue.toLowerCase().replace(/\s+/g, "_")
          : "pending";
        return (
          <span className={`status_badge status_badge--${statusKey}`}>
            {statusValue || "N/A"}
          </span>
        );
      },
    },
  ];

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleRefreshClick = () => {
    setIsRefreshModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsRefreshModalOpen(false);
    setStartDate("");
    setEndDate("");
  };

  const handleSyncSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      toast.error("Please select both Start Date and End Date");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast.error("Start Date cannot be greater than End Date");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await api.post(
        "/fship/sync",
        {
          start_date: startDate,
          end_date: endDate,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data) {
        toast.success("Sync completed successfully");
        handleCloseModal();
        fetchShipments(
          true,
          currentPage,
          rowsPerPage,
          activeTab,
          debouncedSearchTerm
        );
      }
    } catch (error) {
      console.error("Error syncing:", error);
      toast.error(
        error?.response?.data?.message || "Failed to sync. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Processed Orders | BuildMart</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>Processed Orders</h1>
        </div>
        <div className="products_container">
          <div className="filter_main_container">
            <SearchBar
              placeholder="Search by Order ID, Channel ID, Customer, AWB..."
              value={searchTerm}
              onChange={setSearchTerm}
            />
          </div>
          <div className="bulk_actions">
            <Select
              options={bulkActionOptions}
              value={selectedBulkAction}
              onChange={handleBulkActionChange}
              placeholder="Select Bulk Action"
              isDisabled={selectedShipments.length === 0}
              isSearchable={false}
              className="option_select"
            />
            {selectedShipments.length > 0 && (
              <span className="selected_count">
                {selectedShipments.length} selected
              </span>
            )}
          </div>
          <DataTable
            columns={processedOrderDataColumns}
            data={paginatedNewOrdes}
            selectedRows={selectedShipments}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            isAllSelected={isAllSelected}
            isLoading={isLoading}
            loadingText="Loading processed orders..."
            noDataMessage="Processed orders not found."
            totalCount={paginationMeta?.total_count || paginationMeta?.total}
            tabs={{
              tabs: processedOrderNavTabs.map((tab) => ({
                key: tab.key,
                label: tab.label,
                count: statusCounts?.[tab.key] ?? 0,
              })),
              activeTab,
              onTabClick: handleStatusTabClick,
            }}
            pagination={{
              rowsPerPage,
              totalRows: searchTerm.trim()
                ? displayNewOrders.length
                : paginationMeta?.total ||
                  paginationMeta?.total_count ||
                  paginationMeta?.total_records ||
                  displayNewOrders.length ||
                  0,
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
      </div>

      {/* Refresh Modal */}
      <CustomModal
        isOpen={isRefreshModalOpen}
        onClose={handleCloseModal}
        title="Sync Orders"
        size="medium"
        showCloseButton={true}
        actions={[
          {
            variant: "outline",
            size: "medium",
            onClick: handleCloseModal,
            children: "Cancel",
            disabled: isSubmitting,
          },
          {
            variant: "primary",
            size: "medium",
            onClick: handleSyncSubmit,
            children: "Submit",
            loading: isSubmitting,
            disabled: isSubmitting,
          },
        ]}
        showFooter={true}
        loading={isSubmitting}
      >
        <form onSubmit={handleSyncSubmit} className="modal_form">
          <div className="form_group" style={{ marginBottom: "10px" }}>
            <Input
              type="date"
              label="Start Date"
              placeholder="dd/mm/yyyy"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required={true}
              size="large"
              disabled={isSubmitting}
            />
          </div>
          <div className="form_group">
            <Input
              type="date"
              label="End Date"
              placeholder="dd/mm/yyyy"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required={true}
              size="large"
              disabled={isSubmitting}
            />
          </div>
        </form>
      </CustomModal>
    </>
  );
};

export default MerchantProcessedOrders;
