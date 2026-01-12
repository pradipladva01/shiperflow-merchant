import React, { useEffect, useState } from "react";
import Input from "../../../components/Input";
import Select from "react-select";
import { api, handleError, handleSuccess } from "../../../utils/axiosUtils";
import { toast } from "react-toastify";
import PageLoader from "../../../components/PageLoader";
import { useDebounce } from "../../../utils/hooks/useDebounce";

const normalizeId = (id) => {
  if (id === null || id === undefined) return null;
  return String(id);
};

const extractCategoryId = (category) => {
  if (!category) return null;
  const possibleKeys = [
    "id",
    "categories_id",
    "category_id",
    "parent_category_id",
    "product_category_id",
    "product_child_category_id",
    "child_category_id",
    "sub_category_id",
    "value",
  ];

  for (const key of possibleKeys) {
    if (category[key] !== undefined && category[key] !== null) {
      return normalizeId(category[key]);
    }
  }

  // Fallback to name/label to keep option stable (prevents undefined values)
  if (category.name) return normalizeId(category.name);
  if (category.label) return normalizeId(category.label);

  return null;
};

const findCategoryById = (categories = [], id) => {
  const normalizedId = normalizeId(id);
  if (!normalizedId) return null;

  return (
    categories.find(
      (category) => extractCategoryId(category) === normalizedId
    ) || null
  );
};

