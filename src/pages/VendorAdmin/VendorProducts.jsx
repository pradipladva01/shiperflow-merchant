import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import image from "../../resources/images/avatar-1.png";
import RippleButton from "../../components/RippleButton";
import SearchBar from "../../components/SearchBar";
import {
  CircleX,
  Star,
  CheckCircle,
  Clock,
  XCircle,
  MoreHorizontal,
  Edit,
  Eye,
  Trash2,
  Upload,
} from "lucide-react";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import DataTable from "../../components/DataTable";
import { useSettingUpdate } from "../../utils/hooks/useSettingUpdate";
import { handleError, handleSuccess, api } from "../../utils/axiosUtils";
import { toast } from "react-toastify";
import {
  formatIndianCurrency,
  isValidSearchTerm,
} from "../../common/common-functions";
import { useDebounce } from "../../utils/hooks/useDebounce";
dayjs.extend(isBetween);

// Product status nav tabs
const productNavTabs = [
  { key: "new", label: "New" },
  { key: "booked", label: "Booked" },
  { key: "cancelled", label: "Cancelled" },
  { key: "syncError", label: "Sync Error" },
  { key: "failed", label: "Failed" },
];

const VendorProducts = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [filtersApplied, setFiltersApplied] = useState(false);
  const [deleteProductId, setDeleteProductId] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const actionCellRefs = useRef({});
  const [activeTab, setActiveTab] = useState("new");
  const [searchTerm, setSearchTerm] = useState("");

  const isActiveProduct = (product) => {
    const statusStr =
      typeof product.status === "string" ? product.status.toLowerCase() : "";
    const activeFlag = product.is_active ?? product.isActive ?? product.active;
    return (
      statusStr === "active" ||
      statusStr === "approved" ||
      activeFlag === 1 ||
      activeFlag === true
    );
  };
  // State for inline header editing
  const [editingHeader, setEditingHeader] = useState(null);
  const [headerText, setHeaderText] = useState("Base Price");
  const [tempHeaderText, setTempHeaderText] = useState("Base Price");
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [displayCategories, setDisplayCategories] = useState([]);
  const [editingCell, setEditingCell] = useState(null);
  const [cellValue, setCellValue] = useState("");
  const [tempCellValue, setTempCellValue] = useState("");
  const [products, setProducts] = useState(() => {
    const savedProducts = JSON.parse(localStorage.getItem("products") || "[]");
    return savedProducts.length > 0 ? savedProducts : [];
  });
  const [dashboardData, setDashboardData] = useState(null);
  const [showKycPopup, setShowKycPopup] = useState(false);
  const [kycIntervalId, setKycIntervalId] = useState(null);
  const [statusCounts, setStatusCounts] = useState(null);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const isFetchingRef = useRef(false);
  const { settingData, loading } = useSettingUpdate();
  const userData = settingData?.data?.user;
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchProducts = useCallback(
    async (showLoading = false, page, perPage, status, search) => {
      const searchValue =
        search !== undefined && search !== null ? search : debouncedSearchTerm;

      const cleanedSearch = searchValue?.trim();

      if (cleanedSearch && !isValidSearchTerm(cleanedSearch)) {
        setProducts([]);
        setPaginationMeta({
          current_page: 1,
          per_page: rowsPerPage,
          total: 0,
          last_page: 1,
        });
        setDashboardData(null);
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

        const params = {
          page: pageNum,
          per_page: perPageNum,
          status: statusValue === "all" ? "all" : statusValue,
          ...(cleanedSearch && { search: cleanedSearch }),
        };

        const response = await api.get("/vendor/products", {
          params,
        });

        const dashboardStats = response?.data?.dashboard_data || {};
        const rootData = response?.data?.data;
        const status_counts = response?.data?.status_counts || null;
        const pagination = response?.data?.pagination || null;

        let apiProducts = [];

        // Case 1: API returns products object with data array: { products: { data: [...] } }
        if (
          response?.data?.products &&
          Array.isArray(response?.data?.products?.data)
        ) {
          apiProducts = response?.data?.products.data;
        }
        // Case 2: API already returns a flat array
        else if (Array.isArray(rootData)) {
          apiProducts = rootData;
        }
        // Case 3: Laravel-style paginator object: { data: [...], current_page, last_page, ... }
        else if (rootData && Array.isArray(rootData.data)) {
          apiProducts = rootData.data;
        }
        // Case 4: Fallback legacy shapes
        else if (Array.isArray(response?.data?.data?.data)) {
          apiProducts = response?.data?.data?.data;
        } else if (Array.isArray(response?.data?.products)) {
          apiProducts = response?.data?.products;
        }

        // Process products to handle variant prices
        apiProducts = apiProducts.map((product) => {
          const categoryName =
            product.category && typeof product.category === "object"
              ? product.category.name
              : product.category_name || product.category || "Uncategorized";

          const subCategoryName =
            product.sub_category && typeof product.sub_category === "object"
              ? product.sub_category.name
              : product.sub_category_name || product.sub_category || "";
          // If product has variants, use first variant's key fields safely
          if (Array.isArray(product.variants) && product.variants.length > 0) {
            const firstVariant = product.variants[0];
            return {
              ...product,
              category: categoryName,
              sub_category: subCategoryName,
              base_price: firstVariant.base_price || product.base_price,
              final_price: firstVariant.final_price || product.final_price,
              gst_rate: firstVariant.gst_rate || product.gst_rate,
              stock: firstVariant.stock || product.stock,
            };
          }
          return {
            ...product,
            category: categoryName,
            sub_category: subCategoryName,
          };
        });

        setProducts(apiProducts);
        setDashboardData(dashboardStats);
        // Extract pagination from products object if available, otherwise use pagination or rootData
        const paginationData =
          response?.data?.products &&
          typeof response?.data?.products === "object" &&
          !Array.isArray(response?.data?.products)
            ? response.data.products
            : pagination || rootData;
        setPaginationMeta(paginationData);
        if (status_counts) {
          setStatusCounts(status_counts);
        }

        localStorage.setItem("products", JSON.stringify(apiProducts));
      } catch (error) {
        console.error("Error fetching products:", error);
        const savedProducts = JSON.parse(
          localStorage.getItem("products") || "[]"
        );
        setProducts(savedProducts.length > 0 ? savedProducts : []);
        setDashboardData(null);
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

  // Fetch products when pagination, rowsPerPage, activeTab, or searchTerm changes
  useEffect(() => {
    fetchProducts(
      true,
      currentPage,
      rowsPerPage,
      activeTab,
      debouncedSearchTerm
    );
  }, [currentPage, rowsPerPage, activeTab, debouncedSearchTerm, fetchProducts]);

  useEffect(() => {
    if (location.pathname === "/vendor/products/bulk-update-csv") {
      if (userData && userData.is_kyc !== 1) {
        toast.warning(
          "Please complete your KYC verification to add products. Admin will review your documents."
        );
        navigate("/vendor/products");
        return;
      }
    }
  }, [location.pathname, userData, navigate]);

  const handleStatusTabClick = (statusKey) => {
    setActiveTab(statusKey);
    setCurrentPage(1);
  };

  const searchFilter = (product) => {
    if (!searchTerm.trim()) return true;

    const searchTermLower = searchTerm.toLowerCase().trim();

    const productName = (
      product.name ||
      product.product_name ||
      ""
    ).toLowerCase();
    const productDescription = (product.description || "").toLowerCase();

    // SKU
    const productSku = (product.sku || product.sku_code || "").toLowerCase();

    const productCategory = (
      product.category ||
      product.category_name ||
      ""
    ).toLowerCase();
    const productSubCategory = (
      (typeof product.sub_category === "object" &&
        product.sub_category?.name) ||
      product.sub_category_name ||
      product.sub_category ||
      ""
    ).toLowerCase();
    const gstRate = (product.gst_rate || 0).toString();

    // Dispatch Time / Lead Time
    const leadTime = (product.lead_time || "").toString();

    // Status
    const status = (product.status || "").toLowerCase();

    // Rejection Reason
    const rejectionReason = (product.rejection_reason || "").toLowerCase();

    return (
      productName.includes(searchTermLower) ||
      productDescription.includes(searchTermLower) ||
      productSku.includes(searchTermLower) ||
      productCategory.includes(searchTermLower) ||
      productSubCategory.includes(searchTermLower) ||
      gstRate.includes(searchTermLower) ||
      leadTime.includes(searchTermLower) ||
      status.includes(searchTermLower) ||
      rejectionReason.includes(searchTermLower)
    );
  };

  // Calculate display products (similar to VendorOrder's displayOrders)
  // If search term exists, do client-side filtering and pagination
  // Otherwise, use API-paginated data directly
  const hasSearchOrFilters = searchTerm.trim() || filtersApplied;

  const displayProducts = hasSearchOrFilters
    ? (filtersApplied && filteredProducts.length > 0
        ? filteredProducts
        : products
      )
        .filter((product) => {
          if (activeTab === "all") return true;
          if (activeTab === "active") return isActiveProduct(product);
          return (
            typeof product.status === "string" &&
            product.status.toLowerCase() === activeTab
          );
        })
        .filter(searchFilter)
    : products; // Use API-paginated products directly when no search/filters

  // Pagination: Only do client-side slicing if search/filters are active
  // Otherwise, use products directly from API (already paginated)
  const paginatedProducts = hasSearchOrFilters
    ? (() => {
        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        return displayProducts.slice(startIndex, endIndex);
      })()
    : displayProducts; // Use API-paginated data directly

  const getTabCount = (tabKey) => {
    // If we have status_counts from API, use them (when no search is active)
    if (statusCounts && !searchTerm.trim()) {
      return statusCounts[tabKey] ?? 0;
    }

    // Otherwise, calculate client-side (when search is active)
    const baseForCounts = filtersApplied ? filteredProducts : products;

    // Apply search filter first
    const searchFiltered = baseForCounts.filter(searchFilter);

    if (tabKey === "all") {
      return searchFiltered.length;
    }

    if (tabKey === "active") {
      return searchFiltered.filter(isActiveProduct).length;
    }

    return searchFiltered.filter(
      (p) => typeof p.status === "string" && p.status.toLowerCase() === tabKey
    ).length;
  };

  // const applyFilters = (
  //   status = selectedStatus,
  //   category = selectedCategory,
  //   gstRate = selectedGstRate,
  //   special = selectedSpecial
  // ) => {
  //   const hasAnyFilter = status || category || gstRate || special;

  //   if (!hasAnyFilter) {
  //     setFilteredProducts([]);
  //     setFiltersApplied(false);
  //     setCurrentPage(1);
  //     return;
  //   }

  //   const result = products.filter((product) => {
  //     const matchFilterStatus = (() => {
  //       if (!status) return true;
  //       const val = status.value?.toLowerCase();
  //       if (val === "active") {
  //         return isActiveProduct(product);
  //       }
  //       return product.status && product.status.toLowerCase().includes(val);
  //     })();

  //     const matchFilterCategory =
  //       !category ||
  //       (product.category_id && product.category_id === category.value) ||
  //       (product.sub_category_id &&
  //         product.sub_category_id === category.value) ||
  //       (product.category &&
  //         product.category.toLowerCase() === category.label?.toLowerCase());

  //     const matchFilterGstRate =
  //       !gstRate ||
  //       (product.gst_rate && product.gst_rate.toString() === gstRate.value) ||
  //       (product.gstRate && product.gstRate.toString() === gstRate.value);

  //     const matchFilterSpecial = (() => {
  //       if (!special) return true;
  //       const val = special.value;
  //       if (val === "shared") {
  //         return !!(product.is_shared || product.isShared);
  //       }
  //       if (val === "trusted") {
  //         return !!(product.is_starred || product.isStarred);
  //       }
  //       if (val === "commodity") {
  //         return !!(product.is_commodity_product || product.isCommodityProduct);
  //       }
  //       if (val === "active") {
  //         // Treat active products via unified predicate
  //         return isActiveProduct(product);
  //       }
  //       if (val === "variants") {
  //         // Products having one or more variants
  //         const hasVariantsArray = Array.isArray(product.variants)
  //           ? product.variants.length > 0
  //           : false;
  //         const hasVariantsCount =
  //           typeof product.variants === "number" ? product.variants > 0 : false;
  //         return hasVariantsArray || hasVariantsCount;
  //       }
  //       return true;
  //     })();

  //     return (
  //       matchFilterStatus &&
  //       matchFilterCategory &&
  //       matchFilterGstRate &&
  //       matchFilterSpecial
  //     );
  //   });

  //   setFilteredProducts(result);
  //   setCurrentPage(1);
  //   setFiltersApplied(true);
  // };

  const handleBulkDelete = () => {
    const updatedData = products.filter(
      (product) => !selectedProducts.includes(product.id)
    );
    setProducts(updatedData);
    setSelectedProducts([]);
    setDeleteProductId(null);
  };

  const toggleDropdown = (productId, event) => {
    event.stopPropagation();
    setOpenDropdownId(openDropdownId === productId ? null : productId);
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

  const handleHeaderClick = (headerKey) => {
    if (headerKey === "basePrice") {
      setEditingHeader(headerKey);
      setTempHeaderText(headerText);
    }
  };

  const handleHeaderChange = (e) => {
    setTempHeaderText(e.target.value);
  };

  const handleHeaderSave = () => {
    setHeaderText(tempHeaderText);
    setEditingHeader(null);
  };

  const handleHeaderCancel = () => {
    setTempHeaderText(headerText);
    setEditingHeader(null);
  };

  const handleHeaderKeyPress = (e) => {
    if (e.key === "Enter") {
      handleHeaderSave();
    } else if (e.key === "Escape") {
      handleHeaderCancel();
    }
  };

  const handleCellClick = (productId, field, currentValue) => {
    if (field === "basePrice") {
      setEditingCell(`${productId}-${field}`);
      const value = currentValue || 0;
      setCellValue(value.toString());
      setTempCellValue(value.toString());
    }
  };

  const handleCellChange = (e) => {
    setTempCellValue(e.target.value);
  };

  const handleCellSave = () => {
    if (editingCell) {
      const [productId, field] = editingCell.split("-");
      const newValue = parseFloat(tempCellValue) || 0;

      // Ensure the value is valid
      if (!isNaN(newValue) && newValue >= 0) {
        const updatedProducts = products.map((product) =>
          product.id === productId ? { ...product, [field]: newValue } : product
        );

        setProducts(updatedProducts);
        localStorage.setItem("products", JSON.stringify(updatedProducts));
      }

      setEditingCell(null);
      setCellValue("");
      setTempCellValue("");
    }
  };

  const handleCellCancel = () => {
    setEditingCell(null);
    setCellValue("");
    setTempCellValue("");
  };

  const handleCellKeyPress = (e) => {
    if (e.key === "Enter") {
      handleCellSave();
    } else if (e.key === "Escape") {
      handleCellCancel();
    }
  };

  const handleEdit = (productId) => {
    navigate(`/vendor/products/edit/${productId}`);
    closeDropdown();
  };

  const handlePreview = (productId, productStatus) => {
    navigate(`/vendor/products/edit/${productId}`, {
      state: {
        preview: true,
        status: productStatus || "pending", // Default to 'pending' if not provided
        fromProductsList: true, // Flag to indicate navigation from products list
      },
    });
    closeDropdown();
  };

  const handleDelete = (productId) => {
    setDeleteProductId(productId);
    closeDropdown();
  };

  const handleAddProductClick = () => {
    if (userData && userData.is_kyc !== 1) {
      toast.warning(
        "Please complete your KYC verification to add products. Admin will review your documents."
      );
      return;
    }
    localStorage.setItem("activeTab", "Preview");
    navigate("/vendor/products/add");
  };

  const handleBulkUploadModalOpen = () => {
    if (userData && userData.is_kyc !== 1) {
      toast.warning(
        "Please complete your KYC verification to add products. Admin will review your documents."
      );
      return;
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

  const productDataColumns = [
    {
      label: "Product",
      accessor: "name",
      render: (val, row) => (
        <div className="product_name_cell">
          <div className="product_image_cell">
            <img
              src={(() => {
                const imageUrl = row?.image_url || row?.image;
                if (!imageUrl) return image;
                if (
                  imageUrl.startsWith("http://") ||
                  imageUrl.startsWith("https://")
                ) {
                  return imageUrl;
                }
                return `${imageUrl}`;
              })()}
              alt={row.name}
              onError={(e) => {
                if (e.target.src !== image) {
                  e.target.src = image;
                }
              }}
            />
          </div>
          <div className="product_details">
            <h6 title={val}>
              {val && val.length > 25 ? val.substring(0, 25) + "..." : val}
            </h6>
            <p className="product_description" title={row.description}>
              {row.description && row.description.length > 25
                ? row.description.substring(0, 25) + "..."
                : row.description}
            </p>
            <div className="product_tags">
              {row.is_starred && <Star className="star_icon" size={14} />}
              {row.is_shared && <span className="shared_badge">Shared</span>}
              {row.is_commodity_product && (
                <span className="shared_badge commodity_badge">Commodity</span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      label: "SKU",
      accessor: "sku",
      render: (val) => (
        <span className="sku_code" title={val}>
          {val && val.length > 25 ? val.substring(0, 25) + "..." : val}
        </span>
      ),
    },
    // {
    //   label: "Category",
    //   accessor: "category",
    //   render: (val, row) => (
    //     <div className="category_cell">
    //       <span className="main_category">{val}</span>
    //       <span className="sub_category">{row.sub_category}</span>
    //     </div>
    //   ),
    // },
    {
      label: "Category",
      accessor: "category",
      render: (val, row) => {
        const mainCategory =
          (typeof row.category === "object" && row.category?.name) ||
          row.category_name ||
          row.category ||
          "Uncategorized";

        const subCategory =
          (typeof row.sub_category === "object" && row.sub_category?.name) ||
          row.sub_category_name ||
          row.sub_category ||
          "";

        return (
          <div className="category_cell">
            <span className="main_category">{mainCategory}</span>
            {subCategory && <span className="sub_category">{subCategory}</span>}
          </div>
        );
      },
    },
    {
      label: "Base Price",
      accessor: "base_price",
      render: (val, row) => {
        const cellId = `${row.id}-base_price`;
        const isEditing = editingCell === cellId;
        const priceValue = val || 0;

        return (
          <div className="price_cell">
            {isEditing ? (
              <div className="cell_edit_container">
                <input
                  type="number"
                  min={0}
                  value={tempCellValue}
                  onChange={handleCellChange}
                  onKeyDown={handleCellKeyPress}
                  onBlur={handleCellSave}
                  className="cell_edit_input"
                  autoFocus
                />
              </div>
            ) : (
              <span
                className="base_price editable_cell"
                onClick={() =>
                  handleCellClick(row.id, "base_price", priceValue)
                }
              >
                ₹{parseFloat(priceValue).toLocaleString("en-IN")}
              </span>
            )}
          </div>
        );
      },
    },
    {
      label: "GST",
      accessor: "gst_rate",
      render: (val) => <span className="gst_badge">{parseFloat(val)}%</span>,
    },
    {
      label: "Final Price",
      accessor: "final_price",
      render: (val, row) => (
        <div className="final_price_cell">
          <span className="final_price">₹{formatIndianCurrency(val)}</span>
          {row.discountPercent > 0 && (
            <span className="discount_percent">{row.discountPercent}% off</span>
          )}
        </div>
      ),
    },
    {
      label: "Stock",
      accessor: "stock",
      render: (val, row) => (
        <div className="stock_cell">
          <span className="stock_count">{val}</span>
          <span className="stock_level">{row.stockLevel}</span>
        </div>
      ),
    },
    // {
    //   label: "Variants",
    //   accessor: "variants",
    //   render: (val) => (
    //     <span className="variants_count">{val > 0 ? val : "None"}</span>
    //   ),
    // },
    {
      label: "Dispatch Time",
      accessor: "lead_time",
      render: (val) => (
        <span className="dispatch_time">
          {val} {val > 1 ? "Days" : "Day"}
        </span>
      ),
    },
    {
      label: "Status",
      accessor: "status",
      render: (val, row) => {
        const statusConfig = {
          approved: { icon: CheckCircle, color: "#10b981" },
          pending: { icon: Clock, color: "#f59e0b" },
          rejected: { icon: XCircle, color: "#ef4444" },
          draft: { icon: CircleX, color: "#6b7280" },
        };

        const config = statusConfig[val] || statusConfig.pending;
        const IconComponent = config.icon;

        return (
          <span className={`status_badge status_badge--${val.toLowerCase()}`}>
            <IconComponent size={14} />
            {val}
          </span>
        );
      },
    },
    // {
    //   label: "Quality",
    //   accessor: "quality",
    //   render: (val) => (
    //     <div className="quality_cell">
    //       <div className="quality_progress">
    //         <div
    //           className="quality_bar"
    //           style={{
    //             width: `${val}%`,
    //             backgroundColor:
    //               val >= 80 ? "#10b981" : val >= 60 ? "#f59e0b" : "#ef4444",
    //           }}
    //         />
    //       </div>
    //       <span className="quality_score">{val}</span>
    //     </div>
    //   ),
    // },
    {
      label: "Rejection Reason",
      accessor: "rejection_reason",
      render: (val) => {
        return (
          <span className="rejection_reason" title={val}>
            {val && val.length > 25 ? val.substring(0, 25) + "..." : val}
          </span>
        );
      },
    },
    {
      label: "Action",
      accessor: "action",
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
                {row.status.toLowerCase() !== "pending" && (
                  <div
                    className="dropdown_item"
                    onClick={() => handleEdit(row.id)}
                  >
                    <Edit size={16} />
                    <span>Edit</span>
                  </div>
                )}
                <div
                  className="dropdown_item"
                  onClick={() => handlePreview(row.id)}
                >
                  <Eye size={16} />
                  <span>Preview</span>
                </div>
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
  ];

  const fetchCategories = async () => {
    // Don't fetch if user is not authenticated
    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.get("/admin/categories");
      const result = handleSuccess(response);

      if (result.success) {
        let data = [];
        if (Array.isArray(result.data)) {
          data = result.data;
        } else if (result.data && Array.isArray(result.data.data)) {
          data = result.data.data;
        } else if (
          result.data &&
          result.data.categories &&
          Array.isArray(result.data.categories)
        ) {
          data = result.data.categories;
        }
        const formattedCategories = data.map((category) => ({
          value: category.id,
          label: category.name || category.category_name || category.title,
        }));

        setCategories(data);
        setDisplayCategories(formattedCategories);
      } else {
      }
    } catch (error) {
      // Don't show toast for unauthenticated errors (401) - user might be logged out
      if (error.response?.status !== 401) {
        const errorResult = handleError(error);
        toast.error(errorResult.message || "Failed to fetch categories");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <>
      <Helmet>
        <title>Products | BuildMart</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>Products</h1>
          <div className="page_header_actions">
            <RippleButton
              className="bulk_upload_btn"
              variant="outline"
              onClick={handleBulkUploadModalOpen}
            >
              <Upload size={16} />
              Bulk Upload
            </RippleButton>
            <RippleButton onClick={handleAddProductClick}>
              + Add Product
            </RippleButton>
          </div>
        </div>
        <div className="products_container">
          <div className="filter_main_container">
            <SearchBar
              placeholder="Search by name, SKU, category, status..."
              value={searchTerm}
              onChange={setSearchTerm}
            />
          </div>
          <DataTable
            columns={productDataColumns}
            data={paginatedProducts}
            selectedRows={selectedProducts}
            onHeaderClick={handleHeaderClick}
            editingHeader={editingHeader}
            headerText={headerText}
            tempHeaderText={tempHeaderText}
            onHeaderChange={handleHeaderChange}
            onHeaderSave={handleHeaderSave}
            onHeaderCancel={handleHeaderCancel}
            onHeaderKeyPress={handleHeaderKeyPress}
            isLoading={isLoading}
            loadingText="Loading products..."
            noDataMessage="Products not found."
            totalCount={paginationMeta?.total_count || paginationMeta?.total}
            tabs={{
              tabs: productNavTabs.map((tab) => ({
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
                ? displayProducts.length
                : paginationMeta?.total || displayProducts.length,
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
    </>
  );
};

export default VendorProducts;
