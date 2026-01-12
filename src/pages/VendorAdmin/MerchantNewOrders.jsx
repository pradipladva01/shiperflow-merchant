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
import SideBarDrawer from "../../components/SideBarDrawer";
import { MoreHorizontal, Trash2, Edit, X } from "lucide-react";
dayjs.extend(isBetween);

const newOrderNavTabs = [
  { key: "new", label: "New Orders" },
  { key: "booked", label: "Booked" },
  { key: "cancelled", label: "Cancelled" },
  { key: "syncError", label: "Sync Error" },
  { key: "failed", label: "Failed" },
];

const MerchantNewOrders = () => {
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedShipments, setSelectedShipments] = useState([]);
  const [activeTab, setActiveTab] = useState("new");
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
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [selectedOrderForEdit, setSelectedOrderForEdit] = useState(null);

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

        const response = await api.get("/shopify/ordertoshiper", {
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

      const selectedOrders = shipments.filter((shipment) => {
        const shipmentKey = getShipmentKey(shipment);
        return selectedShipments.includes(shipmentKey);
      });

      if (selectedOrders.length === 0) {
        toast.error("Selected orders not found");
        return;
      }

      const results = [];
      for (const order of selectedOrders) {
        try {
          // Format order date
          const orderDate =
            order.order_date || order.created_at || order.raw_data?.created_at;
          const formattedDate = orderDate
            ? dayjs(orderDate).format("YYYY-MM-DD HH:mm")
            : dayjs().format("YYYY-MM-DD HH:mm");

          // Split customer name into first and last name
          const customerName = order.customer_name || "";
          const nameParts = customerName.trim().split(/\s+/);
          const billingFirstName = nameParts[0] || "";
          const billingLastName = nameParts.slice(1).join(" ") || "";

          const orderItems = [];
          if (
            order.products &&
            Array.isArray(order.products) &&
            order.products.length > 0
          ) {
            order.products.forEach((product, index) => {
              const productSku = product.sku || product.product_sku || "";
              // If SKU is blank, set is_document to 1 (document), otherwise 0 (product)
              const isDocument = productSku === "" ? 1 : 0;

              orderItems.push({
                name: product.product_name || product.name || "Product",
                sku: productSku,
                units: product.quantity || product.units || 1,
                selling_price: parseFloat(
                  product.price ||
                    product.selling_price ||
                    product.unit_price ||
                    0
                ),
                discount: product.discount || "",
                tax: product.tax || "",
                hsn: product.hsn || product.hsn_code || 0,
                is_document: isDocument,
              });
            });
          } else {
            // Fallback to single product if products array not available
            const productSku = order.product_sku || order.sku || "";
            // If SKU is blank, set is_document to 1 (document), otherwise 0 (product)
            const isDocument = productSku === "" ? 1 : 0;

            orderItems.push({
              name: order.product_name || "Product",
              sku: productSku,
              units: order.quantity || order.units || 1,
              selling_price: parseFloat(
                order.unit_price || order.selling_price || 0
              ),
              discount: order.discount || "",
              tax: order.tax || "",
              hsn: order.hsn || order.hsn_code || 0,
              is_document: isDocument,
            });
          }

          const paymentMode =
            order.payment_mode || order.raw_data?.financial_status || "";
          const paymentMethod = paymentMode.toLowerCase().includes("paid")
            ? "Prepaid"
            : "COD";

          const payload = {
            order_id: order.order_id || order.orderId || "",
            order_date: formattedDate,
            pickup_location: order.warehouse_id || "warehouse",
            comment: order.comment || order.notes || "",
            billing_customer_name: billingFirstName,
            billing_last_name: billingLastName,
            billing_address: order.customer_address || "",
            billing_address_2:
              order.customer_address2 || order.customer_address_2 || "",
            billing_city: order.customer_city || "",
            billing_pincode:
              parseInt(order.customer_pincode || order.zip_code || 0) || 0,
            billing_state: order.landmark || "",
            billing_country: order.customer_country || "India",
            billing_email: order.customer_emailid || order.customer_email || "",
            billing_phone:
              parseInt(order.customer_mobile || order.customer_phone || 0) || 0,
            shipping_is_billing: true,
            shipping_customer_name: "",
            shipping_last_name: "",
            shipping_address: "",
            shipping_address_2: "",
            shipping_city: order.customer_city || "",
            shipping_pincode: order.customer_pincode || order.zip_code || "",
            shipping_country: "",
            shipping_state: "",
            shipping_email: "",
            shipping_phone: "",
            order_items: orderItems,
            payment_method: paymentMethod,
            shipping_charges: parseFloat(order.shipping_charges || 0) || 0,
            giftwrap_charges: parseFloat(order.giftwrap_charges || 0) || 0,
            transaction_charges:
              parseFloat(order.transaction_charges || 0) || 0,
            total_discount:
              parseFloat(order.total_discount || order.discount || 0) || 0,
            sub_total:
              parseFloat(
                order.order_amount || order.total_amount || order.sub_total || 0
              ) || 0,
            length:
              parseFloat(order.shipment_length || order.length || 10) || 10,
            breadth:
              parseFloat(order.shipment_width || order.width || 15) || 15,
            height:
              parseFloat(order.shipment_height || order.height || 20) || 20,
            weight:
              parseFloat(order.shipment_weight || order.weight || 0.5) || 0.5,
          };

          const response = await api.post(
            "/shiprocket/orders/create/custom",
            payload
          );

          if (response?.data) {
            results.push({ success: true, orderId: payload.order_id });
          } else {
            throw new Error("API response is empty");
          }
        } catch (error) {
          console.error(
            `Error shipping order ${order.order_id || order.orderId}:`,
            error
          );

          // Extract detailed error messages
          let errorMessage = "Failed to ship order";
          const errorData = error?.response?.data;

          if (errorData) {
            // Get main error message
            if (errorData.message) {
              errorMessage = errorData.message;
            }

            // Extract field-specific errors
            if (errorData.errors && typeof errorData.errors === "object") {
              const fieldErrors = [];
              Object.keys(errorData.errors).forEach((field) => {
                const fieldError = errorData.errors[field];
                if (Array.isArray(fieldError) && fieldError.length > 0) {
                  fieldErrors.push(`${field}: ${fieldError[0]}`);
                } else if (typeof fieldError === "string") {
                  fieldErrors.push(`${field}: ${fieldError}`);
                }
              });

              if (fieldErrors.length > 0) {
                errorMessage = `${errorMessage}. ${fieldErrors.join(". ")}`;
              }
            }
          }

          const orderId = order.order_id || order.orderId || "Unknown";
          toast.error(`Order ${orderId}: ${errorMessage}`, { autoClose: 5000 });

          results.push({
            success: false,
            orderId: order.order_id || order.orderId || "Unknown",
            error: errorMessage,
          });
        }
      }

      const successCount = results.filter((r) => r.success).length;
      const failCount = results.filter((r) => !r.success).length;

      if (successCount > 0) {
        toast.success(`${successCount} order(s) shipped successfully!`);
      }
      if (failCount > 0) {
        // Show summary toast with failed order details
        const failedOrders = results
          .filter((r) => !r.success)
          .map((r) => `${r.orderId}${r.error ? ` (${r.error})` : ""}`)
          .join(", ");

        toast.error(`${failCount} order(s) failed to ship: ${failedOrders}`, {
          autoClose: 7000,
        });
      }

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
    { value: "change_pickup", label: "Change Pickup Address" },
  ];

  const handleBulkActionChange = (selectedOption) => {
    if (!selectedOption) {
      setSelectedBulkAction(null);
      return;
    }

    setSelectedBulkAction(selectedOption);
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

  const handleEditOrder = async (orderRow) => {
    try {
      closeDropdown();

      if (orderRow) {
        setSelectedOrderForEdit(orderRow);
        setIsEditDrawerOpen(true);
      } else {
        toast.error("Order not found");
      }
    } catch (error) {
      console.error("Error editing order:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to edit order. Please try again."
      );
    }
  };

  const handleCloseEditDrawer = () => {
    setIsEditDrawerOpen(false);
    setSelectedOrderForEdit(null);
  };

  const handleSaveOrder = async (formData, orderData) => {
    try {
      const updatedShipments = shipments.map((s) => {
        const sKey = getShipmentKey(s);
        const orderKey = getShipmentKey(orderData);
        if (sKey === orderKey) {
          return {
            ...s,
            customer_name: formData.customerName,
            customer_mobile: formData.customerMobile,
            customer_emailid: formData.customerEmail,
            customer_address: formData.address,
            customer_address2: formData.address2,
            customer_pincode: formData.pincode,
            customer_country: formData.country,
            customer_state: formData.state,
            customer_city: formData.city,
            shipment_weight: formData.deadWeight,
            shipment_length: formData.length,
            shipment_width: formData.breadth,
            shipment_height: formData.height,
            volumetric_weight: formData.volumetricWeight,
            warehouse_id: formData.warehouseId,
          };
        }
        return s;
      });

      setShipments(updatedShipments);
      localStorage.setItem("shipments", JSON.stringify(updatedShipments));

      toast.success("Order updated successfully");
      fetchShipments(
        true,
        currentPage,
        rowsPerPage,
        activeTab,
        debouncedSearchTerm
      );
    } catch (error) {
      console.error("Error saving order:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to save order. Please try again."
      );
      throw error;
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      toast.success("Order cancelled successfully");
      closeDropdown();
      fetchShipments(
        true,
        currentPage,
        rowsPerPage,
        activeTab,
        debouncedSearchTerm
      );
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to cancel order. Please try again."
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

  const newOrderDataColumns = [
    {
      label: "Order ID",
      accessor: "order_id",
      render: (val, row) => (
        <span className="order_id" title={val || row.orderId}>
          #{val || row.orderId || "N/A"}
        </span>
      ),
    },
    {
      label: "Invoice Number",
      accessor: "invoice_number",
      render: (val, row) => (
        <span className="invoice_number" title={val || row.invoiceNumber}>
          {val || row.invoice_number || "N/A"}
        </span>
      ),
    },
    {
      label: "Order Date",
      accessor: "order_date",
      render: (val, row) => {
        const date = val || row.created_at || row.raw_data?.created_at;
        return (
          <span className="order_date">
            {date ? dayjs(date).format("DD MMM YYYY") : "N/A"}
          </span>
        );
      },
    },
    {
      label: "Product Name",
      accessor: "product_name",
      render: (val, row) => {
        const productName =
          val ||
          row.product_name ||
          (row.products && row.products[0]?.product_name) ||
          "N/A";
        return (
          <span className="product_name" title={productName}>
            {productName ? productName : "N/A"}
          </span>
        );
      },
    },
    {
      label: "Payment",
      accessor: "payment_mode",
      render: (val, row) => {
        const paymentMode =
          val || row.payment_mode || row.raw_data?.financial_status || "N/A";
        const methodKey = paymentMode
          ? paymentMode.toLowerCase().replace(/\s+/g, "_")
          : "n/a";
        return (
          <span className={`status_badge status_badge--${methodKey}`}>
            {paymentMode}
          </span>
        );
      },
    },
    {
      label: "Order Amount",
      accessor: "order_amount",
      render: (val, row) => (
        <span className="order_amount">
          ₹
          {formatIndianCurrency(
            val || row.order_amount || row.total_amount || 0
          )}
        </span>
      ),
    },
    {
      label: "Customer Info",
      accessor: "customer_info",
      render: (val, row) => {
        const customerName = row.customer_name || "";
        const customerEmail = row.customer_emailid || "";
        const customerMobile = row.customer_mobile || "";

        return (
          <div className="customer_info">
            {customerName && (
              <span title={customerName}>
                <strong>Name:</strong> {customerName}
              </span>
            )}
            <span title={customerEmail || "noreply@shiperflow.com"}>
              <strong>Email:</strong>{" "}
              {customerEmail || "noreply@shiperflow.com"}
            </span>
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
      label: "Shipping Address",
      accessor: "customer_address",
      render: (val, row) => {
        const address = val || row.customer_address || "";
        return <span className="customer_address">{address || "N/A"}</span>;
      },
    },
    {
      label: "Pincode",
      accessor: "customer_pincode",
      render: (val, row) => (
        <span className="zip_code">
          {val || row.customer_pincode || row.zip_code || "N/A"}
        </span>
      ),
    },
    {
      label: "Weight",
      accessor: "weight",
      render: (val, row) => {
        const shipmentKey = getShipmentKey(row);
        const deadWeight = row.shipment_weight || row.weight || "0";
        const length = row.shipment_length || row.length || "0";
        const width = row.shipment_width || row.width || "0";
        const height = row.shipment_height || row.height || "0";
        const volWeight = row.volumetric_weight || row.vol_weight || "0";

        return (
          <div className="weight_info">
            <div className="weight_info_item">
              <strong>Dead wt.:</strong>{" "}
              {editingCell === `${shipmentKey}-dead_weight` ? (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={getCurrentValue(row, "dead_weight")}
                  onKeyDown={(e) => {
                    if (["+", "e", "E", "-"].includes(e.key)) {
                      e.preventDefault();
                    }
                    if (e.key === "Enter") {
                      handleSaveField(row, "dead_weight");
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) =>
                    handleTempInputChange(row, "dead_weight", e.target.value)
                  }
                  onBlur={() => handleSaveField(row, "dead_weight")}
                  autoFocus
                />
              ) : (
                <span
                  className="editable_cell"
                  onClick={() => handleCellClick(row, "dead_weight")}
                >
                  {parseFloat(deadWeight).toFixed(1)} kg
                </span>
              )}
            </div>

            <div className="weight_info_item">
              {editingCell === `${shipmentKey}-length` ? (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={getCurrentValue(row, "length")}
                  onKeyDown={(e) => {
                    if (["+", "e", "E", "-"].includes(e.key)) {
                      e.preventDefault();
                    }
                    if (e.key === "Enter") {
                      handleSaveField(row, "length");
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) =>
                    handleTempInputChange(row, "length", e.target.value)
                  }
                  onBlur={() => handleSaveField(row, "length")}
                  autoFocus
                />
              ) : (
                <span
                  className="editable_cell"
                  onClick={() => handleCellClick(row, "length")}
                >
                  {parseFloat(length).toFixed(2)}
                </span>
              )}
              <span>x</span>
              {editingCell === `${shipmentKey}-width` ? (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={getCurrentValue(row, "width")}
                  onKeyDown={(e) => {
                    if (["+", "e", "E", "-"].includes(e.key)) {
                      e.preventDefault();
                    }
                    if (e.key === "Enter") {
                      handleSaveField(row, "width");
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) =>
                    handleTempInputChange(row, "width", e.target.value)
                  }
                  onBlur={() => handleSaveField(row, "width")}
                  autoFocus
                />
              ) : (
                <span
                  className="editable_cell"
                  onClick={() => handleCellClick(row, "width")}
                >
                  {parseFloat(width).toFixed(2)}
                </span>
              )}
              <span>x</span>
              {editingCell === `${shipmentKey}-height` ? (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={getCurrentValue(row, "height")}
                  onKeyDown={(e) => {
                    if (["+", "e", "E", "-"].includes(e.key)) {
                      e.preventDefault();
                    }
                    if (e.key === "Enter") {
                      handleSaveField(row, "height");
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) =>
                    handleTempInputChange(row, "height", e.target.value)
                  }
                  onBlur={() => handleSaveField(row, "height")}
                  autoFocus
                />
              ) : (
                <span
                  className="editable_cell"
                  onClick={() => handleCellClick(row, "height")}
                >
                  {parseFloat(height).toFixed(2)}
                </span>
              )}
              <span>(cm)</span>
            </div>

            {/* Volumetric Weight - Editable */}
            <div className="weight_info_item">
              <strong>Vol wt.:</strong>{" "}
              {editingCell === `${shipmentKey}-vol_weight` ? (
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={getCurrentValue(row, "vol_weight")}
                  onKeyDown={(e) => {
                    if (["+", "e", "E", "-"].includes(e.key)) {
                      e.preventDefault();
                    }
                    if (e.key === "Enter") {
                      handleSaveField(row, "vol_weight");
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) =>
                    handleTempInputChange(row, "vol_weight", e.target.value)
                  }
                  onBlur={() => handleSaveField(row, "vol_weight")}
                  autoFocus
                />
              ) : (
                <span
                  className="editable_cell"
                  onClick={() => handleCellClick(row, "vol_weight")}
                >
                  {parseFloat(volWeight).toFixed(1)} kg
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      label: "Channel Tags",
      accessor: "channel_tags",
      render: (val, row) => {
        const channelTags =
          val || row.channel_tags || row.raw_data?.channel_tags || "N/A";
        return <span className="channel_tags">{channelTags || "N/A"}</span>;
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
                  className="dropdown_item"
                  onClick={() => handleEditOrder(row)}
                >
                  <Edit size={16} />
                  <span>Edit Order</span>
                </div>
                <div
                  className="dropdown_item delete_item"
                  onClick={() => handleCancelOrder(row.id)}
                >
                  <X size={16} />
                  <span>Cancel Order</span>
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
          row.status || row.raw_data?.financial_status || "pending";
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
        <title>New Orders | BuildMart</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>New Orders</h1>
          <RippleButton onClick={handleRefreshClick}>Refresh</RippleButton>
        </div>
        <div className="products_container">
          <div className="filter_main_container">
            <SearchBar
              placeholder="Search by Order ID, Channel ID, Product Name, Customer Info..."
              value={searchTerm}
              onChange={setSearchTerm}
            />
          </div>
          <div className="bulk_actions">
            <RippleButton
              variant="primary"
              size="medium"
              onClick={handleBulkShip}
              loading={isBulkShipping}
              disabled={isBulkShipping || selectedShipments.length === 0}
            >
              Bulk Ship
            </RippleButton>
            <div className="bulk_right">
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
          </div>
          <DataTable
            columns={newOrderDataColumns}
            data={paginatedNewOrdes}
            selectedRows={selectedShipments}
            onSelectRow={handleSelectRow}
            onSelectAll={handleSelectAll}
            isAllSelected={isAllSelected}
            isLoading={isLoading}
            loadingText="Loading new orders..."
            noDataMessage="New orders not found."
            totalCount={paginationMeta?.total_count || paginationMeta?.total}
            tabs={{
              tabs: newOrderNavTabs.map((tab) => ({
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

      {/* Edit Order SideBarDrawer */}
      <SideBarDrawer
        isOpen={isEditDrawerOpen}
        onClose={handleCloseEditDrawer}
        title={`Edit Order #${
          selectedOrderForEdit?.order_id || selectedOrderForEdit?.orderId || ""
        }`}
        orderData={selectedOrderForEdit}
        onSave={handleSaveOrder}
      />
    </>
  );
};

export default MerchantNewOrders;
