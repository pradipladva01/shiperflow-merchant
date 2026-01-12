import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import Input from "../../../components/Input";
import RippleButton from "../../../components/RippleButton";
import Select from "react-select";
import {
  Trash2,
  Plus,
  Layers,
  Grid,
  Package,
  IndianRupee,
  Download,
  Edit3,
  Edit,
} from "lucide-react";

const gstRateOptions = [
  { value: "0", label: "0%" },
  { value: "5", label: "5%" },
  { value: "12", label: "12%" },
  { value: "18", label: "18%" },
  { value: "28", label: "28%" },
];

const ProductVariants = ({ formik }) => {
  const isEditMode = formik.values.isEditMode || false;
  const [showFilters, setShowFilters] = useState(false);
  const [variants, setVariants] = useState(formik.values.variants || []);
  const [editingCell, setEditingCell] = useState(null);
  const [tempValues, setTempValues] = useState({});
  const [bulkEditMode, setBulkEditMode] = useState(false);
  const [bulkEditValues, setBulkEditValues] = useState({
    leadTime: "",
    gst_rate: { value: "18", label: "18%" },
    discount: "",
    stock: "",
  });
  const [editingAttributeIndex, setEditingAttributeIndex] = useState(null);
  const isEditingAttribute = editingAttributeIndex !== null;

  // Sync formik.variants → local state
  useEffect(() => {
    if (formik.values.variants && Array.isArray(formik.values.variants)) {
      setVariants(formik.values.variants);
    }
  }, [formik.values.variants]);

  // === EDIT MODE: Fill attribute.values from variant.sku ===
  useEffect(() => {
    if (!isEditMode || !formik.values.variants || !formik.values.attributes)
      return;

    const updatedAttributes = [...formik.values.attributes];

    formik.values.variants.forEach((variant) => {
      if (!variant.sku) return;
      const skuParts = variant.sku.replace(/^-/, "").split("-"); // "-Red-S" → ["Red", "S"]

      // Match SKU parts with attribute order
      skuParts.forEach((part, idx) => {
        if (
          updatedAttributes[idx] &&
          !updatedAttributes[idx].values.includes(part)
        ) {
          updatedAttributes[idx].values.push(part);
        }
      });
    });

    // Only update if values were missing
    const hasEmptyValues = updatedAttributes.some(
      (attr) => attr.values.length === 0
    );
    if (hasEmptyValues) {
      formik.setFieldValue("attributes", updatedAttributes);
    }
  }, [isEditMode, formik.values.variants, formik]);

  // === CREATE MODE: Generate variants from attributes ===
  const generateVariants = useCallback(() => {
    if (isEditMode) return []; // Don't regenerate in edit mode

    const attributes = formik.values.attributes || [];
    if (attributes.length === 0) return [];

    // Filter out attributes with no values
    const validAttributes = attributes.filter(
      (attr) => attr && Array.isArray(attr.values) && attr.values.length > 0
    );

    if (validAttributes.length === 0) return [];

    const generateCartesianProduct = (arrays) => {
      if (arrays.length === 0) return [[]];
      if (arrays.length === 1) return arrays[0].map((item) => [item]);

      const result = [];
      const firstArray = arrays[0];
      const restArrays = arrays.slice(1);
      const restProduct = generateCartesianProduct(restArrays);

      firstArray.forEach((firstItem) => {
        restProduct.forEach((restItem) => {
          result.push([firstItem, ...restItem]);
        });
      });
      return result;
    };

    const attributeValues = validAttributes.map((attr) =>
      Array.isArray(attr.values) ? attr.values : []
    );
    const combinations = generateCartesianProduct(attributeValues);

    const base_price = formik.values.basePrice || 0;
    const gst_rate = parseInt(formik.values?.gstRate?.value) || 0;
    const discount = parseInt(formik.values?.discountPercentage) || 0;
    const existingVariants = Array.isArray(formik.values.variants)
      ? formik.values.variants
      : [];
    const variantMap = existingVariants.reduce((acc, variant) => {
      if (variant?.sku) acc[variant.sku] = variant;
      return acc;
    }, {});

    return combinations.map((combination, index) => {
      const sku = `-${combination.join("-")}`;
      const existing = variantMap[sku];

      if (existing) {
        const updatedAttributes = { ...(existing.attributes || {}) };
        combination.forEach((value, idx) => {
          if (validAttributes[idx]) {
            updatedAttributes[validAttributes[idx].name] = value;
          }
        });
        return {
          ...existing,
          sku,
          attributes: updatedAttributes,
        };
      }

      const discountedPrice = base_price - (base_price * discount) / 100;
      const final_price = discountedPrice + (discountedPrice * gst_rate) / 100;

      const variant = {
        id: `variant-${Date.now()}-${index}`, // Generate unique ID
        sku,
        attributes: {},
        base_price,
        gst_rate,
        discount,
        final_price: Math.round(final_price),
        stock: formik.values.stockQuantity || 50,
      };

      // Map combination values to attribute names
      combination.forEach((value, idx) => {
        if (validAttributes[idx]) {
          variant.attributes[validAttributes[idx].name] = value;
        }
      });

      return variant;
    });
  }, [
    isEditMode,
    formik.values.attributes,
    formik.values.basePrice,
    formik.values.gstRate,
    formik.values.discountPercentage,
    formik.values.stockQuantity,
  ]);

  // === Regenerate variants when attributes change (CREATE MODE ONLY) ===
  useEffect(() => {
    if (isEditMode) return;

    const newVariants = generateVariants();
    if (newVariants.length > 0) {
      setVariants(newVariants);
      formik.setFieldValue("variants", newVariants);
    } else if (formik.values.attributes?.length > 0) {
      formik.setFieldValue("variants", []);
    }
  }, [generateVariants, isEditMode]);

  // === CREATE MODE: Sync Pricing fields to all variants ===
  useEffect(() => {
    if (isEditMode) return; // Don't sync in edit mode

    const gst_rate = parseInt(formik.values?.gstRate?.value) || 0;
    const discount = parseInt(formik.values?.discountPercentage) || 0;
    const base_price = formik.values.basePrice || 0;

    if (variants.length === 0) return;

    const updatedVariants = variants.map((variant) => ({
      ...variant,
      base_price,
      gst_rate,
      discount,
      final_price: calculatefinal_price(base_price, discount, gst_rate),
    }));

    setVariants(updatedVariants);
    formik.setFieldValue("variants", updatedVariants);
  }, [
    formik.values.gstRate,
    formik.values.discountPercentage,
    formik.values.basePrice,
    isEditMode,
  ]);
  // Add this effect to handle edit mode initialization
  useEffect(() => {
    if (isEditMode && formik.values.variants) {
      // Ensure each variant has an attributes object
      const updatedVariants = formik.values.variants.map((variant) => ({
        ...variant,
        attributes: variant.attributes || {},
      }));

      if (
        JSON.stringify(updatedVariants) !==
        JSON.stringify(formik.values.variants)
      ) {
        formik.setFieldValue("variants", updatedVariants);
      }
    }
  }, [isEditMode, formik.values.variants]);
  const calculatefinal_price = (base_price, discount, gst_rate) => {
    const discountedPrice = base_price - (base_price * discount) / 100;
    const final_price = discountedPrice + (discountedPrice * gst_rate) / 100;
    return parseFloat(final_price.toFixed(2));
  };

  const calculateMetrics = () => {
    const attributes = formik.values.attributes || [];
    const attributeCount = attributes.length;

    let variantCount = 1;
    if (attributes.length > 0) {
      attributes.forEach((attr) => {
        if (attr.values && attr.values.length > 0) {
          variantCount *= attr.values.length;
        }
      });
    } else {
      variantCount = 0;
    }

    const totalStock =
      variants.length > 0
        ? variants.reduce((sum, variant) => sum + (variant.stock || 0), 0)
        : variantCount * 100;

    const avgPrice =
      variants.length > 0 && variants.some((v) => v.final_price > 0)
        ? Math.round(
          variants.reduce((sum, variant) => sum + variant.final_price, 0) /
          variants.length
        )
        : formik.values.basePrice || 0;

    return {
      attributes: attributeCount,
      variants: variantCount,
      totalStock,
      avgPrice,
    };
  };

  const metrics = calculateMetrics();

  const handleFieldUpdate = (variantIndex, field, value) => {
    const updatedVariants = [...variants];
    updatedVariants[variantIndex][field] = value;

    if (["base_price", "discount", "gst_rate"].includes(field)) {
      const base_price =
        field === "base_price"
          ? value
          : updatedVariants[variantIndex].base_price;
      const discount =
        field === "discount" ? value : updatedVariants[variantIndex].discount;
      const gst_rate =
        field === "gst_rate" ? value : updatedVariants[variantIndex].gst_rate;

      updatedVariants[variantIndex].final_price = calculatefinal_price(
        base_price,
        discount,
        gst_rate
      );
    }

    setVariants(updatedVariants);
    formik.setFieldValue("variants", updatedVariants);
    setEditingCell(null);
  };

  const handleTempInputChange = (variantIndex, field, value) => {
    const cellKey = `${variantIndex}-${field}`;
    let cleanValue = value;

    // Remove any '+' characters from the input value for number fields
    if (["base_price", "gst_rate", "discount", "stock"].includes(field)) {
      cleanValue = String(value).replace(/\+/g, "");
    }

    if (field === "stock") {
      const numericValue = parseInt(cleanValue) || 0;
      if (cleanValue !== "" && numericValue < 50) {
        toast.warning("Minimum stock value is 50");
      }
    } else if (field === "discount" && cleanValue !== "") {
      const numericValue = parseFloat(cleanValue);
      if (numericValue > 100) {
        toast.warning("Discount cannot be more than 100%");
        // Limit the value to 100 if user types more
        cleanValue = "100";
      }
    }
    setTempValues((prev) => ({ ...prev, [cellKey]: cleanValue }));
  };

  const handleSaveField = (variantIndex, field) => {
    const cellKey = `${variantIndex}-${field}`;
    const tempValue = tempValues[cellKey];
    if (tempValue === undefined) return;

    let finalValue = tempValue;
    if (field === "base_price") finalValue = parseFloat(tempValue) || 0;
    else if (["gst_rate", "discount"].includes(field))
      finalValue = parseInt(tempValue) || 0;
    else if (field === "stock") {
      const stockValue = parseInt(tempValue) || 0;
      finalValue = stockValue < 50 ? 50 : stockValue;
      if (stockValue < 50) toast.warning("Stock set to minimum 50");
    }

    handleFieldUpdate(variantIndex, field, finalValue);
    setTempValues((prev) => {
      const newTemp = { ...prev };
      delete newTemp[cellKey];
      return newTemp;
    });
  };

  const handleCellClick = (variantIndex, field) => {
    const cellKey = `${variantIndex}-${field}`;
    setEditingCell(cellKey);
    setTempValues((prev) => ({
      ...prev,
      [cellKey]: variants[variantIndex][field],
    }));
  };

  const getCurrentValue = (variantIndex, field) => {
    const cellKey = `${variantIndex}-${field}`;
    const value =
      tempValues[cellKey] !== undefined
        ? tempValues[cellKey]
        : variants[variantIndex][field];

    if (value === 0 || value === "0" || value === "") {
      return "";
    }
    return value;
  };

  const resetAttributeForm = () => {
    setEditingAttributeIndex(null);
    formik.setFieldValue("attributeName", "");
    formik.setFieldValue("attributeValues", "");
    formik.setFieldError("attributeName", undefined);
    formik.setFieldError("attributeValues", undefined);
    formik.setFieldTouched("attributeName", false);
    formik.setFieldTouched("attributeValues", false);
  };

  const handleSaveAttribute = () => {
    const { attributeName, attributeValues } = formik.values;

    let hasError = false;
    if (!attributeName?.trim()) {
      formik.setFieldTouched("attributeName", true, false);
      formik.setFieldError("attributeName", "Attribute name is required");
      hasError = true;
    }
    if (!attributeValues?.trim()) {
      formik.setFieldTouched("attributeValues", true, false);
      formik.setFieldError("attributeValues", "Attribute value is required");
      hasError = true;
    }
    if (hasError) return;

    const existing = formik.values.attributes?.find(
      (a, idx) =>
        idx !== editingAttributeIndex &&
        a?.name?.toLowerCase() === attributeName?.toLowerCase()
    );
    if (existing)
      return formik.setFieldError("attributeName", "Already exists");

    const values = attributeValues
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
    if (values.length === 0)
      return formik.setFieldError("attributeValues", "Add at least one value");

    const newAttribute = { name: attributeName.trim(), values };
    let updatedAttributes = [...(formik.values.attributes || [])];
    let updatedVariants = formik.values.variants || [];
    let variantsUpdated = false;

    if (isEditingAttribute) {
      const previousAttribute = updatedAttributes[editingAttributeIndex];
      updatedAttributes[editingAttributeIndex] = newAttribute;

      // Update variants attribute key if renamed
      if (
        previousAttribute?.name &&
        previousAttribute.name !== newAttribute.name &&
        updatedVariants.length > 0
      ) {
        variantsUpdated = true;
        updatedVariants = updatedVariants.map((variant) => {
          const updatedVariantAttributes = { ...(variant.attributes || {}) };
          if (previousAttribute.name in updatedVariantAttributes) {
            const value = updatedVariantAttributes[previousAttribute.name];
            delete updatedVariantAttributes[previousAttribute.name];
            updatedVariantAttributes[newAttribute.name] = value;
          }
          return { ...variant, attributes: updatedVariantAttributes };
        });
      }
      toast.success(`Attribute "${attributeName.trim()}" updated!`);
    } else {
      updatedAttributes = [...updatedAttributes, newAttribute];

      // === AUTO-GENERATE VARIANTS IF NONE EXIST ===
      if (updatedVariants.length === 0) {
        variantsUpdated = true;
        updatedVariants = values.map((value, index) => ({
          id: `variant-${Date.now()}-${index}`,
          sku: `-${value}`,
          attributes: { [newAttribute.name]: value },
          base_price: formik.values.basePrice || 0,
          gst_rate: parseInt(formik.values.gstRate?.value) || 18,
          discount: parseInt(formik.values.discountPercentage) || 0,
          final_price: calculatefinal_price(
            formik.values.basePrice || 0,
            parseInt(formik.values.discountPercentage) || 0,
            parseInt(formik.values.gstRate?.value) || 18
          ),
          stock: formik.values.stockQuantity || 50,
        }));
      }
      toast.success(`Attribute "${attributeName.trim()}" added!`);
    }

    formik.setFieldValue("attributes", updatedAttributes);

    if (variantsUpdated) {
      setVariants(updatedVariants);
      formik.setFieldValue("variants", updatedVariants);
    }

    resetAttributeForm();
  };

  const handleEditAttribute = (index) => {
    const attribute = formik.values.attributes[index];
    if (!attribute) return;
    setEditingAttributeIndex(index);
    formik.setFieldValue("attributeName", attribute.name);
    formik.setFieldValue("attributeValues", attribute.values.join(", "));
    formik.setFieldError("attributeName", undefined);
    formik.setFieldError("attributeValues", undefined);
  };

  const handleCancelAttributeEdit = () => {
    resetAttributeForm();
    toast.info("Attribute edit canceled");
  };

  const handleDeleteAttribute = (index) => {
    const attr = formik.values.attributes[index];
    formik.setFieldValue(
      "attributes",
      formik.values.attributes.filter((_, i) => i !== index)
    );
    formik.setFieldValue("variants", []);
    if (editingAttributeIndex === index) {
      resetAttributeForm();
    } else if (
      editingAttributeIndex !== null &&
      index < editingAttributeIndex
    ) {
      // Adjust editing index if a preceding attribute was removed
      setEditingAttributeIndex((prev) => (prev !== null ? prev - 1 : prev));
    }
    toast.success(`Attribute "${attr.name}" deleted`);
  };
  const toggleFilters = () => {
    const newState = !showFilters;
    setShowFilters(newState);
    setBulkEditMode(newState);
    if (!newState) clearBulkEdit();
  };

  const handleBulkEditChange = (field, value) => {
    setBulkEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const applyBulkEdit = () => {
    const updated = variants.map((v) => {
      const updatedV = { ...v };
      if (bulkEditValues.leadTime !== "")
        formik.setFieldValue("leadTime", bulkEditValues.leadTime);
      if (bulkEditValues.gst_rate?.value)
        updatedV.gst_rate = parseInt(bulkEditValues.gst_rate.value);
      if (bulkEditValues.discount !== "")
        updatedV.discount = parseInt(bulkEditValues.discount) || 0;
      if (bulkEditValues.stock !== "")
        updatedV.stock = parseInt(bulkEditValues.stock) || 0;
      updatedV.final_price = calculatefinal_price(
        updatedV.base_price,
        updatedV.discount,
        updatedV.gst_rate
      );
      return updatedV;
    });
    setVariants(updated);
    formik.setFieldValue("variants", updated);
    toast.success("Bulk edit applied!");
  };

  const clearBulkEdit = () => {
    setBulkEditValues({
      leadTime: "",
      gst_rate: { value: "18", label: "18%" },
      discount: "",
      stock: "",
    });
  };

  const handleDeleteVariant = (index) => {
    const updated = variants.filter((_, i) => i !== index);
    setVariants(updated);
    formik.setFieldValue("variants", updated);
    toast.info("Variant deleted");
  };
  // Add this effect to handle initial load in edit mode
  useEffect(() => {
    if (
      isEditMode &&
      formik.values.hasVariant &&
      formik.values.attributes?.length > 0
    ) {
      // If we have attributes but no variants, generate initial variants
      if (!formik.values.variants?.length) {
        const firstAttribute = formik.values.attributes[0];
        if (firstAttribute?.values?.length) {
          const initialVariants = firstAttribute.values.map((value, index) => ({
            id: `variant-${Date.now()}-${index}`,
            sku: `-${value}`,
            attributes: {
              [firstAttribute.name]: value,
            },
            base_price: formik.values.basePrice || 0,
            gst_rate: formik.values.gstRate?.value
              ? parseInt(formik.values.gstRate.value)
              : 18,
            discount: 0,
            final_price: formik.values.basePrice || 0,
            stock: 50,
          }));
          formik.setFieldValue("variants", initialVariants);
        }
      }
    }
  }, [isEditMode, formik.values.hasVariant, formik.values.attributes]);

  return (
    <div className="product_variants_container">
      {/* Summary Cards */}
      <div className="variants_summary_section">
        <div className="section_header">
          <div className="section_title">
            <Layers size={20} />
            <h3>Product Variants</h3>
          </div>
        </div>
        <div className="metrics_grid">
          <div className="metric_card">
            <div className="metric_icon blue">
              <Layers size={20} />
            </div>
            <div className="metric_content">
              <div className="metric_value">{metrics.attributes || 0}</div>
              <div className="metric_label">Attributes</div>
            </div>
          </div>
          <div className="metric_card">
            <div className="metric_icon green">
              <Grid size={20} />
            </div>
            <div className="metric_content">
              <div className="metric_value">{metrics.variants || 0}</div>
              <div className="metric_label">Variants</div>
            </div>
          </div>
          <div className="metric_card">
            <div className="metric_icon purple">
              <Package size={20} />
            </div>
            <div className="metric_content">
              <div className="metric_value">{metrics.totalStock || 0}</div>
              <div className="metric_label">Total Stock</div>
            </div>
          </div>
        </div>
      </div>

      {/* Manage Attributes */}
      <div className="manage_attributes_section">
        <div className="section_header">
          <div className="section_title">
            <Grid size={20} />
            <h3>Manage Attributes</h3>
          </div>
        </div>
        <div className="attributes_form">
          <div className="attributes_form">
            <div
              className="attribute_form_row"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr auto",
                gap: "16px",
                alignItems: "flex-start",
              }}
            >
              <div className="input_group">
                <Input
                  label="Attribute Name"
                  name="attributeName"
                  size="large"
                  placeholder="e.g., Size, Color"
                  value={formik.values.attributeName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.attributeName && formik.errors.attributeName
                  }
                  errorMessage={formik.errors.attributeName}
                  required
                />
              </div>

              <div className="input_group">
                <Input
                  required
                  label="Values (comma-separated)"
                  name="attributeValues"
                  size="large"
                  placeholder="e.g., S, M, L, XL"
                  value={formik.values.attributeValues}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.attributeValues &&
                    formik.errors.attributeValues
                  }
                  errorMessage={formik.errors.attributeValues}
                />
              </div>

              <div
                className="attribute_actions"
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "32px",
                }}
              >
                <RippleButton
                  variant="primary"
                  size="medium"
                  className="add_attribute_btn"
                  onClick={handleSaveAttribute}
                  style={{ whiteSpace: "nowrap" }}
                >
                  {isEditingAttribute ? (
                    <Edit3 size={16} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {isEditingAttribute ? " Update Attribute" : " Add Attribute"}
                </RippleButton>
                {isEditingAttribute && (
                  <RippleButton
                    variant="outline"
                    size="medium"
                    className="cancel_attribute_btn"
                    onClick={handleCancelAttributeEdit}
                  >
                    Cancel
                  </RippleButton>
                )}
              </div>
            </div>
          </div>
        </div>

        {formik.values.attributes.length > 0 && (
          <div className="current_attributes_section">
            <h4 className="current_attributes_title">Current Attributes</h4>
            <div className="attributes_list">
              {formik.values.attributes.map((attr, idx) => (
                <div key={idx} className="attribute_item">
                  <div className="attribute_info">
                    <h5 className="attribute_name">{attr.name}</h5>
                    <div className="attribute_values">
                      {attr.values.map((v, i) => (
                        <span key={i} className="value_tag">
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                  <RippleButton
                    variant="outline"
                    className="delete_attribute_btn"
                    onClick={() => handleEditAttribute(idx)}
                  >
                    <Edit size={16} />
                  </RippleButton>
                  <RippleButton
                    variant="danger"
                    className="delete_attribute_btn"
                    onClick={() => handleDeleteAttribute(idx)}
                  >
                    <Trash2 size={16} />
                  </RippleButton>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Variant Matrix */}
      {variants.length > 0 ? (
        <div className="variant_matrix_section">
          <div className="section_header">
            <div className="section_title">
              <Grid size={20} />
              <h3>Variant Matrix ({variants.length} variants)</h3>
            </div>
          </div>

          {showFilters && (
            <div className="filter_section">
              <div className="bulk_edit_header">
                <h4>Bulk Edit Mode</h4>
                <p>Apply values to all variants</p>
              </div>
              <div className="input_container_main">
                <div className="filter_item">
                  <Input
                    label="Dispatch Time (Days)"
                    type="number"
                    value={bulkEditValues.leadTime}
                    onChange={(e) =>
                      handleBulkEditChange("leadTime", e.target.value)
                    }
                  />
                </div>
                <div className="filter_item">
                  <div className="input_main">
                    <label>GST Rate</label>
                    <Select
                      options={gstRateOptions}
                      value={bulkEditValues.gst_rate}
                      onChange={(opt) => handleBulkEditChange("gst_rate", opt)}
                      isSearchable={false}
                      isDisabled={isEditMode}
                    />
                  </div>
                </div>
                <div className="filter_item">
                  <Input
                    label="Discount (%)"
                    type="number"
                    value={bulkEditValues.discount}
                    onChange={(e) =>
                      handleBulkEditChange("discount", e.target.value)
                    }
                  />
                </div>
                <div className="filter_item">
                  <Input
                    label="Stock"
                    type="number"
                    value={bulkEditValues.stock}
                    onChange={(e) =>
                      handleBulkEditChange("stock", e.target.value)
                    }
                  />
                </div>
                <div className="filter_buttons">
                  <RippleButton variant="primary" onClick={applyBulkEdit}>
                    Apply
                  </RippleButton>
                  <RippleButton variant="outline" onClick={clearBulkEdit}>
                    Clear
                  </RippleButton>
                </div>
              </div>
            </div>
          )}

          <div
            className={`variant_matrix_table ${bulkEditMode ? "bulk_edit_mode" : ""
              }`}
          >
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  {formik.values.attributes.map((attr, i) => (
                    <th key={i}>{attr.name.toUpperCase()}</th>
                  ))}
                  <th>Base Price</th>
                  <th>GST Rate</th>
                  <th>Discount %</th>
                  <th>Final Price</th>
                  <th>Stock</th>
                  {/* <th>Actions</th> */}
                </tr>
              </thead>
              <tbody>
                {variants.map((variant, idx) => (
                  <tr key={idx}>
                    <td className="sku_cell">{variant.sku}</td>
                    {formik.values.attributes.map((attr, aIdx) => (
                      <td key={aIdx}>
                        <span className="attribute_value">
                          {variant.attributes?.[attr.name] || "-"}
                        </span>
                      </td>
                    ))}
                    <td className="price_cell">
                      {editingCell === `${idx}-base_price` ? (
                        <div
                          style={{
                            position: "relative",
                            display: "inline-block",
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              left: "8px",
                              top: "50%",
                              transform: "translateY(-50%)",
                              color: "#666",
                              pointerEvents: "none",
                              zIndex: 1,
                            }}
                          >
                            ₹
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={getCurrentValue(idx, "base_price")}
                            onKeyDown={(e) => {
                              if (["+", "e", "E", "-"].includes(e.key)) {
                                e.preventDefault();
                              }
                              // Handle Enter key to save
                              if (e.key === "Enter") {
                                handleSaveField(idx, "base_price");
                                e.preventDefault();
                              }
                            }}
                            onChange={(e) =>
                              handleTempInputChange(
                                idx,
                                "base_price",
                                e.target.value
                              )
                            }
                            onBlur={() => handleSaveField(idx, "base_price")}
                            autoFocus
                            style={{
                              boxSizing: "border-box",
                              width: "100px",
                              minWidth: "100px",
                              maxWidth: "100px",
                              padding: "4px 8px 4px 20px",
                              border: "none",
                              borderRadius: "4px",
                              fontSize: "14px",
                              textAlign: "left",
                            }}
                          />
                        </div>
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(idx, "base_price")}
                          style={{
                            boxSizing: "border-box",
                            width: "100px",
                            minWidth: "150px",
                            maxWidth: "150px",
                          }}
                        >
                          ₹ {Math.round(parseFloat(variant.base_price))}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="non-editable">
                        {Math.round(parseFloat(variant.gst_rate)) || "0"}%
                      </span>
                    </td>
                    <td>
                      {editingCell === `${idx}-discount` ? (
                        <input
                          type="number"
                          min={0}
                          value={getCurrentValue(idx, "discount")}
                          onKeyDown={(e) => {
                            if (["+", "e", "E", "-"].includes(e.key)) {
                              e.preventDefault();
                            }
                            if (e.key === "Enter") {
                              handleSaveField(idx, "discount");
                              e.preventDefault();
                            }
                          }}
                          onChange={(e) =>
                            handleTempInputChange(
                              idx,
                              "discount",
                              e.target.value
                            )
                          }
                          onBlur={() => handleSaveField(idx, "discount")}
                          autoFocus
                          style={{
                            boxSizing: "border-box",
                            width: "60px",
                            minWidth: "60px",
                            maxWidth: "60px",
                            padding: "4px 20px 4px 8px",
                            border: "none",
                            borderRadius: "4px",
                            fontSize: "14px",
                            textAlign: "left",
                          }}
                        />
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(idx, "discount")}
                        >
                          {Math.round(parseFloat(variant.discount))}%
                        </span>
                      )}
                    </td>
                    <td className="final_price">
                      ₹ {Math.round(parseFloat(variant.final_price))}
                    </td>
                    <td className="price_cell">
                      {editingCell === `${idx}-stock` ? (
                        <div
                          style={{
                            position: "relative",
                            display: "inline-block",
                          }}
                        >
                          <input
                            type="number"
                            min={0}
                            value={getCurrentValue(idx, "stock")}
                            onKeyDown={(e) => {
                              if (["+", "e", "E", "-"].includes(e.key)) {
                                e.preventDefault();
                              }
                              if (e.key === "Enter") {
                                handleSaveField(idx, "stock");
                                e.preventDefault();
                              }
                            }}
                            onChange={(e) =>
                              handleTempInputChange(
                                idx,
                                "stock",
                                e.target.value
                              )
                            }
                            onBlur={() => handleSaveField(idx, "stock")}
                            autoFocus
                            style={{
                              boxSizing: "border-box",
                              width: "100px",
                              minWidth: "100px",
                              maxWidth: "100px",
                              padding: "4px 8px 4px 8px",
                              border: "none",
                              borderRadius: "4px",
                              fontSize: "14px",
                              textAlign: "left",
                            }}
                          />
                        </div>
                      ) : (
                        <span
                          className={`editable_cell ${bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                          onClick={() => handleCellClick(idx, "stock")}
                          style={{
                            boxSizing: "border-box",
                            width: "100px",
                            minWidth: "150px",
                            maxWidth: "150px",
                          }}
                        >
                          {Math.round(parseFloat(variant.stock))}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <tr>
          <td
            colSpan={formik.values.attributes.length + 6}
            style={{ textAlign: "center" }}
          >
            No variants found. Add attribute values to generate variants.
          </td>
        </tr>
      )}
    </div>
  );
};

export default ProductVariants;
