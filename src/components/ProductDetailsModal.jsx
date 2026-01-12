import React, { useState, useEffect } from "react";
import { Grid, Trash2 } from "lucide-react";
import Select from "react-select";
import CustomModal from "./CustomModal";
import Input from "./Input";
import RippleButton from "./RippleButton";
import FileUpload from "./FileUpload";

const ProductDetailsModal = ({
  formik = null,
  isOpen,
  onClose,
  onSubmit,
  initialData = {},
  orderData = {},
  loading = false,
  ...props
}) => {

  const [formData, setFormData] = useState({
    productCategory: "",
    subCategory: "",
    childCategory: "",
    productDetail: "",
    attributes: [],
    checkboxOptions: [],
    images: [],
    pan_card: [],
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
  });

  const [errors, setErrors] = useState({});
  const [isFormDisabled, setIsFormDisabled] = useState(false);
  const [editingCell, setEditingCell] = useState(null);
  const [tempInputValues, setTempInputValues] = useState({});
  const [bulkEditMode, setBulkEditMode] = useState(false);
  const [variants, setVariants] = useState([]);

  // Category options
  const categoryOptions = [
    { value: "electronics", label: "Electronics" },
    { value: "clothing", label: "Clothing" },
    { value: "home", label: "Home & Garden" },
    { value: "sports", label: "Sports & Outdoors" },
    { value: "books", label: "Books" },
    { value: "beauty", label: "Beauty & Health" },
  ];

  const subCategoryOptions = [
    { value: "smartphones", label: "Smartphones" },
    { value: "laptops", label: "Laptops" },
    { value: "accessories", label: "Accessories" },
    { value: "mens", label: "Men's Clothing" },
    { value: "womens", label: "Women's Clothing" },
    { value: "kids", label: "Kids Clothing" },
  ];

  const childCategoryOptions = [
    { value: "iphone", label: "iPhone" },
    { value: "samsung", label: "Samsung" },
    { value: "macbook", label: "MacBook" },
    { value: "dell", label: "Dell" },
    { value: "headphones", label: "Headphones" },
    { value: "chargers", label: "Chargers" },
    { value: "shirts", label: "Shirts" },
    { value: "pants", label: "Pants" },
    { value: "dresses", label: "Dresses" },
    { value: "tops", label: "Tops" },
    { value: "onesies", label: "Onesies" },
    { value: "toys", label: "Toys" },
  ];

  // Dynamic attributes for variant matrix based on product data
  const [productAttributes, setProductAttributes] = useState([
    { name: "size", values: ["S", "M", "L", "XL"] },
  ]);

  // Function to map incoming category data to our option values
  const mapCategoryValue = (categoryType, incomingValue) => {
    if (!incomingValue) return "";

    const options =
      categoryType === "category"
        ? categoryOptions
        : categoryType === "subCategory"
          ? subCategoryOptions
          : childCategoryOptions;

    // Try to find exact match first
    const exactMatch = options.find(
      (option) =>
        option.value.toLowerCase() === incomingValue.toLowerCase() ||
        option.label.toLowerCase() === incomingValue.toLowerCase()
    );

    if (exactMatch) return exactMatch.value;

    // If no exact match, try partial match
    const partialMatch = options.find(
      (option) =>
        option.value.toLowerCase().includes(incomingValue.toLowerCase()) ||
        option.label.toLowerCase().includes(incomingValue.toLowerCase())
    );

    return partialMatch ? partialMatch.value : incomingValue;
  };

  // Handle input changes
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

  // Populate form with orderData when component mounts or orderData changes
  useEffect(() => {
    if (
      orderData &&
      orderData.vendor_products &&
      orderData.vendor_products.length > 0
    ) {
      const product = orderData.vendor_products[0]; // Take first product

      // Log mapped values
      const mappedCategory = mapCategoryValue("category", product.category);
      const mappedSubCategory = mapCategoryValue(
        "subCategory",
        product.sub_category
      );
      const mappedChildCategory = mapCategoryValue(
        "childCategory",
        product.child_category
      );

      setFormData((prev) => ({
        ...prev,
        // Category fields - map to our option values
        productCategory: mappedCategory,
        subCategory: mappedSubCategory,
        childCategory: mappedChildCategory,

        // Basic product info
        productName: product.product_name || "",
        sku: product.product_sku || "",
        gstRate: product.gst_rate || "",
        discountPercentage: product.discount_percentage || "",
        finalPrice: product.final_price || product.unit_price || "",
        basePrice: product.base_price || "",
        quantity: product.quantity || "",
        stock: product.stock || "",

        // Vendor info
        vendorName: orderData.vendor?.name || "",
        vendorGst: orderData.vendor?.gst_number || "",

        // Product specifications
        commodityProduct: product.is_commodity_product ? "Yes" : "No",
        brand: product.brand || "N/A",

        // Additional fields
        leadTime: product.lead_time || "",
        quality: product.quality || "",
        status: product.status || "",
        isShared: product.is_shared ? "Yes" : "No",
        isStarred: product.is_starred ? "Yes" : "No",
        rejectionReason: product.rejection_reason || "N/A",

        // Set a dummy file for document upload
        pan_card: product.product_image
          ? [{ name: product.product_image, size: 0 }]
          : [],
      }));

      // Generate variants from orderData with actual attributes
      const generatedVariants = orderData.vendor_products.map((prod, index) => {
        // Extract attributes from the product
        const productAttributes = {};
        if (prod.attributes && prod.attributes.length > 0) {
          prod.attributes.forEach((attr) => {
            productAttributes[attr.name.toLowerCase()] =
              attr.values[0] || "N/A";
          });
        }

        return {
          sku: prod.product_sku || `SKU-${index + 1}`,
          attributes: productAttributes,
          base_price: prod.base_price || prod.unit_price || 0,
          gst_rate: prod.gst_rate || 18,
          discount: prod.discount_percentage || 0,
          final_price: prod.final_price || prod.unit_price || 0,
          stock: prod.stock || prod.quantity || 0,
          barcode: prod.barcode || `BAR-${index + 1}`,
        };
      });

      setVariants(generatedVariants);

      // Update product attributes with actual product attributes
      if (product.attributes && product.attributes.length > 0) {
        const actualAttributes = product.attributes.map((attr) => ({
          name: attr.name.toLowerCase(),
          values: attr.values,
        }));
        setProductAttributes(actualAttributes);
      }
    }
  }, [orderData]);

  // Check if form is complete and disable if needed
  useEffect(() => {
    const isComplete =
      formData.productCategory &&
      formData.subCategory &&
      formData.childCategory &&
      formData.productName &&
      formData.sku &&
      formData.gstRate &&
      formData.discountPercentage &&
      formData.finalPrice &&
      formData.basePrice &&
      formData.commodityProduct &&
      formData.vendorName &&
      formData.vendorGst &&
      formData.quantity &&
      formData.stock &&
      formData.brand &&
      formData.material &&
      formData.leadTime &&
      formData.quality &&
      formData.status &&
      formData.pan_card &&
      formData.pan_card.length > 0;

    setIsFormDisabled(isComplete);
  }, [formData]);

  // Variant matrix functions
  const handleCellClick = (index, field) => {
    if (bulkEditMode) return;
    setEditingCell(`${index}-${field}`);
    setTempInputValues((prev) => ({
      ...prev,
      [`${index}-${field}`]: variants[index][field],
    }));
  };

  const handleTempInputChange = (index, field, value) => {
    setTempInputValues((prev) => ({
      ...prev,
      [`${index}-${field}`]: value,
    }));
  };

  const handleSaveField = (index, field) => {
    const value = tempInputValues[`${index}-${field}`];
    if (value !== undefined) {
      setVariants((prev) =>
        prev.map((variant, i) =>
          i === index ? { ...variant, [field]: value } : variant
        )
      );
    }
    setEditingCell(null);
    setTempInputValues((prev) => {
      const newValues = { ...prev };
      delete newValues[`${index}-${field}`];
      return newValues;
    });
  };

  const getCurrentValue = (index, field) => {
    return tempInputValues[`${index}-${field}`] !== undefined
      ? tempInputValues[`${index}-${field}`]
      : variants[index][field];
  };

  const handleDeleteVariant = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.productCategory) {
      newErrors.productCategory = "Product Category is required";
    }

    if (!formData.subCategory) {
      newErrors.subCategory = "Sub Category is required";
    }

    if (!formData.childCategory) {
      newErrors.childCategory = "Child Category is required";
    }

    if (!formData.productName.trim()) {
      newErrors.productName = "Product Name is required";
    }

    if (!formData.sku.trim()) {
      newErrors.sku = "SKU is required";
    }

    if (!formData.gstRate) {
      newErrors.gstRate = "GST Rate is required";
    }

    if (!formData.discountPercentage) {
      newErrors.discountPercentage = "Discount Percentage is required";
    }

    if (!formData.finalPrice) {
      newErrors.finalPrice = "Final Price is required";
    }

    if (!formData.basePrice) {
      newErrors.basePrice = "Base Price is required";
    }

    if (!formData.commodityProduct.trim()) {
      newErrors.commodityProduct = "Commodity Product is required";
    }

    if (!formData.vendorName.trim()) {
      newErrors.vendorName = "Vendor Name is required";
    }

    if (!formData.vendorGst.trim()) {
      newErrors.vendorGst = "Vendor GST is required";
    }

    if (!formData.quantity) {
      newErrors.quantity = "Quantity is required";
    }

    if (!formData.stock) {
      newErrors.stock = "Stock is required";
    }

    if (!formData.brand.trim()) {
      newErrors.brand = "Brand is required";
    }

    if (!formData.material.trim()) {
      newErrors.material = "Material is required";
    }

    if (!formData.leadTime) {
      newErrors.leadTime = "Dispatch Time is required";
    }

    if (!formData.quality) {
      newErrors.quality = "Quality is required";
    }

    if (!formData.status.trim()) {
      newErrors.status = "Status is required";
    }

    if (!formData.pan_card || formData.pan_card.length === 0) {
      newErrors.pan_card = "Document upload is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  // Handle modal close
  const handleClose = () => {
    setFormData({
      productCategory: "",
      subCategory: "",
      childCategory: "",
      productDetail: "",
      attributes: [],
      checkboxOptions: [],
      images: [],
      pan_card: [],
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
    });
    setErrors({});
    onClose();
  };

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={handleClose}
      title="QC Form"
      size="xlarge"
      showFooter={true}
      actions={[
        {
          variant: "outline",
          onClick: handleClose,
          children: "Cancel",
          className: "cancel_button",
        },
        {
          variant: "primary",
          onClick: handleSubmit,
          children: isFormDisabled ? "Form Complete - Submit" : "Submit",
          className: "save_button",
          loading: loading,
          disabled: !isFormDisabled,
        },
      ]}
      {...props}
    >
      <div className="product-details-form">
        {isFormDisabled && (
          <div
            className="form-complete-message"
            style={{
              background: "#d4edda",
              color: "#155724",
              padding: "12px",
              borderRadius: "4px",
              marginBottom: "16px",
              border: "1px solid #c3e6cb",
            }}
          >
            ✅ Form is complete! All required fields have been filled with order
            data.
          </div>
        )}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">
              Product Category <span className="required">*</span>
            </label>
            <Select
              value={categoryOptions.find(
                (option) => option.value === formData.productCategory
              )}
              onChange={(selectedOption) =>
                handleInputChange(
                  "productCategory",
                  selectedOption?.value || ""
                )
              }
              options={categoryOptions}
              placeholder="Select Product Category"
              isSearchable
              isDisabled={isFormDisabled}
              className="react-select-container"
              classNamePrefix="react-select"
            />
            {errors.productCategory && (
              <div className="input-error-message">{errors.productCategory}</div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">
              Sub Category <span className="required">*</span>
            </label>
            <Select
              value={subCategoryOptions.find(
                (option) => option.value === formData.subCategory
              )}
              onChange={(selectedOption) =>
                handleInputChange("subCategory", selectedOption?.value || "")
              }
              options={subCategoryOptions}
              placeholder="Select Sub Category"
              isSearchable
              isDisabled={isFormDisabled}
              className="react-select-container"
              classNamePrefix="react-select"
            />
            {errors.subCategory && (
              <div className="input-error-message">{errors.subCategory}</div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">
              Child Category <span className="required">*</span>
            </label>
            <Select
              value={childCategoryOptions.find(
                (option) => option.value === formData.childCategory
              )}
              onChange={(selectedOption) =>
                handleInputChange("childCategory", selectedOption?.value || "")
              }
              options={childCategoryOptions}
              placeholder="Select Child Category"
              isSearchable
              isDisabled={isFormDisabled}
              className="react-select-container"
              classNamePrefix="react-select"
            />
            {errors.childCategory && (
              <div className="input-error-message">{errors.childCategory}</div>
            )}
          </div>
          <div className="form-group">
            <Input
              label="Product Name"
              type="text"
              variant="large"
              name="productName"
              className="form-control"
              placeholder="Enter product name"
              onChange={(e) => handleInputChange("productName", e.target.value)}
              value={formData.productName}
              error={errors.productName}
              errorMessage={errors.productName}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="SKU"
              type="text"
              variant="large"
              name="sku"
              className="form-control"
              placeholder="Enter SKU"
              onChange={(e) => handleInputChange("sku", e.target.value)}
              value={formData.sku}
              error={errors.sku}
              errorMessage={errors.sku}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="GST rate"
              type="text"
              variant="large"
              name="gstRate"
              className="form-control"
              placeholder="Enter GST rate"
              onChange={(e) => handleInputChange("gstRate", e.target.value)}
              value={formData.gstRate}
              error={errors.gstRate}
              errorMessage={errors.gstRate}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="Discount Percentage"
              type="text"
              variant="large"
              name="discountPercentage"
              className="form-control"
              placeholder="Enter Discount Percentage"
              onChange={(e) =>
                handleInputChange("discountPercentage", e.target.value)
              }
              value={formData.discountPercentage}
              error={errors.discountPercentage}
              errorMessage={errors.discountPercentage}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="Base Price"
              type="text"
              variant="large"
              name="basePrice"
              className="form-control"
              placeholder="Enter Base Price"
              onChange={(e) => handleInputChange("basePrice", e.target.value)}
              value={formData.basePrice}
              error={errors.basePrice}
              errorMessage={errors.basePrice}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="Final Price"
              type="text"
              variant="large"
              name="finalPrice"
              className="form-control"
              placeholder="Enter Final Price"
              onChange={(e) => handleInputChange("finalPrice", e.target.value)}
              value={formData.finalPrice}
              error={errors.finalPrice}
              errorMessage={errors.finalPrice}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="Commodity Product"
              type="text"
              variant="large"
              name="commodityProduct"
              className="form-control"
              placeholder="Enter Commodity Product"
              onChange={(e) =>
                handleInputChange("commodityProduct", e.target.value)
              }
              value={formData.commodityProduct}
              error={errors.commodityProduct}
              errorMessage={errors.commodityProduct}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="Vendor Name"
              type="text"
              variant="large"
              name="vendorName"
              className="form-control"
              placeholder="Enter Vendor Name"
              onChange={(e) => handleInputChange("vendorName", e.target.value)}
              value={formData.vendorName}
              error={errors.vendorName}
              errorMessage={errors.vendorName}
              disabled={isFormDisabled}
              required
            />
          </div>
          <div className="form-group">
            <Input
              label="Vendor GST"
              type="text"
              variant="large"
              name="vendorGst"
              className="form-control"
              placeholder="Enter Vendor GST"
              onChange={(e) => handleInputChange("vendorGst", e.target.value)}
              value={formData.vendorGst}
              error={errors.vendorGst}
              errorMessage={errors.vendorGst}
              disabled={isFormDisabled}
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
              onChange={(e) => handleInputChange("quantity", e.target.value)}
              value={formData.quantity}
              error={errors.quantity}
              errorMessage={errors.quantity}
              disabled={isFormDisabled}
              required
            />
          </div>
        </div>
        <div className="variant_matrix_section">
          <div className="section_header">
            <div className="section_title">
              <Grid size={20} />
              <h3>Variant Matrix </h3>
            </div>
          </div>
          <div className="variant_matrix_table">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  {productAttributes.map((attr, index) => (
                    <th key={index}>{attr.name.toUpperCase()}</th>
                  ))}
                  <th>Base Price</th>
                  <th>GST Rate</th>
                  <th>Discount %</th>
                  <th>Final Price</th>
                  <th>Stock</th>
                  <th>Barcode</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((variant, index) => (
                  <tr
                    key={index}
                    className={bulkEditMode ? "bulk_edit_row" : ""}
                  >
                    <td className="sku_cell">{variant.sku}</td>
                    {productAttributes.map((attr, attrIndex) => (
                      <td key={attrIndex}>
                        <span className="attribute_value">
                          {variant.attributes[attr.name] || "N/A"}
                        </span>
                      </td>
                    ))}
                    <td className="price_cell">
                      {editingCell === `${index}-base_price` ? (
                        <input
                          type="number"
                          min={0}
                          className="base_price_input"
                          value={getCurrentValue(index, "base_price")}
                          onChange={(e) =>
                            handleTempInputChange(
                              index,
                              "base_price",
                              e.target.value
                            )
                          }
                          onBlur={() => handleSaveField(index, "base_price")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveField(index, "base_price");
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(index, "base_price")}
                        >
                          ₹{variant.base_price}
                        </span>
                      )}
                    </td>
                    <td>
                      {editingCell === `${index}-gst_rate` ? (
                        <select
                          className="gst_select"
                          value={getCurrentValue(index, "gst_rate")}
                          onChange={(e) =>
                            handleTempInputChange(
                              index,
                              "gst_rate",
                              parseInt(e.target.value)
                            )
                          }
                          onBlur={() => handleSaveField(index, "gst_rate")}
                          autoFocus
                        >
                          <option value={0}>0%</option>
                          <option value={5}>5%</option>
                          <option value={12}>12%</option>
                          <option value={18}>18%</option>
                          <option value={28}>28%</option>
                        </select>
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(index, "gst_rate")}
                        >
                          {variant.gst_rate}%
                        </span>
                      )}
                    </td>
                    <td>
                      {editingCell === `${index}-discount` ? (
                        <input
                          type="number"
                          min={0}
                          className="discount_input"
                          value={getCurrentValue(index, "discount")}
                          onChange={(e) =>
                            handleTempInputChange(
                              index,
                              "discount",
                              e.target.value
                            )
                          }
                          onBlur={() => handleSaveField(index, "discount")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveField(index, "discount");
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(index, "discount")}
                        >
                          {variant.discount}%
                        </span>
                      )}
                    </td>
                    <td className="final_price_cell">₹{variant.final_price}</td>
                    <td>
                      {editingCell === `${index}-stock` ? (
                        <input
                          type="number"
                          min={0}
                          className="stock_input"
                          value={getCurrentValue(index, "stock")}
                          onChange={(e) =>
                            handleTempInputChange(
                              index,
                              "stock",
                              e.target.value
                            )
                          }
                          onBlur={() => handleSaveField(index, "stock")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveField(index, "stock");
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(index, "stock")}
                        >
                          {variant.stock}
                        </span>
                      )}
                    </td>
                    <td>
                      {editingCell === `${index}-barcode` ? (
                        <input
                          type="text"
                          className="barcode_input"
                          value={getCurrentValue(index, "barcode")}
                          onChange={(e) =>
                            handleTempInputChange(
                              index,
                              "barcode",
                              e.target.value
                            )
                          }
                          onBlur={() => handleSaveField(index, "barcode")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveField(index, "barcode");
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(index, "barcode")}
                        >
                          {variant.barcode}
                        </span>
                      )}
                    </td>
                    <td>
                      <RippleButton
                        variant="danger"
                        className="delete_variant_btn"
                        onClick={() => handleDeleteVariant(index)}
                        type="button"
                      >
                        <Trash2 size={16} />
                      </RippleButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="form-group" style={{ marginTop: "16px" }}>
          <FileUpload
            required
            label="Document Upload"
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
            placeholder="Click to select documents"
            onFileSelect={(files) => {
              setFormData((prev) => ({ ...prev, pan_card: files }));
            }}
            onFileRemove={(files) => {
              setFormData((prev) => ({ ...prev, pan_card: files }));
            }}
            files={Array.isArray(formData.pan_card) ? formData.pan_card : []}
            maxSize={15}
            variant="outlined"
            multiple={false}
            error={errors.pan_card}
            errorMessage={errors.pan_card}
            disabled={isFormDisabled}
          />
        </div>
      </div>
    </CustomModal>
  );
};

export default ProductDetailsModal;
