import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";
import Select from "react-select";
import FileUpload from "../../components/FileUpload";
import { Helmet } from "react-helmet-async";
import { api } from "../../utils/axiosUtils";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import {
  formatIndianCurrency,
  parseCurrencyToNumber,
} from "../../common/common-functions";

const QCForm = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedProductIndex, setSelectedProductIndex] = useState(0);
  const [formData, setFormData] = useState({
    productCategory: "",
    subCategory: "",
    childCategory: "",
    productName: "",
    sku: "",
    gstRate: "",
    discountPercentage: "",
    finalPrice: "",
    basePrice: "",
    commodityProduct: "",
    vendorName: "",
    vendorGst: "",
    quantity: "",
    stock: "",
    brand: "",
    leadTime: "",
    quality: "",
    status: "",
    isShared: "",
    isStarred: "",
    rejectionReason: "",
    qc_image: null,
    description: "",
    hsn_code: "",
    discount_percentage: "",
    variation: null,
    variation_id: null,
  });
  // Per-product QC images keyed by product id or index
  const topRef = React.useRef(null);
  const containerRef = React.useRef(null);
  const [qcImages, setQcImages] = useState({});
  const [uploadedQc, setUploadedQc] = useState({});

  const [errors, setErrors] = useState({});
  const [parentCategories, setParentCategories] = useState([]);
  const [childCategories, setChildCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [specifications, setSpecifications] = useState([]);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      // Don't fetch if user is not authenticated
      const token = localStorage.getItem("token");
      if (!token) {
        return;
      }

      try {
        const [parentRes, childRes, subRes] = await Promise.all([
          api.get("/admin/categories"),
          api.get("/admin/child-categories"),
          api.get("/admin/sub-categories"),
        ]);

        const getData = (response) => {
          const data = response?.data?.data;
          if (Array.isArray(data)) return data;
          if (data?.data && Array.isArray(data.data)) return data.data;
          if (data?.categories && Array.isArray(data.categories))
            return data.categories;
          if (data?.parent_categories && Array.isArray(data.parent_categories))
            return data.parent_categories;
          if (data?.child_categories && Array.isArray(data.child_categories))
            return data.child_categories;
          if (data?.sub_categories && Array.isArray(data.sub_categories))
            return data.sub_categories;
          return [];
        };

        setParentCategories(getData(parentRes));
        setChildCategories(getData(childRes));
        setSubCategories(getData(subRes));
      } catch (error) {
        // Silently handle 401 errors - user might be logged out
        if (error.response?.status !== 401) {
          console.error("Error fetching categories:", error);
        }
      }
    };

    fetchCategories();
  }, []);

  // Fetch full product details
  const fetchProductDetails = useCallback(
    async (productId) => {
      if (!productId) return;

      try {
        const response = await api.get(`/vendor/products/${productId}`);
        const productData = response?.data?.data;
        if (!productData) return;
        if (productData) {
          setSpecifications(productData.product_specifications || []);

          // Map categories properly
          let categoryName = productData.category || "";
          let childCategoryName = productData.child_category || "";
          let subCategoryName = productData.sub_category || "";

          if (categoryName && parentCategories.length > 0) {
            const parentCat = parentCategories.find(
              (cat) =>
                cat.id === productData.category_id ||
                cat.name?.toLowerCase() === categoryName?.toLowerCase()
            );
            if (parentCat) {
              categoryName = parentCat.name || categoryName;
            }
          }

          if (childCategoryName && childCategories.length > 0) {
            const childCat = childCategories.find(
              (cat) =>
                cat.id === productData.child_category_id ||
                cat.name?.toLowerCase() === childCategoryName?.toLowerCase()
            );
            if (childCat) {
              childCategoryName = childCat.name || childCategoryName;
            }
          }

          if (subCategoryName && subCategories.length > 0) {
            const subCat = subCategories.find(
              (cat) =>
                cat.id === productData.sub_category_id ||
                cat.name?.toLowerCase() === subCategoryName?.toLowerCase()
            );
            if (subCat) {
              subCategoryName = subCat.name || subCategoryName;
            }
          }

          // Update form data with full product details in one go
          setFormData((prev) => ({
            ...prev,
            productName:
              productData.name ||
              productData.product_name ||
              prev.productName ||
              "",
            sku: productData.sku || productData.product_sku || prev.sku || "",
            brand:
              productData.brand_name || productData.brand || prev.brand || "",
            basePrice: productData.base_price || prev.basePrice || "",
            finalPrice: productData.final_price || prev.finalPrice || "",
            quantity:
              productData.stock_quantity ||
              productData.quantity ||
              prev.quantity ||
              "",
            stock:
              productData.stock_quantity ||
              productData.stock ||
              prev.stock ||
              "",
            gstRate: productData.gst_rate || prev.gstRate || "",
            discountPercentage:
              productData.discount_percentage || prev.discountPercentage || "",
            leadTime: productData.lead_time || prev.leadTime || "",
            description: productData.description || prev.description || "",
            hsn_code: productData.hsn_code || prev.hsn_code || "",
            discount_percentage:
              productData.discount_percentage || prev.discount_percentage || "",
            material: productData.material || prev.material || "",
            weight: productData.weight || prev.weight || "",
            finish: productData.finish || prev.finish || "",
            productCategory: categoryName || prev.productCategory || "",
            childCategory: childCategoryName || prev.childCategory || "",
            subCategory: subCategoryName || prev.subCategory || "",
            attributes: productData.attributes || prev.attributes || "",
            variants: productData.variants || prev.variants || "",
            variation: productData.variation || "",
            variation_id: productData.variation_id || null,
          }));
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
        // Fallback to order product data if API fails
      }
    },
    [parentCategories, childCategories, subCategories]
  );

  // Function to populate form data from order_item
  const populateFormFromProduct = useCallback(
    async (product) => {
      if (!product) return;

      // First populate from order product data
      setFormData((prev) => ({
        ...prev,
        productName: product.product_name || product.name || "",
        sku: product.product_sku || product.sku || "",
        brand: product.brand || product.brand_name || "",
        basePrice: product.base_price || product.unit_price || "",
        finalPrice: product.final_price || product.unit_price || "",
        quantity: product.quantity || "",
        stock: product.stock || product.stock_quantity || "",
        productCategory: product.category || "",
        subCategory: product.sub_category || "",
        childCategory: product.child_category || "",
        gstRate: product.gst_rate || "",
        discountPercentage: product.discount_percentage || "",
        commodityProduct: product.commodity_product || "",
        vendorName: product.vendor_name || "",
        vendorGst: product.vendor_gst || "",
        leadTime: product.lead_time || "",
        quality: product.quality || "",
        status: product.status || "",
        isShared: product.is_shared || "",
        isStarred: product.is_starred || "",
        rejectionReason: product.rejection_reason || "",
        variation_id: product.variation_id || null,
      }));

      // Then fetch full product details if product_id is available
      const productId = product.product_id || product.id || product.productId;
      if (productId) {
        await fetchProductDetails(productId);
      }
    },
    [fetchProductDetails]
  );

  // Fetch order data
  useEffect(() => {
    let isMounted = true;

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/vendor/orders/${orderId}`);
        const data = res?.data?.data;
        if (!isMounted) return;
        if (data) {
          if (data.order_status === "shipped") {
            return navigate(`/vendor/orders/${data.id}`);
          }
          setOrder(data);

          if (data.order_item) {
            if (Array.isArray(data.order_item) && data.order_item.length > 0) {
              await populateFormFromProduct(data.order_item[0]);
            } else if (typeof data.order_item === "object") {
              // Handle object with numeric keys (like your data structure)
              const productKeys = Object.keys(data.order_item);
              if (productKeys.length > 0) {
                // Convert object to array for easier handling
                const productsArray = productKeys.map(
                  (key) => data.order_item[key]
                );
                const updatedData = { ...data, order_item: productsArray };
                setOrder(updatedData);
                await populateFormFromProduct(productsArray[0]);
              } else {
                // Handle single product case
                await populateFormFromProduct(data.order_item);
              }
            }
          }
        } else {
          setOrder(null);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(error.response?.data?.message || "Error fetching order");
          setOrder(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => {
      isMounted = false;
    };
  }, [orderId]);

  // Handle product selection change
  const handleProductSelection = async (index) => {
    setSelectedProductIndex(index);
    setSpecifications([]);
    if (order?.order_item) {
      if (Array.isArray(order.order_item) && order.order_item[index]) {
        await populateFormFromProduct(order.order_item[index]);
      } else if (typeof order.order_item === "object") {
        // Handle object with numeric keys
        const productKeys = Object.keys(order.order_item);
        if (productKeys[index]) {
          await populateFormFromProduct(order.order_item[productKeys[index]]);
        }
      }
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  // Normalize order_item to an array
  const getProductsList = () => {
    if (!order?.order_item) return [];
    if (Array.isArray(order.order_item)) return order.order_item;
    if (typeof order.order_item === "object")
      return Object.keys(order.order_item).map((key) => order.order_item[key]);
    return [order.order_item];
  };

  const getProductKey = (product, index) => {
    return product?.id || product?.product_id || index;
  };

  // localStorage helper functions for QC submissions
  const getLocalStorageKey = () => {
    return `qc_submissions_${orderId}`;
  };

  const saveQcToLocalStorage = (productKey) => {
    try {
      const key = getLocalStorageKey();
      const existing = JSON.parse(localStorage.getItem(key) || "{}");
      existing[productKey] = true;
      localStorage.setItem(key, JSON.stringify(existing));
    } catch (error) {
      console.error("Error saving QC to localStorage:", error);
    }
  };

  const loadQcFromLocalStorage = () => {
    try {
      const key = getLocalStorageKey();
      const stored = localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error("Error loading QC from localStorage:", error);
    }
    return {};
  };

  const clearQcFromLocalStorage = () => {
    try {
      const key = getLocalStorageKey();
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Error clearing QC from localStorage:", error);
    }
  };

  const handleQcImageChange = (key, file) => {
    setQcImages((prev) => ({
      ...prev,
      [key]: file,
    }));
    setErrors((prev) => ({
      ...prev,
      qcImages: { ...(prev.qcImages || {}), [key]: "" },
    }));
  };

  // Initialize qcImages keys when order changes (non-destructive)
  useEffect(() => {
    if (!order) return;
    const products = getProductsList();
    if (products.length === 0) return;
    setQcImages((prev) => {
      const next = { ...prev };
      products.forEach((p, idx) => {
        const key = getProductKey(p, idx);
        if (!(key in next)) next[key] = null;
      });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  // Restore QC submissions from localStorage and auto-select next product
  useEffect(() => {
    if (!order) return;
    const products = getProductsList();
    if (products.length === 0) return;

    // Load QC submissions from localStorage
    const storedQc = loadQcFromLocalStorage();
    if (Object.keys(storedQc).length > 0) {
      // Restore uploadedQc state
      setUploadedQc(storedQc);

      // Find the first product that hasn't been QC'd yet
      const firstUnprocessedIndex = products.findIndex((product, index) => {
        const key = getProductKey(product, index);
        return !storedQc[key];
      });

      // If there's an unprocessed product, select it
      if (firstUnprocessedIndex !== -1) {
        setSelectedProductIndex(firstUnprocessedIndex);
        setSpecifications([]);
        // Populate form for the selected product
        const selectedProduct = products[firstUnprocessedIndex];
        if (selectedProduct) {
          populateFormFromProduct(selectedProduct);
        }
      } else {
        // All products are processed, select the last one
        const lastIndex = products.length - 1;
        setSelectedProductIndex(lastIndex);
        setSpecifications([]);
        const lastProduct = products[lastIndex];
        if (lastProduct) {
          populateFormFromProduct(lastProduct);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    // Validate selected product's QC image
    const products = getProductsList();
    const selectedProduct = products[selectedProductIndex];
    const selectedKey = selectedProduct
      ? getProductKey(selectedProduct, selectedProductIndex)
      : selectedProductIndex;
    const selectedFile = qcImages[selectedKey];
    if (!selectedFile) {
      newErrors.qcImages = {
        ...(newErrors.qcImages || {}),
        [selectedKey]: "QC Image is required",
      };
    } else if (!(selectedFile instanceof File)) {
      newErrors.qcImages = {
        ...(newErrors.qcImages || {}),
        [selectedKey]: "Please upload a valid image file",
      };
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      setSubmitting(true);
      try {
        const products = getProductsList();
        const currentProduct = products[selectedProductIndex] || null;

        if (!currentProduct) {
          toast.error("Product data not found. Please refresh and try again.");
          return;
        }

        // Get product_id - prioritize product_id over id
        const productId = currentProduct.product_id || currentProduct.id;
        if (!productId) {
          toast.error("Product ID not found. Please refresh and try again.");
          setSubmitting(false);
          return;
        }

        // Create FormData for file upload
        const formDataToSend = new FormData();
        formDataToSend.append("product_id", productId);
        formDataToSend.append("order_id", orderId);
        formDataToSend.append("buyer_id", order?.customer?.id);
        formDataToSend.append("vendor_id", order?.vendor?.id);

        // Append selected product's QC image to FormData
        const key = getProductKey(currentProduct, selectedProductIndex);
        const file = qcImages[key];
        if (file && file instanceof File) {
          formDataToSend.append(`qc_image`, file);
        } else {
          toast.error("Please upload a valid QC image before submitting.");
          setSubmitting(false);
          return;
        }

        // Debug FormData contents
        for (let pair of formDataToSend.entries()) {
        }

        const response = await api.upload(`/vendor/qc`, formDataToSend);

        if (response.data && response.data.success) {
          // Update order status to dispatched after successful QC submission
          if (currentProduct) {
            const key = getProductKey(currentProduct, selectedProductIndex);
            setUploadedQc((prev) => ({ ...prev, [key]: true }));
            // Save to localStorage
            saveQcToLocalStorage(key);
          }
          try {
            await api.put(`/vendor/orders/${orderId}/status`, {
              order_status: "shipped",
            });
          } catch (statusError) {
            toast.error(
              statusError.response?.data?.message ||
                "Error updating order status"
            );
          }

          // Clear localStorage after successful final submission
          clearQcFromLocalStorage();
          toast.success("QC Form submitted successfully!");
          navigate("/vendor/orders");
        } else {
          toast.error(response.data?.message || "Failed to submit QC form");
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Error submitting QC form"
        );
      } finally {
        setSubmitting(false);
      }
    }
  };

  // Upload current product's QC image and go to next product
  const handleNext = async () => {
    const products = getProductsList();
    const current = products[selectedProductIndex];
    if (!current) return;
    const key = getProductKey(current, selectedProductIndex);
    const alreadyUploaded = !!uploadedQc[key];
    const file = qcImages[key];

    // Validate file upload requirement (unless already uploaded)
    if (!alreadyUploaded && !file) {
      if (!validateForm()) {
        // Validation errors are already set by validateForm
        return;
      }
      if (!file || !(file instanceof File)) {
        toast.error("Please upload a valid QC image before proceeding.");
        return;
      }
    }

    // If not uploaded yet, upload now
    if (!alreadyUploaded) {
      setSubmitting(true);
      try {
        // Get product_id - prioritize product_id over id
        const productId = current.product_id || current.id;
        if (!productId) {
          toast.error("Product ID not found. Please refresh and try again.");
          setSubmitting(false);
          return;
        }

        const formDataToSend = new FormData();
        formDataToSend.append("product_id", productId);
        formDataToSend.append("order_id", orderId);
        formDataToSend.append("buyer_id", order?.customer?.id);
        formDataToSend.append("vendor_id", order?.vendor?.id);
        formDataToSend.append("qc_image", file);

        const response = await api.upload(`/vendor/qc`, formDataToSend);
        if (response.data && response.data.success) {
          setUploadedQc((prev) => ({ ...prev, [key]: true }));
          saveQcToLocalStorage(key);
          toast.success(
            `QC image uploaded for Product ${selectedProductIndex + 1}`
          );
          setQcImages({});
        } else {
          toast.error(response.data?.message || "Failed to upload QC image");
          setSubmitting(false);
          return;
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Error uploading QC image"
        );
        setSubmitting(false);
        return;
      } finally {
        setSubmitting(false);
      }
    }

    // Move to next product if available and scroll to top
    const nextIndex = selectedProductIndex + 1;
    if (nextIndex < products.length) {
      setSelectedProductIndex(nextIndex);
      populateFormFromProduct(products[nextIndex]);
      setTimeout(() => {
        if (
          containerRef &&
          containerRef.current &&
          typeof containerRef.current.scrollTo === "function"
        ) {
          containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
        } else if (
          topRef &&
          topRef.current &&
          typeof topRef.current.scrollIntoView === "function"
        ) {
          topRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest",
          });
        } else {
          try {
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (_) {
            window.scrollTo(0, 0);
          }
        }
      }, 0);
    }
  };
  const formatDateForDisplay = (isoDate) => {
    const date = new Date(isoDate);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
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
  if (loading) {
    return (
      <div className="qc-form-section" ref={containerRef}>
        <div className="page_header">
          <h1>Loading QC Form...</h1>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="qc-form-section">
        <div className="page_header">
          <h1>Order Not Found</h1>
          <RippleButton onClick={() => navigate("/vendor/orders")}>
            <ArrowLeft size={16} />
            Back to Orders
          </RippleButton>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>QC Form | BuildMart</title>
      </Helmet>
      <div className="qc-form-section">
        <div className="page_header">
          <RippleButton
            variant="ghost"
            onClick={() => navigate(`/vendor/orders/${orderId}`)}
            className="back_button"
          >
            <ArrowLeft size={18} />
            Back
          </RippleButton>
          <div className="header_info">
            <h1>QC Form - ({order?.order_number})</h1>
          </div>
        </div>

        <div className="vendor_overview_container">
          <div className="overview_grid">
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
                  <span className="info_value">
                    {order?.order_item
                      ? Array.isArray(order.order_item)
                        ? order.order_item.length
                        : typeof order.order_item === "object"
                        ? Object.keys(order.order_item).length
                        : ""
                      : ""}
                  </span>
                </div>
                <div className="info_item">
                  <span className="info_label">Buyer Code:</span>
                  <span className="info_value">
                    {order?.customer?.customer_code || "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {order?.order_item &&
          ((Array.isArray(order.order_item) && order.order_item.length > 0) ||
            (typeof order.order_item === "object" &&
              !Array.isArray(order.order_item) &&
              Object.keys(order.order_item).length > 0)) && (
            <div className="vendor_overview_container">
              <div className="overview_grid overview_grid_2">
                <div className="info_box">
                  <h3 className="box_title">Select Product for QC</h3>
                  <div className="product-selection-grid">
                    {Array.isArray(order.vendor_products)
                      ? order.vendor_products.map((product, index) => {
                          const key = getProductKey(product, index);
                          const isProcessed = !!uploadedQc[key];
                          const isSelected = selectedProductIndex === index;
                          return (
                            <div
                              key={index}
                              className={`product-selection-card ${
                                isSelected ? "selected" : ""
                              }`}
                            >
                              <div className="product-info">
                                <h4>
                                  {product.product_name ||
                                    product.name ||
                                    "Unnamed Product"}
                                </h4>
                                <p>
                                  SKU: {product.product_sku || "N/A"}{" "}
                                  {product?.variation?.sku
                                    ? `(${product?.variation?.sku})`
                                    : ""}
                                </p>
                                <p>
                                  Price : ₹
                                  {product.sub_total
                                    ? formatIndianCurrency(
                                        parseCurrencyToNumber(product.sub_total)
                                      )
                                    : "N/A"}
                                </p>
                                <p>Quantity: {product.quantity || "N/A"}</p>
                              </div>
                              <div className="selection-indicator">
                                {(isSelected || isProcessed) && (
                                  <CheckCircle size={20} />
                                )}
                              </div>
                            </div>
                          );
                        })
                      : // Handle object with numeric keys
                        Object.keys(order.vendor_products).map((key, index) => {
                          const product = order.vendor_products[key];
                          const uniqueKey = getProductKey(product, index);
                          const isProcessed = !!uploadedQc[uniqueKey];
                          const isSelected = selectedProductIndex === index;
                          return (
                            <div
                              key={key}
                              className={`product-selection-card ${
                                isSelected ? "selected" : ""
                              }`}
                              // onClick={() => handleProductSelection(index)}
                            >
                              <div className="product-info">
                                <h4>
                                  {product.product_name ||
                                    product.name ||
                                    "Unnamed Product"}
                                </h4>
                                <p>SKU: {product.product_sku || "N/A"}</p>
                                <p>
                                  Price : ₹
                                  {product.sub_total
                                    ? parseFloat(
                                        product.sub_total
                                      ).toLocaleString("en-IN")
                                    : "N/A"}
                                </p>
                                <p>Quantity: {product.quantity || "N/A"}</p>
                              </div>
                              <div className="selection-indicator">
                                {(isSelected || isProcessed) && (
                                  <CheckCircle size={20} />
                                )}
                              </div>
                            </div>
                          );
                        })}
                  </div>
                </div>
              </div>
            </div>
          )}
        <div className="vendor_overview_container">
          <div className="overview_grid overview_grid_2">
            <div className="info_box">
              <h3 className="box_title">Product Details</h3>
              <div className="info_content">
                <div className="form-group">
                  <Input
                    label="Product Name"
                    type="text"
                    variant="large"
                    name="productName"
                    className="form-control"
                    placeholder="Enter product name"
                    value={`${formData.productName}`}
                    disabled={true}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Product Category <span className="required">*</span>
                  </label>
                  <Select
                    value={
                      formData.productCategory
                        ? {
                            value: formData.productCategory,
                            label: formData.productCategory,
                          }
                        : null
                    }
                    onChange={(selectedOption) =>
                      handleInputChange(
                        "productCategory",
                        selectedOption?.value || ""
                      )
                    }
                    options={parentCategories.map((cat) => ({
                      value: cat.name || cat.id,
                      label: cat.name,
                    }))}
                    placeholder="Select Product Category"
                    isSearchable
                    isDisabled={true}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Child Category <span className="required">*</span>
                  </label>
                  <Select
                    value={
                      formData.childCategory
                        ? {
                            value: formData.childCategory,
                            label: formData.childCategory,
                          }
                        : null
                    }
                    onChange={(selectedOption) =>
                      handleInputChange(
                        "childCategory",
                        selectedOption?.value || ""
                      )
                    }
                    options={childCategories.map((cat) => ({
                      value: cat.name || cat.id,
                      label: cat.name,
                    }))}
                    placeholder="Select Child Category"
                    isSearchable
                    isDisabled={true}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Sub Category <span className="required">*</span>
                  </label>
                  <Select
                    value={
                      formData.subCategory
                        ? {
                            value: formData.subCategory,
                            label: formData.subCategory,
                          }
                        : null
                    }
                    onChange={(selectedOption) =>
                      handleInputChange(
                        "subCategory",
                        selectedOption?.value || ""
                      )
                    }
                    options={subCategories.map((cat) => ({
                      value: cat.name || cat.id,
                      label: cat.name,
                    }))}
                    placeholder="Select Sub Category"
                    isSearchable
                    isDisabled={true}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Description"
                    type="text"
                    variant="large"
                    name="description"
                    className="form-control"
                    placeholder="Product description"
                    value={
                      formData.description && formData.description.length > 25
                        ? formData.description.substring(0, 25) + "..."
                        : formData.description
                    }
                    disabled={true}
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="HSN Code"
                    type="text"
                    variant="large"
                    name="hsn_code"
                    className="form-control"
                    placeholder="HSN Code"
                    value={formData.hsn_code}
                    disabled={true}
                  />
                </div>
                {/* <div className="form-group">
                  <Input
                    label="SKU"
                    type="text"
                    variant="large"
                    name="sku"
                    className="form-control"
                    placeholder="Enter SKU"
                    value={formData.variation === null || !formData.variation?.sku ? formData.sku || "" : formData.variation.sku.replace(/^-/, "").split("-")}
                    disabled={true}
                    required
                  />
                </div> */}
                {/* <div className="form-group">
                  <Input
                    label="Base Price"
                    type="text"
                    variant="large"
                    name="basePrice"
                    className="form-control"
                    placeholder="Enter Base Price"
                    value={formData.variation === null ? Math.round(parseFloat(formData.basePrice)) : Math.round(parseFloat(formData.variation.base_price))}
                    disabled={true}
                    required
                  />
                </div> */}
                <div className="form-group">
                  <Input
                    label="SKU"
                    type="text"
                    variant="large"
                    name="SKU"
                    className="form-control"
                    placeholder="Enter SKU"
                    value={(() => {
                      // Use vendor_products if available (same as product selection cards)
                      let selectedProduct = null;
                      if (order?.vendor_products) {
                        if (Array.isArray(order.vendor_products)) {
                          selectedProduct =
                            order.vendor_products[selectedProductIndex];
                        } else if (typeof order.vendor_products === "object") {
                          const keys = Object.keys(order.vendor_products);
                          selectedProduct =
                            order.vendor_products[keys[selectedProductIndex]];
                        }
                      }

                      // Fallback to order_item if vendor_products not available
                      if (!selectedProduct) {
                        const products = getProductsList();
                        selectedProduct = products[selectedProductIndex];
                      }

                      const sku =
                        selectedProduct?.product_sku ||
                        selectedProduct?.sku ||
                        "";
                      return sku ? sku.replace(/^-+|-+$/g, "") : "";
                    })()}
                    disabled={true}
                    required
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Total Price (Inc GST)"
                    type="text"
                    variant="large"
                    name="finalPrice"
                    className="form-control"
                    placeholder="Enter Final Price"
                    value={(() => {
                      const products = getProductsList();
                      const selectedProduct = products[selectedProductIndex];
                      const price = selectedProduct?.sub_total;
                      return price
                        ? `₹ ${formatIndianCurrency(
                            parseCurrencyToNumber(price)
                          )}`
                        : "";
                    })()}
                    disabled={true}
                    required
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Quantity"
                    type="text"
                    variant="large"
                    name="quantity"
                    className="form-control"
                    placeholder="Enter Quantity"
                    value={(() => {
                      const products = getProductsList();
                      const selectedProduct = products[selectedProductIndex];
                      return (
                        selectedProduct?.quantity || formData.quantity || ""
                      );
                    })()}
                    disabled={true}
                    required
                  />
                </div>
                {/* <div className="form-group">
                  <Input
                    label="Stock"
                    type="text"
                    variant="large"
                    name="stock"
                    className="form-control"
                    placeholder="Enter Stock"
                    value={formData.variation === null ? formData.stock : formData.variation.stock}
                    disabled={true}
                    required
                  />
                </div> */}
                <div className="form-group">
                  <Input
                    label="GST Rate"
                    type="text"
                    variant="large"
                    name="gstRate"
                    className="form-control"
                    placeholder="GST Rate"
                    value={(() => {
                      const products = getProductsList();
                      const selectedProduct = products[selectedProductIndex];
                      const gstRate =
                        selectedProduct?.gst_rate || formData.gstRate;
                      return gstRate ? `${parseFloat(gstRate)}%` : "";
                    })()}
                    disabled={true}
                  />
                </div>
                {/* 
                <div className="form-group">
                  <Input
                    label="Discount Percentage"
                    type="text"
                    variant="large"
                    name="discountPercentage"
                    className="form-control"
                    placeholder="Discount Percentage"
                    value={formData.variation === null ? `${parseFloat(formData.discountPercentage)}%` : `${parseFloat(formData.variation.discount)}%`}
                    disabled={true}
                  />
                </div> */}
                <div className="form-group">
                  <Input
                    label="Dispatch Time"
                    type="text"
                    variant="large"
                    name="leadTime"
                    className="form-control"
                    placeholder="Dispatch Time"
                    value={`${formData.leadTime} ${
                      formData.leadTime === 1 ? "Day" : "Days"
                    }`}
                    disabled={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {specifications && specifications.length > 0 && (
          <div className="vendor_overview_container">
            <div className="overview_grid overview_grid_2">
              <div className="info_box">
                <h3 className="box_title">Specifications</h3>
                <div className="info_content">
                  {specifications.map((spec, index) => (
                    <div key={spec.id || index} className="form-group">
                      <Input
                        label={
                          spec.label ||
                          spec.name ||
                          `Specification ${index + 1}`
                        }
                        type="text"
                        variant="large"
                        name={`spec_${spec.id || index}`}
                        className="form-control"
                        placeholder={spec.label || spec.name || ""}
                        value={spec.value || ""}
                        disabled={true}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* {formData.variants && formData.variants.length > 0 && (
            <div className="vendor_overview_container">
              <div className="overview_grid overview_grid_2">
                <div className="info_box">
                  <div className="variant_matrix_section">
                    <h3 className="box_title">Variant Matrix</h3>
                    <div className="variant_matrix_table">
                      <table>
                        <thead>
                          <tr>
                            <th>SKU</th>
                            {formData.attributes &&
                              formData.attributes.length > 0 &&
                              formData.attributes.map((attr, index) => (
                                <th key={index}>
                                  {attr.name
                                    ? attr.name.toUpperCase()
                                    : `ATTRIBUTE ${index + 1}`}
                                </th>
                              ))}
                            <th>Base Price</th>
                            <th>GST Rate</th>
                            <th>Discount %</th>
                            <th>Final Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.variants.map((variant, index) => (
                            <tr key={variant.id || index}>
                              <td className="sku_cell">{variant.sku || ""}</td>
                              {formData.attributes && formData.attributes.map((attr, attrIndex) => {
                                const skuParts = variant.sku.split('-').filter(part => part.trim() !== '');
                                const attributeValue = skuParts[attrIndex] || '-';

                                return (
                                  <td key={attrIndex}>
                                    {attributeValue}
                                  </td>
                                );
                              })}
                              <td className="price_cell">
                                <span>
                                  {variant.base_price
                                    ? `₹${Math.round(
                                      parseFloat(variant.base_price)
                                    )}`
                                    : "-"}
                                </span>
                              </td>
                              <td>
                                <span>
                                  {variant.gst_rate
                                    ? `${parseFloat(variant.gst_rate)}%`
                                    : "-"}
                                </span>
                              </td>
                              <td>
                                <span>
                                  {variant.discount
                                    ? `${parseFloat(variant.discount)}%`
                                    : "-"}
                                </span>
                              </td>
                              <td>
                                <span>
                                  {variant.final_price
                                    ? `₹${Math.round(
                                      parseFloat(variant.final_price)
                                    )}`
                                    : "-"}
                                </span>
                              </td>
                              <td>
                                <span>
                                  {variant?.stock}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`status_badge status_badge--${(
                                    variant.status || "pending"
                                  ).toLowerCase()}`}
                                >
                                  {(variant.status || "pending")
                                    .charAt(0)
                                    .toUpperCase() +
                                    (variant.status || "pending").slice(1)}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )} */}

        <div className="vendor_overview_container">
          <div className="overview_grid overview_grid_2">
            <div ref={topRef} />
            <div className="info_box">
              <h3 className="box_title">Quality Control</h3>
              <div className="info_content">
                {(() => {
                  const products = getProductsList();
                  const product = products[selectedProductIndex];
                  if (!product) return null;
                  const key = getProductKey(product, selectedProductIndex);

                  const productLabel = `QC Image - ${formData.productName} (${
                    product.sku || formData.sku || ""
                  })`;

                  const errorForProduct = (errors.qcImages || {})[key];
                  return (
                    <div className="form-group" key={key}>
                      <FileUpload
                        required
                        label={productLabel}
                        accept="image/jpeg,image/png,image/jpg"
                        placeholder="Upload QC inspection image"
                        onFileSelect={(files) => {
                          const selFile =
                            files && files.length > 0 ? files[0] : null;
                          handleQcImageChange(key, selFile);
                        }}
                        onFileRemove={() => {
                          handleQcImageChange(key, null);
                        }}
                        files={qcImages[key] ? [qcImages[key]] : []}
                        maxSize={10}
                        variant="outlined"
                        multiple={false}
                        error={errorForProduct}
                        errorMessage={errorForProduct}
                      />
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
        <div className="vendor_overview_container">
          <div className="overview_grid overview_grid_2">
            <div className="action_buttons">
              {/* <RippleButton
                variant="outline"
                onClick={() => navigate(`/vendor/orders/${orderId}`)}
                className="cancel-button"
              >
                Cancel
              </RippleButton> */}
              {(() => {
                const products = getProductsList();
                const isLast = selectedProductIndex === products.length - 1;
                const current = products[selectedProductIndex];
                const key = current
                  ? getProductKey(current, selectedProductIndex)
                  : null;
                const hasFile = key ? !!qcImages[key] : false;
                const hasUploaded = key ? !!uploadedQc[key] : false;
                if (!isLast) {
                  return (
                    <RippleButton
                      variant="primary"
                      onClick={handleNext}
                      className="submit-button"
                      loading={submitting}
                      disabled={!hasFile && !hasUploaded}
                    >
                      Next
                    </RippleButton>
                  );
                }
                return (
                  <RippleButton
                    variant="primary"
                    onClick={handleSubmit}
                    className="submit-button"
                    loading={submitting}
                    disabled={!hasFile}
                  >
                    <CheckCircle size={16} />
                    Submit QC Form
                  </RippleButton>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QCForm;
