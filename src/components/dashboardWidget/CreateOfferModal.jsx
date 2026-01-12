import React, { useState, useEffect } from "react";
import CustomModal from "../CustomModal";
import { toast } from "react-toastify";
import Input from "../Input";
import Select from "react-select";
import api from "../../utils/axiosUtils";

const CreateOfferModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  mode = "create",
}) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    discountType: "",
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    validFrom: "",
    validUntil: "",
    applicableProducts: "",
    maxUsage: "",
    isActive: true,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Options for react-select components
  const discountTypeOptions = [
    { value: "percentage", label: "Percentage (%)" },
    { value: "fixed", label: "Fixed Amount (₹)" },
  ];

  const applicableProductsOptions = [
    { value: "all", label: "All Products" },
    { value: "selected", label: "Selected Products" },
    { value: "category", label: "Specific Category" },
  ];

  // Initialize form data when modal opens or initialData changes
  useEffect(() => {
    if (isOpen) {
      if (initialData && mode === "edit") {
        // Map API response data to form data format
        setFormData({
          title: initialData.title || "",
          description: initialData.description || "",
          discountType:
            initialData.discountType ||
            initialData.discount_type ||
            "percentage",
          discountValue:
            initialData.discountValue || initialData.discount_value || "",
          minOrderAmount:
            initialData.minOrderAmount || initialData.min_order_amount || "",
          maxDiscount:
            initialData.maxDiscount || initialData.max_discount || "",
          validFrom:
            initialData.validFrom ||
            (initialData.valid_from
              ? initialData.valid_from.split("T")[0]
              : ""),
          validUntil:
            initialData.validUntil ||
            (initialData.valid_until
              ? initialData.valid_until.split("T")[0]
              : ""),
          applicableProducts:
            initialData.applicableProducts ||
            initialData.applicable_products,
          maxUsage: initialData.maxUsage || initialData.max_usage || "",
          isActive:
            initialData.isActive !== undefined
              ? initialData.isActive
              : initialData.is_active !== undefined
                ? initialData.is_active
                : true,
        });
      } else {
        // Reset form for create mode
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);

        setFormData({
          title: "",
          description: "",
          discountType: "",
          discountValue: "",
          minOrderAmount: "",
          maxDiscount: "",
          validFrom: today.toISOString().split("T")[0],
          validUntil: nextWeek.toISOString().split("T")[0],
          applicableProducts: "all",
          maxUsage: "",
          isActive: true,
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData, mode]);

  const validateForm = () => {
    const newErrors = {};

    // Required fields validation
    if (!formData.title || !formData.title.trim()) {
      newErrors.title = "Offer title is required";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters long";
    }

    if (!formData.description || !formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 5) {
      newErrors.description = "Description must be at least 5 characters long";
    }

    // Validate discount type
    if (!formData.discountType) {
      newErrors.discountType = "Discount type is required";
    }

    // Validate discount value
    if (!formData.discountValue || formData.discountValue === "") {
      newErrors.discountValue = "Discount value is required";
    } else {
      const value = parseFloat(formData.discountValue);
      if (isNaN(value) || value <= 0) {
        newErrors.discountValue = "Discount value must be a positive number";
      } else if (formData.discountType === "percentage" && value > 100) {
        newErrors.discountValue = "Percentage discount cannot exceed 100%";
      }
    }

    // Validate minimum order amount
    if (!formData.minOrderAmount || formData.minOrderAmount === "") {
      newErrors.minOrderAmount = "Minimum order amount is required";
    } else {
      const amount = parseFloat(formData.minOrderAmount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.minOrderAmount = "Minimum order amount must be a positive number";
      }
    }

    // Validate max discount if provided
    if (formData.maxDiscount && formData.maxDiscount !== "") {
      const maxDiscount = parseFloat(formData.maxDiscount);
      if (isNaN(maxDiscount) || maxDiscount <= 0) {
        newErrors.maxDiscount = "Maximum discount must be a positive number";
      }
    }

    // Validate dates
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time part for date comparison

    // Validate start date
    if (!formData.validFrom || formData.validFrom === "") {
      newErrors.validFrom = "Start date is required";
    } else {
      const fromDate = new Date(formData.validFrom);
      fromDate.setHours(0, 0, 0, 0);

      if (fromDate < today) {
        newErrors.validFrom = "Start date cannot be in the past";
      }
    }

    // Validate end date
    if (!formData.validUntil || formData.validUntil === "") {
      newErrors.validUntil = "End date is required";
    } else if (formData.validFrom && formData.validUntil) {
      const fromDate = new Date(formData.validFrom);
      const untilDate = new Date(formData.validUntil);
      fromDate.setHours(0, 0, 0, 0);
      untilDate.setHours(0, 0, 0, 0);

      if (untilDate < fromDate) {
        newErrors.validUntil = "End date cannot be earlier than the start date";
        newErrors.validFrom = "Start date cannot be later than the end date";
      } else if (untilDate.getTime() === fromDate.getTime()) {
        newErrors.validUntil = "Start date and end date cannot be the same";
        // Clear any previous error on start date to show only on end date
        delete newErrors.validFrom;
      }
    }

    // Validate applicable products
    if (!formData.applicableProducts) {
      newErrors.applicableProducts = "Please select applicable products";
    }

    // Validate max usage if provided
    if (formData.maxUsage && formData.maxUsage !== "") {
      const usage = parseInt(formData.maxUsage);
      if (isNaN(usage) || usage <= 0) {
        newErrors.maxUsage = "Maximum usage must be a positive number";
      }
    }

    setErrors(newErrors);

    // Debug: Log validation errors
    if (Object.keys(newErrors).length > 0) {
    }

    return { isValid: Object.keys(newErrors).length === 0, errors: newErrors };
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateForm();

    if (!validation.isValid) {
      // Set all errors to show them in the UI
      setErrors(validation.errors);

      // Find the first field with error to scroll to it
      const firstErrorField = Object.keys(validation.errors).find(
        (key) => validation.errors[key]
      );

      if (firstErrorField) {
        // Scroll to the first error field
        const element = document.querySelector(`[name="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare payload according to the required API format
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        discount_type: formData.discountType || "percentage",
        discount_value: parseFloat(formData.discountValue),
        min_order_amount: parseFloat(formData.minOrderAmount),
        max_discount: formData.maxDiscount
          ? parseFloat(formData.maxDiscount)
          : null,
        valid_from: formData.validFrom,
        valid_until: formData.validUntil,
        applicable_products: formData.applicableProducts,
        max_usage: formData.maxUsage ? parseInt(formData.maxUsage) : null,
        is_active: formData.isActive,
      };


      // Make API call to create/update offer
      let response;
      if (mode === "edit" && initialData?.id) {
        response = await api.put(`/vendor/offers/${initialData.id}`, payload);
      } else {
        response = await api.post("/vendor/offers", payload);
      }

      // Show success message
      toast.success(
        `Offer ${mode === "create" ? "created" : "updated"} successfully!`,
        {
          position: "top-right",
          autoClose: 3000,
        }
      );

      // Call the parent onSubmit callback if provided
      if (onSubmit) {
        // Ensure the response data has the correct structure
        const offerData = response.data.data || response.data;
        await onSubmit(offerData);
      }

      onClose();
    } catch (error) {
      console.error("API Error:", error);

      // Handle different types of errors
      let errorMessage = `Failed to ${mode === "create" ? "create" : "update"
        } offer. Please try again.`;

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  // Prepare modal actions
  const modalActions = [
    {
      variant: "outline",
      size: "medium",
      onClick: handleClose,
      children: "Cancel",
      className: "btn_secondary",
      disabled: isSubmitting,
    },
    {
      variant: "primary",
      size: "medium",
      onClick: handleSubmit,
      children: isSubmitting
        ? mode === "create"
          ? "Creating..."
          : "Updating..."
        : mode === "create"
          ? "Create Offer"
          : "Update Offer",
      className: "btn_primary",
      disabled: isSubmitting,
      loading: isSubmitting,
    },
  ];

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={handleClose}
      title={mode === "create" ? "Create New Offer" : "Edit Offer"}
      size="xlarge"
      showFooter={true}
      actions={modalActions}
      className="create_offer_modal"
      closeOnOverlayClick={!isSubmitting}
    >
      <form onSubmit={handleSubmit}>
        {/* Basic Information */}
        <div className="form_section">
          <div className="form_row">
            <div className="form_group">
              <Input
                type="text"
                label="Offer Title"
                placeholder="e.g., Summer Sale 2024"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                disabled={isSubmitting}
                required
                error={!!errors.title}
                errorMessage={errors.title}
                size="large"
              />
            </div>
            <div className="form_group">
              <label className="form_label">Applicable Products <span className="required">*</span></label>
              <Select
                options={applicableProductsOptions}
                value={applicableProductsOptions.find(
                  (option) => option.value === formData.applicableProducts
                )}
                onChange={(selectedOption) =>
                  handleInputChange("applicableProducts", selectedOption.value)
                }
                isDisabled={isSubmitting}
                className="option_select"
                classNamePrefix="react-select"
                placeholder="Select applicable products"
              />
              {
                errors.applicableProducts && (
                  <p className="input-error-message">
                    {errors.applicableProducts}
                  </p>
                )
              }
            </div>
            <div className="form_group">
              <label className="form_label">
                Discount Type <span className="required">*</span>
              </label>
              <Select
                options={discountTypeOptions}
                value={discountTypeOptions.find(
                  (option) => option.value === formData.discountType
                )}
                onChange={(selectedOption) =>
                  handleInputChange("discountType", selectedOption.value)
                }
                isDisabled={isSubmitting}
                className="option_select"
                placeholder="Select discount type"
              />
              {errors.discountType && (
                <div className="input-error-message">{errors.discountType}</div>
              )}
            </div>

            <div className="form_group">
              <Input
                type="number"
                label={`Discount Value ${formData.discountType === "percentage" ? "(%)" : "(₹)"
                  }`}
                placeholder="0"
                value={formData.discountValue}
                onChange={(e) =>
                  handleInputChange("discountValue", e.target.value)
                }
                min="0"
                max={formData.discountType === "percentage" ? "100" : undefined}
                step={formData.discountType === "percentage" ? "0.01" : "1"}
                disabled={isSubmitting}
                required
                error={!!errors.discountValue}
                errorMessage={errors.discountValue}
                size="large"
              />
            </div>
            <div className="form_group">
              <Input
                type="number"
                label="Minimum Order Amount (₹)"
                placeholder="0"
                value={formData.minOrderAmount}
                onChange={(e) =>
                  handleInputChange("minOrderAmount", e.target.value)
                }
                min="0"
                step="1"
                disabled={isSubmitting}
                required={true}
                error={!!errors.minOrderAmount}
                errorMessage={errors.minOrderAmount}
                size="large"
              />
            </div>

            <div className="form_group">
              <Input
                type="number"
                label="Maximum Discount (₹)"
                placeholder="5000"
                value={formData.maxDiscount}
                onChange={(e) =>
                  handleInputChange("maxDiscount", e.target.value)
                }
                min="0"
                step="1"
                disabled={isSubmitting}
                error={!!errors.maxDiscount}
                errorMessage={errors.maxDiscount}
                size="large"
              />
            </div>
            <div className="form_group">
              <label htmlFor="validFrom" className="form_label">
                Start Date <span className="required">*</span>
              </label>
              <Input
                type="date"
                placeholder="Pick a date range"
                value={formData.validFrom}
                size="large"
                onChange={(e) => handleInputChange("validFrom", e.target.value)}
                required
              />
              {errors.validFrom && (
                <div className="error_message">{errors.validFrom}</div>
              )}
            </div>

            <div className="form_group">
              <label htmlFor="validUntil" className="form_label">
                End Date <span className="required">*</span>
              </label>
              <Input
                type="date"
                id="validUntil"
                placeholder="Pick a date range"
                value={formData.validUntil}
                size="large"
                onChange={(e) =>
                  handleInputChange("validUntil", e.target.value)
                }
                required
              />
              {errors.validUntil && (
                <div className="error_message">{errors.validUntil}</div>
              )}
            </div>
            <div className="form_group">
              <Input
                type="textarea"
                label="Description"
                placeholder="Describe your offer in detail..."
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                disabled={isSubmitting}
                required
                error={!!errors.description}
                errorMessage={errors.description}
                size="large"
                rows="3"
              />
            </div>

            <div className="form_group">
              <Input
                type="number"
                label="Maximum Usage"
                placeholder="100"
                value={formData.maxUsage}
                onChange={(e) => handleInputChange("maxUsage", e.target.value)}
                min="1"
                step="1"
                disabled={isSubmitting}
                error={!!errors.maxUsage}
                errorMessage={errors.maxUsage}
                size="large"
              />
            </div>
          </div>
        </div>
      </form>
    </CustomModal>
  );
};

export default CreateOfferModal;
