import React, { useState, useEffect, useRef } from "react";
import Select from "react-select";
import FileUpload from "../../../components/FileUpload";
import { geographic_areas_servedOptions } from "./constants/initialValues";
import Input from "../../../components/Input";
import { api } from "../../../utils/axiosUtils";
import { toast } from "react-toastify";

const ProductsCapacity = ({ formik, isReadOnly = false }) => {
  const [productCategoriesOptions, setProductCategoriesOptions] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [categoriesError, setCategoriesError] = useState(null);
  const hasNormalizedRef = useRef(false);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      // Don't fetch if user is not authenticated
      const token = localStorage.getItem("token");
      if (!token) {
        return;
      }

      setIsLoadingCategories(true);
      setCategoriesError(null);

      try {
        const response = await api.get("/admin/categories");

        if (response.data && response.data.data) {
          const categories = response.data.data.map((category) => ({
            value: category.id || category.value,
            label: category.name || category.label,
          }));
          setProductCategoriesOptions(categories);

          // Normalize existing formik values with fetched categories (only once)
          if (!hasNormalizedRef.current) {
            const currentValues = formik.values.product_categories || [];
            if (Array.isArray(currentValues) && currentValues.length > 0) {
              const normalizedValues = currentValues
                .map((val) => {
                  // If it's already a proper object with value and label, check if it exists in new options
                  if (typeof val === "object" && val !== null) {
                    const matchingOption = categories.find(
                      (opt) =>
                        opt.value === val.value ||
                        opt.value === Number(val.value)
                    );
                    return matchingOption || null;
                  }
                  // If it's a primitive (string/number), find the matching option
                  const matchingOption = categories.find(
                    (opt) =>
                      opt.value === val ||
                      opt.value === Number(val) ||
                      opt.label === val
                  );
                  return matchingOption || null;
                })
                .filter(Boolean); // Remove null entries

              // Remove duplicates based on value
              const uniqueValues = normalizedValues.filter(
                (val, index, self) =>
                  index === self.findIndex((v) => v.value === val.value)
              );

              // Update formik only if values changed
              if (
                JSON.stringify(uniqueValues) !== JSON.stringify(currentValues)
              ) {
                formik.setFieldValue("product_categories", uniqueValues);
              }
            }
            hasNormalizedRef.current = true;
          }
        } else {
          setCategoriesError("Failed to fetch categories");
        }
      } catch (error) {
        // Don't show toast for unauthenticated errors (401) - user might be logged out
        if (error.response?.status !== 401) {
          toast.error(
            error.response?.data?.message || "Error fetching categories"
          );
          setCategoriesError("Error loading categories. Please try again.");
        }
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="form_main">
      <div className="input_form_main">
        <div className="input_main">
          <label className="form-label">
            Product Categories <span>*</span>
          </label>
          <Select
            variant="large"
            name="product_categories"
            options={productCategoriesOptions}
            value={formik.values.product_categories}
            onChange={(selectedOptions) => {
              const newValue = selectedOptions || [];
              formik.setFieldValue("product_categories", newValue, false);
              formik.setFieldTouched("product_categories", true);
              // Clear error immediately if value is valid
              if (Array.isArray(newValue) && newValue.length > 0) {
                formik.setFieldError("product_categories", undefined);
              }
              // Then validate
              setTimeout(() => {
                formik.validateField("product_categories");
              }, 0);
            }}
            onBlur={() => formik.setFieldTouched("product_categories", true)}
            className="option_select"
            placeholder={
              isLoadingCategories
                ? "Loading categories..."
                : "Select product categories"
            }
            isMulti
            isSearchable
            isClearable
            isLoading={isLoadingCategories}
            isDisabled={isLoadingCategories || isReadOnly}
            error={
              (formik.touched.product_categories &&
                formik.errors.product_categories) ||
              categoriesError
            }
            errorMessage={
              (formik.touched.product_categories &&
                formik.errors.product_categories) ||
              categoriesError
            }
          />
          {(formik.touched.product_categories &&
            formik.errors.product_categories) ||
          categoriesError ? (
            <div className="input-error-message">
              {formik.touched.product_categories &&
              formik.errors.product_categories
                ? formik.errors.product_categories
                : categoriesError}
            </div>
          ) : null}
        </div>
        <div className="input_main">
          <label className="form-label">
            Geographic Areas Served <span>*</span>
          </label>
          <Select
            variant="large"
            name="geographic_areas_served"
            options={geographic_areas_servedOptions}
            value={formik.values.geographic_areas_served}
            onChange={(selectedOption) => {
              const newValue = selectedOption || null;
              formik.setFieldValue("geographic_areas_served", newValue, false);
              formik.setFieldTouched("geographic_areas_served", true);
              // Clear error immediately if value is valid
              if (
                newValue &&
                (newValue.value !== undefined ||
                  (Array.isArray(newValue) && newValue.length > 0))
              ) {
                formik.setFieldError("geographic_areas_served", undefined);
              }
              // Then validate
              setTimeout(() => {
                formik.validateField("geographic_areas_served");
              }, 0);
            }}
            onBlur={() => {
              formik.setFieldTouched("geographic_areas_served", true);
            }}
            className={`option_select`}
            placeholder="Select geographic areas served"
            isSearchable
            isClearable
            isDisabled={isReadOnly}
          />
          {formik.touched.geographic_areas_served &&
            formik.errors.geographic_areas_served && (
              <div className="input-error-message">
                {formik.errors.geographic_areas_served}
              </div>
            )}
        </div>
        <div className="input_main">
          <label className="form-label">Brand Details</label>
          <Input
            name="brands_detail"
            className="form-control textarea"
            placeholder="Enter brand details"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.brands_detail}
            variant="large"
            disabled={isReadOnly}
            error={formik.touched.brands_detail && formik.errors.brands_detail}
            errorMessage={
              formik.touched.brands_detail && formik.errors.brands_detail
            }
          />
        </div>
        <div className="input_main">
          <label className="form-label">Manufacturing Capacity</label>
          <Input
            name="manufacturing_capacity_text"
            className="form-control textarea"
            placeholder="Enter manufacturing capacity"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.manufacturing_capacity_text}
            variant="large"
            disabled={isReadOnly}
            error={
              formik.touched.manufacturing_capacity_text &&
              formik.errors.manufacturing_capacity_text
            }
            errorMessage={
              formik.touched.manufacturing_capacity_text &&
              formik.errors.manufacturing_capacity_text
            }
          />
        </div>
        <div className="input_main">
          <label className="form-label">
            Serving Capacity <span>*</span>
          </label>
          <Input
            name="serving_capacity"
            className="form-control textarea"
            placeholder="Enter serving capacity"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.serving_capacity}
            variant="large"
            disabled={isReadOnly}
            error={
              formik.touched.serving_capacity && formik.errors.serving_capacity
            }
            errorMessage={
              formik.touched.serving_capacity && formik.errors.serving_capacity
            }
          />
        </div>
        <div className="input_main">
          <FileUpload
            label="Manufacturing Capacity Document"
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
            placeholder=""
            onFileSelect={(files) =>
              formik.setFieldValue("manufacturing_capacity", files)
            }
            onFileRemove={(files) =>
              formik.setFieldValue("manufacturing_capacity", files)
            }
            files={
              Array.isArray(formik.values.manufacturing_capacity)
                ? formik.values.manufacturing_capacity
                : []
            }
            maxSize={15}
            variant="outlined"
            multiple={false}
            // required
            disabled={isReadOnly}
            error={
              formik.touched.manufacturing_capacity &&
              formik.errors.manufacturing_capacity
            }
            errorMessage={
              formik.touched.manufacturing_capacity &&
              formik.errors.manufacturing_capacity
            }
          />
        </div>
        <div className="input_main">
          <FileUpload
            label="Current Major Clients List "
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
            placeholder="Click to select documents"
            onFileSelect={(files) =>
              formik.setFieldValue("current_major_clients", files)
            }
            onFileRemove={(files) =>
              formik.setFieldValue("current_major_clients", files)
            }
            files={
              Array.isArray(formik.values.current_major_clients)
                ? formik.values.current_major_clients
                : []
            }
            maxSize={15}
            variant="outlined"
            multiple={false}
            // required
            disabled={isReadOnly}
            error={
              formik.touched.current_major_clients &&
              formik.errors.current_major_clients
            }
            errorMessage={
              formik.touched.current_major_clients &&
              formik.errors.current_major_clients
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ProductsCapacity;
