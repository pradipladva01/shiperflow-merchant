import * as Yup from "yup";

export const productValidationSchema = Yup.object({
  // Basic Information Validation
  productName: Yup.string()
    .required("Product name is required")
    .min(2, "Product name must be at least 2 characters")
    .max(100, "Product name must be less than 100 characters"),
  isBrandedProduct: Yup.boolean(),
  brandName: Yup.string().when("isBrandedProduct", {
    is: true,
    then: (schema) => schema.required("Brand name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  sku: Yup.string()
    .required("SKU is required")
    .min(3, "SKU must be at least 3 characters")
    .max(50, "SKU must be less than 50 characters"),
  parentCategory: Yup.mixed()
    .required("Parent category is required")
    .nullable()
    .test("is-valid-selection", "Parent category is required", (value) => {
      if (value === null || value === undefined) return false;
      // Check if it's a react-select object with value property
      if (
        typeof value === "object" &&
        value.value !== null &&
        value.value !== undefined
      ) {
        return true;
      }
      return false;
    }),
  childCategory: Yup.mixed()
    .required("Child category is required")
    .nullable()
    .test("is-valid-selection", "Child category is required", (value) => {
      if (value === null || value === undefined) return false;
      // Check if it's a react-select object with value property
      if (
        typeof value === "object" &&
        value.value !== null &&
        value.value !== undefined
      ) {
        return true;
      }
      return false;
    }),
  subCategory: Yup.mixed()
    .required("Sub category is required")
    .nullable()
    .test("is-valid-selection", "Sub category is required", (value) => {
      if (value === null || value === undefined) return false;
      // Check if it's a react-select object with value property
      if (
        typeof value === "object" &&
        value.value !== null &&
        value.value !== undefined
      ) {
        return true;
      }
      return false;
    }),
  description: Yup.string()
    .required("Description is required")
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be less than 1000 characters"),

  // Pricing & Inventory Validation
  basePrice: Yup.number().when("hasProductVariants", {
    is: false,
    then: (schema) =>
      schema.required("Base price is required").min(0.01, "Required"),
    otherwise: (schema) => schema.nullable(),
  }),
  // discountPercentage: Yup.number().when("hasProductVariants", {
  //   is: false,
  //   then: (schema) =>
  //     schema
  //       .min(0, "Discount percentage cannot be negative")
  //       .max(100, "Discount percentage cannot exceed 100%"),
  //   otherwise: (schema) => schema.nullable(),
  // }),
  gstRate: Yup.mixed().when("hasProductVariants", {
    is: false,
    then: (schema) => schema.required("GST rate is required").nullable(),
    otherwise: (schema) => schema.nullable(),
  }),
  finalPrice: Yup.number().when("hasProductVariants", {
    is: false,
    then: (schema) => schema.min(0, "Final price cannot be negative"),
    otherwise: (schema) => schema.nullable(),
  }),

  // Inventory & Lead Time Validation
  stockQuantity: Yup.mixed().when("hasProductVariants", {
    is: false,
    then: (schema) =>
      schema
        .transform((value, originalValue) => {
          // Handle empty string or null
          if (
            originalValue === "" ||
            originalValue === null ||
            originalValue === undefined
          ) {
            return null;
          }
          const num = Number(originalValue);
          return isNaN(num) ? null : num;
        })
        .required("Stock quantity is required")
        .test(
          "is-number",
          "Stock quantity must be a valid number",
          function (value) {
            if (value === null || value === undefined) return false;
            return !isNaN(value);
          }
        )
        .test(
          "min-value",
          "Stock quantity cannot be less than 10",
          function (value) {
            if (value === null || value === undefined) return false;
            return Number(value) >= 10;
          }
        )
        .test(
          "max-value",
          "Stock quantity must be less than 999,999",
          function (value) {
            if (value === null || value === undefined) return false;
            return Number(value) < 999999;
          }
        ),
    otherwise: (schema) => schema.nullable().transform(() => null),
  }),

  leadTime: Yup.number()
    .transform((value, originalValue) =>
      originalValue === "" ? undefined : value
    )
    .typeError("Dispatch time must be a number")
    .required("Dispatch time is required")
    .min(0, "Dispatch time cannot be negative")
    .max(365, "Dispatch time cannot exceed 365 days")
    .integer("Dispatch time must be a whole number"),

  // Media & Images Validation
  productImages: Yup.array()
    .min(1, "Product image is required")
    .max(5, "Maximum 5 images allowed"),

  // Product Variants Validation
  hasProductVariants: Yup.boolean(),
  attributes: Yup.array().when("hasProductVariants", {
    is: true,
    then: (schema) =>
      schema
        .min(1, "At least one attribute is required")
        .of(
          Yup.object().shape({
            name: Yup.string().required("Attribute name is required"),
            values: Yup.array()
              .of(Yup.string().required("Attribute value is required"))
              .min(1, "At least one attribute value is required"),
          })
        )
        .test("attributes-valid", "Attributes are required", function (value) {
          if (!this.parent.hasProductVariants) return true;
          return (
            value &&
            value.length > 0 &&
            value.every(
              (attr) =>
                attr &&
                attr.name &&
                attr.name.trim() !== "" &&
                attr.values &&
                attr.values.length > 0 &&
                attr.values.every((v) => v && v.trim() !== "")
            )
          );
        }),
    otherwise: (schema) => schema.nullable(),
  }),
  variants: Yup.array().when("hasProductVariants", {
    is: true,
    then: (schema) =>
      schema
        .test(
          "variants-required",
          "At least one variant is required",
          function (value) {
            if (!this.parent.hasProductVariants) return true;
            return value && value.length > 0;
          }
        )
        .of(
          Yup.object().shape({
            base_price: Yup.number()
              .required("Base price is required")
              .min(0.01, "Base price is required")
              .max(99999999, "Base price is required"),
            discount: Yup.number()
              .min(0, "Discount cannot be negative")
              .max(100, "Discount cannot exceed 100%")
              .nullable(),
            stock: Yup.number()
              .required("Stock is required")
              .when("$isEditMode", {
                is: false,
                then: (schema) =>
                  schema.min(10, "Stock cannot be less than 10"),
                otherwise: (schema) =>
                  schema.min(0, "Stock cannot be negative"),
              }),
          })
        ),
  }),

  // Update the attribute validations to be more defensive
  // In validationSchema.js
  attributeName: Yup.string().test(
    "attribute-name-required",
    "Attribute name is required",
    function (value) {
      const { hasProductVariants, attributes = [] } = this.parent;
      if (!hasProductVariants) return true;
      if (attributes && attributes.length > 0) return true;
      return !!(value && value.trim());
    }
  ),
  attributeValues: Yup.string().test(
    "attribute-values-required",
    "Attribute values are required",
    function (value) {
      const { hasProductVariants, attributes = [] } = this.parent;
      if (!hasProductVariants) return true;
      if (attributes && attributes.length > 0) return true;
      return !!(value && value.trim());
    }
  ),

  // Specifications Validation
  specifications: Yup.array()
    .min(1, "At least 1 specification field is required")
    .test(
      "specifications-values-required",
      "Please enter values for all specification fields",
      function (value) {
        if (!value || value.length === 0) return false;
        // Check if all specifications have values
        return value.every(
          (spec) =>
            spec &&
            spec.value &&
            typeof spec.value === "string" &&
            spec.value.trim() !== ""
        );
      }
    )
    .of(
      Yup.object().shape({
        id: Yup.string(),
        label: Yup.string().required("Specification label is required"),
        value: Yup.string()
          .required("Specification value is required")
          .test(
            "not-empty",
            "Specification value cannot be empty",
            function (value) {
              return value && value.trim() !== "";
            }
          ),
      })
    ),
});