const BasicInformation = ({
  formik,
  categoriesData,
  isLoading,
  product,
  setSkuExists
}) => {
  const [loading, setLoading] = useState(false);
  const [parentCategories, setParentCategories] = useState([]);
  const [childCategories, setChildCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [filteredChildCategories, setFilteredChildCategories] = useState([]);
  const [filteredSubCategories, setFilteredSubCategories] = useState([]);
  const [isCheckingSku, setIsCheckingSku] = useState(false);

  const parentCategoryValue = formik.values.parentCategory?.value;
  const childCategoryValue = formik.values.childCategory?.value;

  // Debounce SKU value for API call
  const debouncedSku = useDebounce(formik.values.sku, 500);

  const ParentCategoryData =
    categoriesData?.parentCategories.length > 0
      ? categoriesData?.parentCategories
      : parentCategories;
  const ChildCategoryData =
    categoriesData?.childCategories.length > 0
      ? categoriesData?.childCategories
      : childCategories;
  const SubCategoryData =
    categoriesData?.subCategories.length > 0
      ? categoriesData?.subCategories
      : subCategories;
  useEffect(() => {
    if (parentCategoryValue && ChildCategoryData.length) {
      filterChildCategories(parentCategoryValue);
    }
  }, [ChildCategoryData, parentCategoryValue]);

  useEffect(() => {
    if (childCategoryValue && SubCategoryData.length) {
      filterSubCategories(childCategoryValue);
    }
  }, [SubCategoryData, childCategoryValue]);

  useEffect(() => {
    if (!isLoading) {
      if (!categoriesData?.parentCategories?.length) {
        fetchParentCategories();
      }
      if (!categoriesData?.childCategories?.length) {
        fetchChildCategories();
      }
      if (!categoriesData?.subCategories?.length) {
        fetchSubCategories();
      }
    }
  }, [categoriesData]);

  // Check SKU existence when debounced value changes
  useEffect(() => {
    const checkSkuExists = async () => {
      const skuValue = debouncedSku?.trim();

      // 1. SKIP IF VALUE UNCHANGED:
      // This prevents the check on Edit mode load
      if (skuValue === formik.initialValues.sku) {
        return;
      }

      // 2. Standard validation checks
      if (!skuValue || skuValue.length < 3) {
        if (formik.errors.sku === "SKU is already exists") {
          formik.setFieldError("sku", undefined);
        }
        return;
      }

      if (formik.errors.sku && formik.errors.sku !== "SKU is already exists") {
        return;
      }

      setIsCheckingSku(true);
      try {
        const response = await api.get("/vendor/products/check-sku", {
          params: { sku: skuValue },
        });

        const result = handleSuccess(response);

        if (result.success && result.data?.data?.exists === true) {
          setSkuExists(true);
          formik.setFieldError("sku", "SKU is already exists");
          formik.setFieldTouched("sku", true, false);
        } else {
          setSkuExists(false);  
          if (formik.errors.sku === "SKU is already exists") {
            formik.setFieldError("sku", undefined);
          }
        }
        
      } catch (error) {
        const errorResult = handleError(error);
        if (errorResult.status !== 404) {
          console.error("Error checking SKU:", errorResult);
        }
      } finally {
        setIsCheckingSku(false);
      }
    };
    if( product?.sku !== formik.values.sku) {
      checkSkuExists();
    }

    // Add initialValues.sku to dependencies to ensure comparison is accurate
  }, [debouncedSku, formik.initialValues.sku,product]);

  const filterChildCategories = (parentCategoryId) => {
    const normalizedParentId = normalizeId(parentCategoryId);
    if (!normalizedParentId || !ChildCategoryData.length) {
      setFilteredChildCategories([]);
      return;
    }

    const filtered = ChildCategoryData.filter((childCategory) => {
      const parentId =
        childCategory.parent_category_id ??
        childCategory.categories_id ??
        childCategory.parent_category?.id ??
        childCategory.parent_category?.categories_id ??
        null;
      return normalizeId(parentId) === normalizedParentId;
    });

    setFilteredChildCategories(filtered);
  };

  const filterSubCategories = (childCategoryId) => {
    const normalizedChildId = normalizeId(childCategoryId);
    if (!normalizedChildId || !SubCategoryData.length) {
      setFilteredSubCategories([]);
      return;
    }

    const filtered = SubCategoryData.filter((subCategory) => {
      // Check both possible field names for child category relationship
      const childId =
        subCategory.product_child_category_id ??
        subCategory.child_category_id ??
        subCategory.child_category?.id ??
        subCategory.child_category?.child_category_id ??
        null;
      return normalizeId(childId) === normalizedChildId;
    });

    setFilteredSubCategories(filtered);
  };

  const fetchParentCategories = async () => {
    setLoading(true);
    try {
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
        } else if (
          result.data &&
          result.data.parent_categories &&
          Array.isArray(result.data.parent_categories)
        ) {
          data = result.data.parent_categories;
        }

        setParentCategories(data);
      } else {
      }
    } catch (error) {
      const errorResult = handleError(error);
      toast.error(errorResult.message || "Failed to fetch parent categories");
    } finally {
      setLoading(false);
    }
  };

  const fetchChildCategories = async () => {
    setLoading(true);
    try {
      const response = await api.get("/admin/child-categories");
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
        } else if (
          result.data &&
          result.data.child_categories &&
          Array.isArray(result.data.child_categories)
        ) {
          data = result.data.child_categories;
        }

        setChildCategories(data);
      } else {
      }
    } catch (error) {
      console.error("Child categories fetch error:", error);
      const errorResult = handleError(error);
      toast.error(errorResult.message || "Failed to fetch child categories");
    } finally {
      setLoading(false);
    }
  };

  const fetchSubCategories = async () => {
    setLoading(true);
    try {
      const response = await api.get("/admin/sub-categories");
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
        } else if (
          result.data &&
          result.data.sub_categories &&
          Array.isArray(result.data.sub_categories)
        ) {
          data = result.data.sub_categories;
        }

        setSubCategories(data);
      } else {
      }
    } catch (error) {
      const errorResult = handleError(error);
      toast.error(errorResult.message || "Failed to fetch sub categories");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isLoading || loading ? (
        <div className="table_loading_wrapper">
          <div className="loading_container">
            <PageLoader />
            <div className="loading_text">Loading...</div>
          </div>
        </div>
      ) : (
        <div className="form_main">
          <div className="input_form_main">
            <div className="input_main" style={{ zIndex: 4 }}>
              <label className="form-label">
                Parent Category <span>*</span>
              </label>
              <Select
                variant="large"
                name="parentCategory"
                options={ParentCategoryData.map((category) => ({
                  value: extractCategoryId(category),
                  label:
                    category?.name || category?.label || "Unnamed Category",
                })).filter((option) => option.value !== null)}
                value={formik.values.parentCategory}
                onChange={async (option) => {
                  formik.setFieldValue("parentCategory", option);
                  // Mark field as touched and validate to clear error
                  if (option && option.value) {
                    formik.setFieldTouched("parentCategory", true, false);
                    // Validate the field to ensure error is cleared
                    await formik.validateField("parentCategory");
                  } else {
                    formik.setFieldTouched("parentCategory", true, false);
                  }
                  formik.setFieldValue("childCategory", null); // Reset child category when parent changes
                  formik.setFieldValue("subCategory", null); // Reset sub category when parent changes
                  formik.setFieldValue("hsn_code", ""); // Reset HSN code when parent changes

                  // Auto-fill commission rate from selected parent category
                  if (option && option.value) {
                    const selectedParentCategory = findCategoryById(
                      parentCategories,
                      option.value
                    );
                    if (
                      selectedParentCategory &&
                      selectedParentCategory.commission_rate !== undefined &&
                      selectedParentCategory.commission_rate !== null
                    ) {
                      formik.setFieldValue(
                        "commission_rate",
                        selectedParentCategory.commission_rate.toString()
                      );
                    } else {
                      formik.setFieldValue("commission_rate", ""); // Reset if no commission rate
                    }
                  } else {
                    formik.setFieldValue("commission_rate", ""); // Reset commission rate when parent changes
                  }

                  filterChildCategories(option?.value);
                  setFilteredSubCategories([]); // Clear sub categories when parent changes
                }}
                onBlur={() => formik.setFieldTouched("parentCategory", true)}
                className="option_select"
                placeholder="Select parent category"
                error={
                  formik.touched.parentCategory && formik.errors.parentCategory
                }
                errorMessage={
                  formik.touched.parentCategory && formik.errors.parentCategory
                }
              />
              {formik.touched.parentCategory &&
                formik.errors.parentCategory && (
                  <div className="input-error-message">
                    {formik.errors.parentCategory}
                  </div>
                )}
            </div>
            <div className="input_main" style={{ zIndex: 3 }}>
              <label className="form-label">
                Child Category <span>*</span>
              </label>
              <Select
                variant="large"
                name="childCategory"
                options={filteredChildCategories
                  .map((category) => ({
                    value: extractCategoryId(category),
                    label:
                      category?.name || category?.label || "Unnamed Category",
                  }))
                  .filter((option) => option.value !== null)}
                value={formik.values.childCategory}
                onChange={async (option) => {
                  formik.setFieldValue("childCategory", option);
                  // Mark field as touched and validate to clear error
                  if (option && option.value) {
                    formik.setFieldTouched("childCategory", true, false);
                    // Validate the field to ensure error is cleared
                    await formik.validateField("childCategory");
                  } else {
                    formik.setFieldTouched("childCategory", true, false);
                  }
                  formik.setFieldValue("subCategory", null); // Reset sub category when child changes
                  formik.setFieldValue("hsn_code", ""); // Reset HSN code when child changes
                  filterSubCategories(option?.value);
                }}
                onBlur={() => formik.setFieldTouched("childCategory", true)}
                className="option_select"
                placeholder={
                  formik.values.parentCategory
                    ? filteredChildCategories.length > 0
                      ? "Select child category"
                      : "No child categories available"
                    : "Please select parent category first"
                }
                isDisabled={!formik.values.parentCategory}
                noOptionsMessage={() =>
                  formik.values.parentCategory
                    ? "No child categories available for this parent"
                    : "Please select parent category first"
                }
                error={
                  formik.touched.childCategory && formik.errors.childCategory
                }
                errorMessage={
                  formik.touched.childCategory && formik.errors.childCategory
                }
              />
              {formik.touched.childCategory && formik.errors.childCategory && (
                <div className="input-error-message">
                  {formik.errors.childCategory}
                </div>
              )}
            </div>
            <div className="input_main" style={{ zIndex: 2 }}>
              <label className="form-label">
                Sub Category <span>*</span>
              </label>
              <Select
                variant="large"
                name="subCategory"
                options={filteredSubCategories
                  .map((category) => ({
                    value: extractCategoryId(category),
                    label:
                      category?.name || category?.label || "Unnamed Category",
                  }))
                  .filter((option) => option.value !== null)}
                value={formik.values.subCategory}
                onChange={async (option) => {
                  formik.setFieldValue("subCategory", option);
                  // Mark field as touched and validate to clear error
                  if (option && option.value) {
                    formik.setFieldTouched("subCategory", true, false);
                    // Validate the field to ensure error is cleared
                    await formik.validateField("subCategory");
                  } else {
                    formik.setFieldTouched("subCategory", true, false);
                  }
                  // Auto-fill HSN code and GST rate from selected sub-category
                  if (option && option.value) {
                    const selectedSubCategory = findCategoryById(
                      subCategories,
                      option.value
                    );
                    if (selectedSubCategory) {
                      // Auto-fill HSN code
                      if (selectedSubCategory.hsn_code) {
                        formik.setFieldValue(
                          "hsn_code",
                          selectedSubCategory.hsn_code
                        );
                      }
                      if (
                        selectedSubCategory.gst_rate !== undefined &&
                        selectedSubCategory.gst_rate !== null
                      ) {
                        const gstRateOption = {
                          value: selectedSubCategory.gst_rate.toString(),
                          label: `${selectedSubCategory.gst_rate}%`,
                        };
                        formik.setFieldValue("gstRate", gstRateOption);
                      }
                    }
                  }
                }}
                onBlur={() => formik.setFieldTouched("subCategory", true)}
                className="option_select"
                placeholder={
                  formik.values.childCategory
                    ? filteredSubCategories.length > 0
                      ? "Select sub category"
                      : "No sub categories available"
                    : "Please select child category first"
                }
                isDisabled={!formik.values.childCategory}
                noOptionsMessage={() =>
                  formik.values.childCategory
                    ? "No sub categories available for this child"
                    : "Please select child category first"
                }
                error={formik.touched.subCategory && formik.errors.subCategory}
                errorMessage={
                  formik.touched.subCategory && formik.errors.subCategory
                }
              />
              {formik.touched.subCategory && formik.errors.subCategory && (
                <div className="input-error-message">
                  {formik.errors.subCategory}
                </div>
              )}
            </div>
            <div className="input_main">
              <Input
                label="HSN Code"
                type="text"
                variant="large"
                name="hsn_code"
                className="form-control"
                placeholder="Auto-filled from sub-category"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.hsn_code}
                error={formik.touched.hsn_code && formik.errors.hsn_code}
                errorMessage={formik.errors.hsnCode}
                disabled={true}
                // required
              />
            </div>
            <div className="input_main">
              <Input
                label="Commission Rate"
                type="text"
                variant="large"
                name="commission_rate"
                className="form-control"
                placeholder="Auto-filled from parent category"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.commission_rate}
                error={
                  formik.touched.commission_rate &&
                  formik.errors.commission_rate
                }
                errorMessage={formik.errors.commissionRate}
                disabled={true}
                // required
              />
            </div>
            {formik.values.isBrandedProduct && (
              <div className="input_main">
                <Input
                  label="Brand Name"
                  type="text"
                  variant="large"
                  name="brandName"
                  className="form-control"
                  placeholder="Enter brand name"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.brandName}
                  error={formik.touched.brandName && formik.errors.brandName}
                  errorMessage={
                    formik.touched.brandName && formik.errors.brandName
                  }
                  required={formik.values.isBrandedProduct}
                />
              </div>
            )}
            <div className="input_main">
              <Input
                label="Product Name"
                type="text"
                variant="large"
                name="productName"
                className="form-control"
                placeholder="Enter product name"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.productName}
                error={formik.touched.productName && formik.errors.productName}
                errorMessage={
                  formik.touched.productName && formik.errors.productName
                }
                required
              />
            </div>
            <div className="input_main">
              <Input
                label="SKU"
                type="text"
                variant="large"
                name="sku"
                className="form-control"
                placeholder="Enter Sku"
                onChange={(e) => {
                  formik.handleChange(e);
                  if (formik.errors.sku === "SKU is already exists") {
                    formik.setFieldError("sku", undefined);
                  }
                }}
                onBlur={formik.handleBlur}
                value={formik.values.sku}
                error={formik.touched.sku && formik.errors.sku}
                errorMessage={formik.touched.sku && formik.errors.sku}
                required
                disabled={isCheckingSku}
              />
              {/* {isCheckingSku && (
                <div
                  className="text-muted"
                  style={{ fontSize: "12px", marginTop: "4px" }}
                >
                  Checking SKU availability...
                </div>
              )} */}
            </div>
            <div className="input_main">
              <label className="form-label">
                Description <span>*</span>
              </label>
              <textarea
                name="description"
                className="form-control textarea"
                placeholder="Enter description"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.description}
                rows="3"
              />
              {formik.touched.description && formik.errors.description && (
                <div className="input-error-message">
                  {formik.errors.description}
                </div>
              )}
            </div>
          </div>
          <div className="input_main mb-3">
            <div className="form_switch_container">
              <label className="form_switch_label">
                <div className="switch">
                  <input
                    type="checkbox"
                    name="isBrandedProduct"
                    checked={formik.values.isBrandedProduct}
                    onChange={(e) =>
                      formik.setFieldValue("isBrandedProduct", e.target.checked)
                    }
                    onBlur={formik.handleBlur}
                  />
                  <span className="slider"></span>
                </div>
                <span className="switch_text">This is a branded product</span>
              </label>
            </div>
          </div>
          <div className="input_main mb-3">
            <div className="form_switch_container">
              <label className="form_switch_label">
                <div className="switch">
                  <input
                    type="checkbox"
                    name="isCommodityProduct"
                    checked={formik.values.isCommodityProduct}
                    onChange={(e) =>
                      formik.setFieldValue(
                        "isCommodityProduct",
                        e.target.checked
                      )
                    }
                    onBlur={formik.handleBlur}
                  />
                  <span className="slider"></span>
                </div>
                <span className="switch_text">This is a commodity product</span>
              </label>
            </div>
          </div>
          {/* <div className="input_main mb-3">
        <div className="form_switch_container">
          <label className="form_switch_label">
            <div className="switch">
              <input
                type="checkbox"
                name="shareWithOtherVendors"
                checked={formik.values.shareWithOtherVendors}
                onChange={(e) =>
                  formik.setFieldValue(
                    "shareWithOtherVendors",
                    e.target.checked
                  )
                }
                onBlur={formik.handleBlur}
              />
              <span className="slider"></span>
            </div>
            <span className="switch_text">Share with other vendors</span>
          </label>
        </div>
      </div> */}

          <div className="input_main mb-3">
            <div className="form_switch_container">
              <label className="form_switch_label">
                <div className="switch">
                  <input
                    type="checkbox"
                    name="hasProductVariants"
                    checked={formik.values.hasProductVariants}
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      formik.setFieldValue("hasProductVariants", isChecked);

                      if (isChecked) {
                        // When toggle is ON, clear Pricing & Inventory fields
                        formik.setFieldValue("basePrice", "");
                        formik.setFieldValue("discountPercentage", "");
                        // formik.setFieldValue("gstRate", null);
                        formik.setFieldValue("finalPrice", "");
                        // Also clear old variant data to ensure fresh start
                        formik.setFieldValue("attributes", []);
                        formik.setFieldValue("variants", []);
                        formik.setFieldValue("attributeName", "");
                        formik.setFieldValue("attributeValues", "");
                      } else {
                        // When toggle is OFF, clear Product Variants fields
                        formik.setFieldValue("attributes", []);
                        formik.setFieldValue("variants", []);
                        formik.setFieldValue("attributeName", "");
                        formik.setFieldValue("attributeValues", "");
                      }
                    }}
                    onBlur={formik.handleBlur}
                  />
                  <span className="slider"></span>
                </div>
                <span className="switch_text">
                  This product has variants (Size, Color, etc.)
                </span>
              </label>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BasicInformation;
