import React, { useEffect, useState, useRef } from "react";
import avatar from "../../../resources/images/avatar-1.png";
import useSettingUpdate from "../../../utils/hooks/useSettingUpdate";
import RippleButton from "../../../components/RippleButton";
import { ChevronLeft } from "lucide-react";

const PreviewProduct = ({ formik, onBack, showBackButton = false }) => {
  const { values } = formik;
  const [deviceView, setDeviceView] = useState("desktop");
  const [imageUrl, setImageUrl] = useState(avatar); // Default to avatar
  const objectUrlRef = useRef(null); // Track object URL for cleanup
  const { settingData } = useSettingUpdate();
  const userData = settingData?.data?.user || {};
  const resolvedVendorName = userData.name || "";
  const vendorLocation = settingData?.data?.store_address?.city || "";

  useEffect(() => {
    if (values.productImages && values.productImages.length > 0) {
      const firstImage = values.productImages[0];

      // Clean up previous object URL if it exists
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      let urlToSet = null;

      if (firstImage instanceof File) {
        // New file upload: Create object URL
        urlToSet = URL.createObjectURL(firstImage);
        objectUrlRef.current = urlToSet;
      } else if (
        firstImage &&
        typeof firstImage === "object" &&
        firstImage.url
      ) {
        urlToSet = firstImage.url;
      } else if (typeof firstImage === "string") {
        // Fallback for raw string URL (if any legacy cases)
        urlToSet = firstImage;
      }

      if (urlToSet) {
        setImageUrl(urlToSet);
      } else {
        setImageUrl(avatar);
      }
    } else {
      setImageUrl(avatar);
    }

    // Cleanup function (runs on unmount or before next effect)
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [values.productImages]);

  // Calculate pricing - use base price when variants are not enabled
  let basePrice, discountPercentage, gstRate, finalPrice, stockQuantity;

  if (
    values.hasProductVariants &&
    values.variants &&
    values.variants.length > 0
  ) {
    // Use first variant's pricing only if variants are enabled and exist
    const firstVariant = values.variants[0];
    basePrice = parseFloat(firstVariant.base_price) || 0;
    discountPercentage = Math.round(parseFloat(firstVariant.discount)) || 0;
    gstRate = Math.round(parseFloat(firstVariant.gst_rate)) || 18;
    finalPrice = parseFloat(firstVariant.final_price) || 0;
    stockQuantity = (parseFloat(firstVariant.stock)) || 0;
  } else {
    // Use base pricing from Pricing & Inventory
    basePrice = parseFloat(values.basePrice) || 0;
    discountPercentage = Math.round(parseFloat(values.discountPercentage)) || 0;
    gstRate = Math.round(values.gstRate?.value) || 0;
    stockQuantity = (parseFloat(values.stockQuantity)) || 0;

    // Calculate final price with GST and discount
    const priceAfterGST = basePrice * (1 + gstRate / 100);
    finalPrice = priceAfterGST * (1 - discountPercentage / 100);
  }

  // Get size/type from specifications or variants
  const getSizeType = () => {
    if (
      values.hasProductVariants &&
      values.variants &&
      values.variants.length > 0
    ) {
      const firstVariant = values.variants[0];
      const variantAttrs = Object.values(firstVariant.attributes || {}).join(
        "-"
      );
      return variantAttrs || "";
    }
    // Try to get from specifications
    if (values.specifications && values.specifications.length > 0) {
      const sizeSpec = values.specifications.find(
        (spec) =>
          spec.label?.toLowerCase().includes("size") ||
          spec.label?.toLowerCase().includes("type")
      );
      if (sizeSpec) {
        return sizeSpec.value || "";
      }
    }
    return "";
  };

  // Sample data for preview
  const productData = {
    name: values.productName || "PopcornPass",
    sku: values.sku || "SKU-001",
    description: values.description || "wdsdsdfdsdffd",
    basePrice: basePrice,
    discountPercentage: discountPercentage,
    finalPrice: finalPrice,
    gstRate: gstRate,
    stockQuantity: stockQuantity,
    leadTime: values.leadTime || 7,
    rating: 5,
    reviews: 0,
    image: imageUrl,
    features: [
      // "Free delivery on orders above ₹500",
      // "7-day return policy",
      // "Quality assured product",
    ],
    vendorName: resolvedVendorName || "Premium Vendor",
    brandName: values.brandName || "",
    hsnCode: values.hsn_code || "",
    sizeType: getSizeType(),
    specifications: values.specifications || [],
    location: vendorLocation,
  };

  const DeviceViewToggle = () => (
    <div className="device_view_toggle">
      <button
        className={`device_btn ${deviceView === "mobile" ? "active" : ""}`}
        onClick={() => setDeviceView("mobile")}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect
            x="5"
            y="2"
            width="14"
            height="20"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line
            x1="12"
            y1="18"
            x2="12.01"
            y2="18"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
      <button
        className={`device_btn ${deviceView === "tablet" ? "active" : ""}`}
        onClick={() => setDeviceView("tablet")}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect
            x="2"
            y="3"
            width="20"
            height="14"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line
            x1="8"
            y1="21"
            x2="16"
            y2="21"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line
            x1="12"
            y1="17"
            x2="12"
            y2="21"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
      <button
        className={`device_btn ${deviceView === "desktop" ? "active" : ""}`}
        onClick={() => setDeviceView("desktop")}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect
            x="2"
            y="3"
            width="20"
            height="14"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line
            x1="8"
            y1="21"
            x2="16"
            y2="21"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line
            x1="12"
            y1="17"
            x2="12"
            y2="21"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
    </div>
  );

  const ProductCard = () => (
    <div className={`product_preview_card ${deviceView}`}>
      <div className="product_image_container">
        {productData?.image ? (
          <img
            src={productData?.image}
            alt={productData?.name}
            className="product_image"
            onError={(e) => {
              e.target.src = avatar; // Fallback on error
            }}
          />
        ) : (
          <div className="product_image_placeholder">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="8.5"
                cy="8.5"
                r="1.5"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </div>
        )}
        {productData.discountPercentage > 0 && (
          <div className="discount_badge">
            {Math.round(productData.discountPercentage)}% OFF
          </div>
        )}
      </div>

      <div className="product_info">
        <div className="product_rating">
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>
          <span className="rating_text">({productData.reviews} reviews)</span>
        </div>
        <h2 className="product_name">{productData.name}</h2>
        {productData.sizeType && (
          <div className="product_size_type">Size: {productData.sizeType}</div>
        )}
        <div className="product_sku">SKU: {productData.sku}</div>
        <div className="product_pricing">
          <div className="price_row">
            <span className="current_price">
              ₹{parseFloat(productData.finalPrice).toFixed(2)}
            </span>
            {/* {productData.discountPercentage > 0 && ( */}
            {/* <React.Fragment>
              <span className="original_price">
                ₹{productData.basePrice.toFixed(2)}
              </span>
              <span className="savings">
                You save ₹{discountAmount.toFixed(2)}
              </span>
            </React.Fragment> */}
            {/* )} */}
          </div>
          <div className="gst_info">
            Inclusive of {Math.round(parseFloat(productData.gstRate))}% GST &
            Discount Percentage{" "}
            {Math.round(parseFloat(productData.discountPercentage))}%
          </div>
        </div>
        <div className="product_description">
          <p>{productData.description}</p>
        </div>
        <div className="product_features">
          {productData.features.map((feature, index) => (
            <div key={index} className="feature_item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                {index === 0 && (
                  <path
                    d="M16 3h5v5M21 3l-7 7M8 21H3v-5M3 21l7-7"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                )}
                {index === 1 && (
                  <React.Fragment>
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <polyline
                      points="12,6 12,12 16,14"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </React.Fragment>
                )}
                {index === 2 && (
                  <path
                    d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                )}
              </svg>
              <span>{feature}</span>
            </div>
          ))}
        </div>
        <div className="product_actions">
          <button
            className="add_to_cart_btn in_stock"
            style={{
              backgroundColor: "#ED1C24",
              color: "#fff",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle
                cx="9"
                cy="21"
                r="1"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="20"
                cy="21"
                r="1"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            {"Add to Cart"}
          </button>
          <button className="wishlist_btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </button>
          <button className="share_btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle
                cx="18"
                cy="5"
                r="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="6"
                cy="12"
                r="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="18"
                cy="19"
                r="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <line
                x1="8.59"
                y1="13.51"
                x2="15.42"
                y2="17.49"
                stroke="currentColor"
                strokeWidth="2"
              />
              <line
                x1="15.41"
                y1="6.51"
                x2="8.59"
                y2="10.49"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </button>
        </div>
        <div className="product_meta">
          <div className="stock_status">
            <div className="status_dot in_stock"></div>
            <span>In Stock</span>
          </div>
          <div className="vendor_info">
            <div className="vendor_name">Sold by: {productData.vendorName}</div>
            {productData.location && (
              <div className="vendor_location">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle
                    cx="12"
                    cy="10"
                    r="3"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
                {productData.location}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="preview_product_page">
      <div className="preview_header">
        <div className="preview_header_left">
          {showBackButton && onBack && (
            <RippleButton
              type="button"
              variant="outline"
              className="back_button_preview"
              onClick={onBack}
            >
              <ChevronLeft />
              Back
            </RippleButton>
          )}
          <h1>Product Preview</h1>
        </div>
        <DeviceViewToggle />
      </div>

      <div className="preview_container">
        <ProductCard />
        <div className="device_label">
          {deviceView.charAt(0).toUpperCase() + deviceView.slice(1)} Preview
        </div>
      </div>

      {/* <SubmitProductSection /> */}
    </div>
  );
};

export default PreviewProduct;
