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
  Edit3,
  Edit,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import CustomSelect from "../../../components/CustomSelect";

const gstRateOptions = [
  { value: "0", label: "0%" },
  { value: "5", label: "5%" },
  { value: "12", label: "12%" },
  { value: "18", label: "18%" },
  { value: "28", label: "28%" },
];

const generateCartesianProduct = (arrays) => {
  if (arrays.length === 0) return [[]];
  if (arrays.length === 1) return arrays[0].map((item) => [item]);

  const result = [];
  const [firstArray, ...restArrays] = arrays;
  const restProduct = generateCartesianProduct(restArrays);

  firstArray.forEach((firstItem) => {
    restProduct.forEach((restItem) => {
      result.push([firstItem, ...restItem]);
    });
  });

  return result;
};

const ProductVariants = ({ formik }) => {
  const isEditMode = formik.values.isEditMode || false;
  const [showFilters, setShowFilters] = useState(false);
  const [variants, setVariants] = useState(formik.values.variants || []);
  const [editingCell, setEditingCell] = useState(null);
  const [tempValues, setTempValues] = useState({});
  const [bulkEditMode, setBulkEditMode] = useState(false);
  const [variantsPerPage, setVariantsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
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

  const buildVariantsFromAttributes = useCallback(
    (attributesList, sourceVariants = []) => {
      const attributes = Array.isArray(attributesList) ? attributesList : [];
      if (attributes.length === 0) return [];

      const validAttributes = attributes.filter(
        (attr) => attr && Array.isArray(attr.values) && attr.values.length > 0
      );

      if (validAttributes.length === 0) return [];

      const attributeValues = validAttributes.map((attr) =>
        Array.isArray(attr.values) ? attr.values : []
      );
      const combinations = generateCartesianProduct(attributeValues);

      const base_price = formik.values.basePrice || 0;
      const gst_rate = parseInt(formik.values?.gstRate?.value) || 0;
      const commissionRate = parseFloat(formik.values?.commission_rate) || 0;
      const discount = parseInt(formik.values?.discountPercentage) || 0;
      const stockQuantity = formik.values.stockQuantity || 10;

      // Create a map using attribute combination (not just SKU)
      const variantMap = new Map();

      (Array.isArray(sourceVariants) ? sourceVariants : []).forEach(
        (variant) => {
          if (!variant?.attributes) return;

          // Create a unique key from current attribute values (order matters!)
          const keyParts = validAttributes.map(
            (attr) => variant.attributes?.[attr.name] || ""
          );
          const key = keyParts.join("||"); // unique separator

          if (key && !key.includes("undefined")) {
            variantMap.set(key, variant);
          }
        }
      );

      return combinations.map((combination, index) => {
        // Create same key for current combination
        const combinationKey = combination.join("||");
        const existing = variantMap.get(combinationKey);

        const sku = `-${combination.join("-")}`;

        if (existing) {
          // Preserve all old data (price, discount, stock, etc.)
          const updatedAttributes = {};
          combination.forEach((value, idx) => {
            if (validAttributes[idx]) {
              updatedAttributes[validAttributes[idx].name] = value;
            }
          });

          return {
            ...existing,
            sku,
            attributes: updatedAttributes,
            commission:
              existing.commission !== undefined
                ? existing.commission
                : commissionRate,
          };
        }
        const effectiveDiscount = isEditMode ? 0 : discount;
        const final_price = calculatefinal_price(
          base_price,
          effectiveDiscount,
          commissionRate,
          gst_rate
        );

        const attributesMap = {};
        combination.forEach((value, idx) => {
          if (validAttributes[idx]) {
            attributesMap[validAttributes[idx].name] = value;
          }
        });

        return {
          id: `variant-${Date.now()}-${index}`,
          sku,
          attributes: attributesMap,
          base_price,
          gst_rate,
          commission: commissionRate,
          discount: effectiveDiscount,
          final_price: parseFloat(final_price.toFixed(2)),
          stock: stockQuantity,
        };
      });
    },
    [
      formik.values.basePrice,
      formik.values.discountPercentage,
      formik.values.gstRate,
      formik.values.stockQuantity,
      formik.values.commission_rate,
      isEditMode,
    ]
  );

  useEffect(() => {
    if (isEditMode) return;

    const newVariants = buildVariantsFromAttributes(
      formik.values.attributes || [],
      formik.values.variants
    );

    // Only update if variants actually changed
    const currentVariantsStr = JSON.stringify(formik.values.variants || []);
    const newVariantsStr = JSON.stringify(newVariants);

    if (newVariantsStr !== currentVariantsStr) {
      if (newVariants.length > 0) {
        setVariants(newVariants);
        formik.setFieldValue("variants", newVariants);
      } else if (formik.values.attributes?.length > 0) {
        formik.setFieldValue("variants", []);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, formik.values.attributes, buildVariantsFromAttributes]);

  // === CREATE MODE: Sync Pricing fields to all variants ===
  useEffect(() => {
    if (isEditMode) return; // Don't sync in edit mode

    const gst_rate = parseInt(formik.values?.gstRate?.value) || 0;
    const discount = parseInt(formik.values?.discountPercentage) || 0;
    const base_price = formik.values.basePrice || 0;
    const commissionRate = parseFloat(formik.values?.commission_rate) || 0;

    const currentVariants = formik.values.variants || [];
    if (currentVariants.length === 0) return;

    // Check if any variant needs updating
    const needsUpdate = currentVariants.some(
      (variant) =>
        variant.base_price !== base_price ||
        variant.gst_rate !== gst_rate ||
        variant.discount !== discount ||
        variant.commission !== commissionRate
    );

    if (!needsUpdate) return;

    const updatedVariants = currentVariants.map((variant) => ({
      ...variant,
      base_price,
      gst_rate,
      discount,
      commission: commissionRate,
      final_price: calculatefinal_price(
        base_price,
        discount,
        commissionRate,
        gst_rate
      ),
    }));

    setVariants(updatedVariants);
    formik.setFieldValue("variants", updatedVariants);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formik.values.gstRate,
    formik.values.discountPercentage,
    formik.values.basePrice,
    isEditMode,
  ]);
  // Add this effect to handle edit mode initialization
  useEffect(() => {
    if (
      isEditMode &&
      formik.values.variants &&
      formik.values.variants.length > 0
    ) {
      // Ensure each variant has an attributes object
      const needsUpdate = formik.values.variants.some(
        (variant) => !variant.attributes
      );

      if (needsUpdate) {
        const updatedVariants = formik.values.variants.map((variant) => ({
          ...variant,
          attributes: variant.attributes || {},
        }));
        // Use a ref or flag to prevent infinite loop - only update once
        const variantsStr = JSON.stringify(updatedVariants);
        const currentStr = JSON.stringify(formik.values.variants);
        if (variantsStr !== currentStr) {
          formik.setFieldValue("variants", updatedVariants);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode]);
  const getCommissionRate = (variant) => {
    const formCommission = parseFloat(formik.values?.commission_rate);
    if (!Number.isNaN(formCommission)) return formCommission;
    const variantCommission = parseFloat(variant?.commission);
    return Number.isNaN(variantCommission) ? 0 : variantCommission;
  };

  const getNetBasePrice = (variant) => {
    const basePrice =
      typeof variant?.base_price === "string"
        ? parseFloat(variant.base_price)
        : variant?.base_price || 0;
    const commissionRate = getCommissionRate(variant);
    const commissionAmount = (basePrice * commissionRate) / 100;
    return basePrice - commissionAmount;
  };

  const getBasePriceWithCommission = (variant) => {
    const basePrice =
      typeof variant?.base_price === "string"
        ? parseFloat(variant.base_price)
        : variant?.base_price || 0;
    const commissionRate = getCommissionRate(variant);
    const commissionAmount = (basePrice * commissionRate) / 100;
    return basePrice + commissionAmount;
  };

  const calculatefinal_price = (base_price, discount, commission, gst_rate) => {
    const basePrice =
      typeof base_price === "string" ? parseFloat(base_price) : base_price;
    const discountValue =
      typeof discount === "string" ? parseFloat(discount) : discount;
    const commissionValue =
      typeof commission === "string" ? parseFloat(commission) : commission;
    const gstRate =
      typeof gst_rate === "string" ? parseFloat(gst_rate) : gst_rate;

    // Base Price → Discount → GST (Commission is displayed but not included in calculation)
    const discountedPrice = basePrice - (basePrice * discountValue) / 100;
    const finalPrice = discountedPrice + (discountedPrice * gstRate) / 100;

    return parseFloat(finalPrice.toFixed(2));
  };

  const formatPrice = (value) => {
    const num = Number(value);
    return Number.isFinite(num) ? num.toFixed(2) : "";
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
        ? variants.reduce((sum, variant) => {
            const stockValue = parseFloat(variant.stock) || 0;
            return sum + stockValue;
          }, 0)
        : variantCount * 100;

    const avgPrice =
      variants.length > 0 && variants.some((v) => v.final_price > 0)
        ? parseFloat(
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
      const commissionRate = getCommissionRate(updatedVariants[variantIndex]);

      updatedVariants[variantIndex].commission = commissionRate;
      updatedVariants[variantIndex].final_price = calculatefinal_price(
        base_price,
        discount,
        commissionRate,
        gst_rate
      );
    }

    setVariants(updatedVariants);
    formik.setFieldValue("variants", updatedVariants);
    setEditingCell(null);
  };

  const handleTempInputChange = (variantIndex, field, value) => {
    const cellKey = `${variantIndex}-${field}`;
    // Convert to number and ensure it's not negative
    let cleanValue = value === "" ? "" : Math.max(0, parseFloat(value) || 0);
    // Stock now supports decimal values, so we don't convert to integer

    // Remove any '+' characters from the input value for number fields
    if (["base_price", "gst_rate", "discount", "stock"].includes(field)) {
      cleanValue = String(value).replace(/\+/g, "");
    }

    if (field === "stock" && !formik.values.isEditMode) {
      const numericValue = parseFloat(cleanValue) || 0;
      if (cleanValue !== "" && numericValue < 10) {
        toast.warning("Minimum stock value is 10");
      }
    } else if (field === "discount" && cleanValue !== "") {
      cleanValue = String(cleanValue).replace(/[.,]/g, "");
      const numericValue = parseInt(cleanValue, 10);
      if (numericValue > 100) {
        toast.warning("Discount cannot be more than 100%");
        // Limit the value to 100 if user types more
        cleanValue = "100";
      } else {
        cleanValue = String(numericValue);
      }
    }
    setTempValues((prev) => ({ ...prev, [cellKey]: cleanValue }));
  };

  const handleSaveField = (variantIndex, field) => {
    const cellKey = `${variantIndex}-${field}`;
    let tempValue = tempValues[cellKey];
    if (tempValue === undefined) return;

    // Ensure the value is a valid non-negative number
    tempValue = Math.max(0, parseFloat(tempValue) || 0);
    // Stock now supports decimal values, so we don't convert to integer

    let finalValue = tempValue;
    if (field === "base_price") finalValue = parseFloat(tempValue) || 0;
    else if (["gst_rate", "discount"].includes(field))
      finalValue = parseInt(tempValue) || 0;
    else if (field === "stock") {
      const stockValue = parseFloat(tempValue) || 0;
      if (!formik.values.isEditMode) {
        finalValue = stockValue < 10 ? 10 : stockValue;
        if (stockValue < 10) toast.warning("Stock set to minimum 10");
      } else {
        finalValue = stockValue;
      }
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

  const handleSaveAttribute = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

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
    if (existing) {
      formik.setFieldError("attributeName", "Already exists");
      toast.error(`Attribute "${attributeName.trim()}" already exists!`);
      return;
    }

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
        const commissionRate = parseFloat(formik.values?.commission_rate) || 0;
        updatedVariants = values.map((value, index) => ({
          id: `variant-${Date.now()}-${index}`,
          sku: `-${value}`,
          attributes: { [newAttribute.name]: value },
          base_price: formik.values.basePrice || 0,
          gst_rate: parseInt(formik.values.gstRate?.value) || 18,
          discount: parseInt(formik.values.discountPercentage) || 0,
          commission: commissionRate,
          final_price: calculatefinal_price(
            formik.values.basePrice || 0,
            parseInt(formik.values.discountPercentage) || 0,
            commissionRate,
            parseInt(formik.values.gstRate?.value) || 18
          ),
          stock: formik.values.stockQuantity || 10,
        }));
      }
      toast.success(`Attribute "${attributeName.trim()}" added!`);
    }

    formik.setFieldValue("attributes", updatedAttributes);

    variantsUpdated = true;
    updatedVariants = buildVariantsFromAttributes(
      updatedAttributes,
      updatedVariants
    );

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

  const handleCancelAttributeEdit = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    resetAttributeForm();
    toast.info("Attribute edit canceled");
  };

  const handleDeleteAttribute = (index) => {
    const attr = formik.values.attributes[index];
    const updatedAttributes = formik.values.attributes.filter(
      (_, i) => i !== index
    );

    // Update attributes first
    formik.setFieldValue("attributes", updatedAttributes);

    // Regenerate variants from remaining attributes, preserving existing variant data
    const existingVariants = formik.values.variants || [];
    const regeneratedVariants = buildVariantsFromAttributes(
      updatedAttributes,
      existingVariants
    );

    // Update variants with regenerated ones
    setVariants(regeneratedVariants);
    formik.setFieldValue("variants", regeneratedVariants);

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
        updatedV.stock = parseFloat(bulkEditValues.stock) || 0;
      const commissionRate = getCommissionRate(updatedV);
      updatedV.commission = commissionRate;
      updatedV.final_price = calculatefinal_price(
        updatedV.base_price,
        updatedV.discount,
        commissionRate,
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

  const totalPages =
    variants.length > 0
      ? Math.max(1, Math.ceil(variants.length / variantsPerPage))
      : 1;
  const paginatedVariants = variants.slice(
    (currentPage - 1) * variantsPerPage,
    currentPage * variantsPerPage
  );
  useEffect(() => {
    setCurrentPage(1);
  }, [variants.length, variantsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handlePageChange = (direction) => {
    setCurrentPage((prev) => {
      if (direction === "prev") {
        return Math.max(1, prev - 1);
      }
      if (direction === "next") {
        return Math.min(totalPages, prev + 1);
      }
      return prev;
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
          const commissionRate =
            parseFloat(formik.values?.commission_rate) || 0;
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
            commission: commissionRate,
            final_price: calculatefinal_price(
              formik.values.basePrice || 0,
              0,
              commissionRate,
              formik.values.gstRate?.value
                ? parseInt(formik.values.gstRate.value)
                : 18
            ),
            stock: 10,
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
              <div className="metric_value">
                {typeof metrics.totalStock === "number"
                  ? metrics.totalStock % 1 === 0
                    ? metrics.totalStock
                    : metrics.totalStock.toFixed(2)
                  : 0}
              </div>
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
                  marginTop: "32px", // Aligns button with input field bottoms
                }}
              >
                <RippleButton
                  type="button"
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
            className={`variant_matrix_table ${
              bulkEditMode ? "bulk_edit_mode" : ""
            }`}
          >
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  {formik.values.attributes.map((attr, i) => (
                    <th key={i}>{attr.name.toUpperCase()}</th>
                  ))}
                  <th>
                    Base Price <span className="required_asterisk">*</span>
                  </th>
                  <th>Discount %</th>
                  <th>GST Rate</th>
                  <th>Commission</th>
                  <th>Final Price</th>
                  <th>Stock</th>
                  {/* <th>Actions</th> */}
                </tr>
              </thead>
              <tbody>
                {paginatedVariants.map((variant, idx) => {
                  const actualIndex = (currentPage - 1) * variantsPerPage + idx;
                  return (
                    <tr key={actualIndex}>
                      <td className="sku_cell">{variant.sku}</td>
                      {formik.values.attributes.map((attr, aIdx) => (
                        <td key={aIdx}>
                          <span className="attribute_value">
                            {variant.attributes?.[attr.name] || "-"}
                          </span>
                        </td>
                      ))}
                      <td className="price_cell">
                        {editingCell === `${actualIndex}-base_price` ? (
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
                              value={getCurrentValue(actualIndex, "base_price")}
                              onKeyDown={(e) => {
                                if (["+", "e", "E", "-"].includes(e.key)) {
                                  e.preventDefault();
                                }
                                if (e.key === "Enter") {
                                  handleSaveField(actualIndex, "base_price");
                                  e.preventDefault();
                                }
                              }}
                              onChange={(e) =>
                                handleTempInputChange(
                                  actualIndex,
                                  "base_price",
                                  e.target.value
                                )
                              }
                              onBlur={() =>
                                handleSaveField(actualIndex, "base_price")
                              }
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
                            className={`editable_cell ${
                              bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                            onClick={() =>
                              handleCellClick(actualIndex, "base_price")
                            }
                            style={{
                              boxSizing: "border-box",
                              width: "100px",
                              minWidth: "100px",
                              maxWidth: "100px",
                            }}
                          >
                            ₹ {formatPrice(variant.base_price)}
                          </span>
                        )}
                      </td>
                      <td>
                        {editingCell === `${actualIndex}-discount` ? (
                          <input
                            type="number"
                            min={0}
                            value={getCurrentValue(actualIndex, "discount")}
                            onKeyDown={(e) => {
                              if (
                                ["+", "e", "E", "-", ".", ","].includes(e.key)
                              ) {
                                e.preventDefault();
                              }
                              if (e.key === "Enter") {
                                handleSaveField(actualIndex, "discount");
                                e.preventDefault();
                              }
                            }}
                            onChange={(e) =>
                              handleTempInputChange(
                                actualIndex,
                                "discount",
                                e.target.value
                              )
                            }
                            onBlur={() =>
                              handleSaveField(actualIndex, "discount")
                            }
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
                            className={`editable_cell ${
                              bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                            onClick={() =>
                              handleCellClick(actualIndex, "discount")
                            }
                          >
                            {parseFloat(variant.discount)}%
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="non-editable">
                          {parseFloat(variant.gst_rate) || "0"}%
                        </span>
                      </td>
                      <td>
                        <span className="non-editable">
                          {parseFloat(
                            formik.values?.commission_rate ?? variant.commission
                          ) || 0}
                          %
                        </span>
                      </td>
                      {/* <td className="price_cell">
                        <span className="non-editable">
                          ₹ {formatPrice(getBasePriceWithCommission(variant))}
                        </span>
                      </td> */}
                      <td className="final_price">
                        ₹ {formatPrice(variant.final_price)}
                      </td>
                      <td className="price_cell">
                        {editingCell === `${actualIndex}-stock` ? (
                          <div
                            style={{
                              position: "relative",
                              display: "inline-block",
                            }}
                          >
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={getCurrentValue(actualIndex, "stock")}
                              onKeyDown={(e) => {
                                if (["+", "e", "E", "-"].includes(e.key)) {
                                  e.preventDefault();
                                }
                                if (e.key === "Enter") {
                                  handleSaveField(actualIndex, "stock");
                                  e.preventDefault();
                                }
                              }}
                              onChange={(e) =>
                                handleTempInputChange(
                                  actualIndex,
                                  "stock",
                                  e.target.value
                                )
                              }
                              onBlur={() =>
                                handleSaveField(actualIndex, "stock")
                              }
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
                            className={`editable_cell ${
                              bulkEditMode ? "bulk_edit_cell" : ""
                            }`}
                            onClick={() =>
                              handleCellClick(actualIndex, "stock")
                            }
                            style={{
                              boxSizing: "border-box",
                              width: "100px",
                              minWidth: "100px",
                              maxWidth: "100px",
                            }}
                          >
                            {parseFloat(variant.stock) % 1 === 0
                              ? parseFloat(variant.stock)
                              : parseFloat(variant.stock).toFixed(2)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="pagination_container">
            <div className="pagination_info">
              <div className="page_inf">
                <span>Rows per page:</span>
                <CustomSelect
                  options={[10, 20, 50, 100, 200]}
                  value={variantsPerPage}
                  onChange={(val) => {
                    setVariantsPerPage(val);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <div className="row_count">
                {variants.length > 0
                  ? `${(currentPage - 1) * variantsPerPage + 1}–${Math.min(
                      currentPage * variantsPerPage,
                      variants.length
                    )} of ${variants.length}`
                  : "0 of 0"}
              </div>
              <div className="pagination_controls">
                <RippleButton
                  size="small"
                  onClick={() => handlePageChange("prev")}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft />
                </RippleButton>
                <RippleButton
                  size="small"
                  onClick={() => handlePageChange("next")}
                  disabled={currentPage === totalPages || variants.length === 0}
                >
                  <ChevronRight />
                </RippleButton>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <tr>
          <td
            colSpan={formik.values.attributes.length + 8}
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
