import * as Yup from "yup";

export const kycValidationSchema = Yup.object({
  // company_legal_name: Yup.string().required("Legal business name is required"),
  trade_name: Yup.string().required("Trade name is required"),
  // business_entity_type: Yup.mixed().required("Business entity type is required"),
  // year_of_establishment: Yup.string().required("Year of establishment is required"),
  // business_category: Yup.mixed().required("Business category is required"),
  // pan_number: Yup.string()
  //   .required("PAN number is required")
  //   .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number format"),
  gstin: Yup.string().required("GST number is required"),
  gstVerified: Yup.boolean()
    .oneOf([true], "Please verify GST")
    .required("Please verify GST"),
  iec_code: Yup.string().when("business_category", {
    is: (category) => category?.value === "import_export",
    then: (schema) => schema.required("IEC code is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  cin: Yup.string().when("business_entity_type", {
    is: (entity) =>
      entity?.value === "private_limited" || entity?.value === "public_limited",
    then: (schema) =>
      schema
        .required("CIN is required")
        .matches(
          /^[A-Z]{1}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/,
          "Invalid CIN format. Example of a valid CIN: U12345MH2020PTC098765."
        ),
    otherwise: (schema) => schema.notRequired(),
  }),
  // Contact Information Validation
  primary_contact_name: Yup.string()
    .min(2, "Primary contact name must be at least 2 characters")
    .max(50, "Primary contact name must be less than 50 characters")
    .matches(
      /^[a-zA-Z\s]+$/,
      "Primary contact name can only contain letters and spaces"
    )
    .required("Primary contact name is required"),
  owner_name: Yup.string()
    .min(2, "Owner name must be at least 2 characters")
    .max(50, "Owner name must be less than 50 characters")
    .matches(/^[a-zA-Z\s]+$/, "Owner name can only contain letters and spaces")
    .required("Owner name is required"),
  email: Yup.string()
    .required("Email is required")
    .test("email-validation", "Please enter a valid email", function (value) {
      if (!value) return true;

      const email = value.trim();

      const atCount = (email.match(/@/g) || []).length;
      if (atCount === 0) {
        return this.createError({
          message: "Email must contain @ symbol",
        });
      }
      if (atCount > 1) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      const parts = email.split("@");
      const localPart = parts[0];
      const domainPart = parts[1];

      if (!localPart || !domainPart) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }
      if (/\s/.test(localPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (!/^[a-zA-Z0-9._-]+$/.test(localPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (/<[^>]*>/.test(email)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (/\$/.test(domainPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (localPart.startsWith(".")) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (localPart.endsWith(".")) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (/\.\./.test(localPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (!/\./.test(domainPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (domainPart.endsWith("-")) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (domainPart.startsWith("-")) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      const domainParts = domainPart.split(".");
      const mainDomain = domainParts[0];
      if (mainDomain && /^\d+$/.test(mainDomain)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (/\.\./.test(domainPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      if (!/^[a-zA-Z0-9.-]+$/.test(domainPart)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      const tld = domainParts[domainParts.length - 1];
      if (!tld || tld.length < 2 || !/^[a-zA-Z]+$/.test(tld)) {
        return this.createError({
          message: "Please enter a valid email",
        });
      }

      return true;
    }),
  mobile_number: Yup.string()
    .matches(/^\d{10}$/, "Mobile number must be 10 digits")
    .test(
      "valid-indian-mobile",
      "Please enter a valid Indian mobile number",
      function (value) {
        if (!value) return true;
        return /^[6-9]\d{9}$/.test(value);
      }
    )
    .required("Mobile number is required"),
  alternative_number: Yup.string()
    .nullable()
    .notRequired()
    .test(
      "alternative-number-format",
      "Alternative number must be 10 digits",
      function (value) {
        if (!value || value.trim() === "") return true;
        return /^\d{10}$/.test(value);
      }
    )
    .test(
      "valid-indian-mobile",
      "Please enter a valid Indian mobile number",
      function (value) {
        if (!value || value.trim() === "") return true;
        return /^[6-9]\d{9}$/.test(value);
      }
    )
    .test(
      "different-from-mobile",
      "Alternative number must be different from mobile number",
      function (value) {
        if (!value || value.trim() === "") return true;
        return value !== this.parent.mobile_number;
      }
    ),
  whatsapp_number: Yup.string()
    .nullable()
    .notRequired()
    .test(
      "whatsapp-number-format",
      "WhatsApp number must be 10 digits",
      function (value) {
        if (!value || value.trim() === "") return true;
        return /^\d{10}$/.test(value);
      }
    )
    .test(
      "valid-indian-mobile",
      "Please enter a valid Indian mobile number",
      function (value) {
        if (!value || value.trim() === "") return true;
        return /^[6-9]\d{9}$/.test(value);
      }
    ),

  // country: Yup.mixed().required("Country is required"),
  // state: Yup.mixed()
  //   .required("State is required")
  //   .test("state-required", "State is required", function (value) {
  //     return value !== null && value !== undefined && value !== "";
  //   }),
  // city: Yup.mixed()
  //   .required("City is required")
  //   .test("city-required", "City is required", function (value) {
  //     return value !== null && value !== undefined && value !== "";
  //   }),
  // factory_address: Yup.string()
  //   .required("Address is required")
  //   .min(10, "Address must be at least 10 characters"),
  // pincode: Yup.string()
  //   .matches(/^\d{6}$/, "Pincode must be exactly 6 digits")
  //   .required("Pincode is required"),
  addressLine2: Yup.string(),
  landmark: Yup.string(),
  // is_same_as_primary: Yup.boolean(),
  // Products Capacity Validation
  product_categories: Yup.array()
    .of(Yup.object())
    .min(1, "Please select at least one product category")
    .required("Product categories are required"),
  brands_detail: Yup.string()
    .optional("Brand details are required"),
  // brands_detail: Yup.string()
  //   .required("Brand details are required")
  //   // .min(10, "Brand details must be at least 10 characters")
  //   .max(500, "Brand details must be less than 500 characters"),
  geographic_areas_served: Yup.mixed()
    .test(
      "is-valid-option",
      "Geographic areas served are required",
      function (value) {
        return (
          value !== null &&
          value !== undefined &&
          (value.value !== undefined ||
            (Array.isArray(value) && value.length > 0))
        );
      }
    )
    .required("Geographic areas served are required"),
  manufacturing_capacity_text: Yup.string()
      .optional("Manufacturing capacity is required"),
  // manufacturing_capacity_text: Yup.string()
  //   .required("Manufacturing capacity is required")
  //   .min(1, "Manufacturing capacity is required"),
  serving_capacity: Yup.string()
    .required("Serving capacity is required")
    .min(1, "Serving capacity is required"),
  // manufacturing_capacity: Yup.mixed().required(
  //   "Manufacturing capacity document is required"
  // ),
  // current_major_clients: Yup.mixed().required(
  //   "Current major clients list is required"
  // ),

  // Financial Information Validation
  registered_name_with_bank: Yup.string()
    .required("Registered name with bank is required")
    .min(2, "Registered name must be at least 2 characters"),
  bank_name: Yup.string()
    .required("Bank name is required")
    .min(2, "Bank name must be at least 2 characters"),
  account_number: Yup.string()
    .required("Account number is required")
    .matches(/^\d{9,18}$/, "Account number cannot exceed 18 digits")
    // .min(18, "Account number must be at least 18 digits")
    .max(18, "Account number must be at most 18 digits"),

  confirm_account_number: Yup.string()
    .required("Confirm account number is required")
    .matches(/^\d{9,18}$/, "Confirm account number must be 18 digits")
    // .min(18, "Confirm account number must be at least 18 digits")
    .max(18, "Confirm account number must be at most 18 digits")
    .test("account-match", "Account numbers do not match", function (value) {
      return value === this.parent.account_number;
    }),
  ifsc_code: Yup.string()
    .required("IFSC code is required")
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code format"),
  branch_name: Yup.string()
    .required("Branch name is required")
    .min(3, "Branch name must be at least 3 characters"),
  annual_turnover_range: Yup.mixed()
    .test(
      "is-valid-option",
      "Annual turnover range is required",
      function (value) {
        if (!value) return false;
        // Check if it's a valid select option object
        if (typeof value === "object" && value !== null) {
          return (
            value.value !== undefined ||
            (Array.isArray(value) && value.length > 0)
          );
        }
        return false;
      }
    )
    .required("Annual turnover range is required"),
  // .nullable()
  // .required("Annual turnover range is required")
  // .test('is-valid-range', 'Annual turnover range is required', function(value) {
  //   return value !== null && value !== undefined;
  // }),
  testing_facility_available: Yup.mixed().required(
    "Compliance Quality option must be selected"
  ),
  terms_and_conditions: Yup.array()
    .min(1, "Terms and Conditions document is required")
    .required("Terms and Conditions document is required"),
  non_disclosure_agreement: Yup.array()
    .min(1, "Non Disclosure Agreement document is required")
    .required("Non Disclosure Agreement document is required"),
  photograph_holding_gst_certificate: Yup.array()
    .min(1, "Photograph Holding GST Certificate is required")
    .required("Photograph Holding GST Certificate is required"),
  gst_certificate: Yup.array()
    .min(1, "GST Certificate is required")
    .required("GST Certificate is required"),
  pan_card: Yup.array()
    .min(1, "PAN Card is required")
    .required("PAN Card is required"),
  company_registration: Yup.array()
    .min(1, "Company Registration Certificate is required")
    .required("Company Registration Certificate is required"),
  company_image: Yup.array()
    .min(1, "Company Image is required")
    .required("Company Image is required"),
  cancelled_cheque: Yup.array()
    .min(1, "Cancelled Cheque is required")
    .required("Cancelled Cheque is required"),
  address_proof: Yup.array()
    .min(1, "Address Proof is required")
    .required("Address Proof is required"),
  product_catalogs: Yup.array()
    .min(1, "Product Catalogs are required")
    .required("Product Catalogs are required"),
  price_lists: Yup.array()
    .nullable()
    .notRequired(),
    // .min(1, "Price Lists are required")
    // .required("Price Lists are required"),

  // Conditional validations based on business entity
  msme_registration: Yup.array().when("business_entity_type", {
    is: (entity) => entity?.value === "proprietorship",
    then: (schema) =>
      schema
        .min(1, "MSME Registration Certificate is required")
        .required("MSME Registration Certificate is required"),
    otherwise: (schema) => schema,
  }),
  cin_certificate: Yup.array().when("business_entity_type", {
    is: (entity) => entity?.value === "llp",
    then: (schema) =>
      schema
        .min(1, "CIN Certificate is required")
        .required("CIN Certificate is required"),
    otherwise: (schema) => schema,
  }),
  // form_g: Yup.array().when("business_entity_type", {
  //   is: (entity) => entity?.value === "partnership",
  //   then: (schema) =>
  //     schema.min(1, "Form G is required").required("Form G is required"),
  //   otherwise: (schema) => schema,
  // }),
  register_of_firms: Yup.array().when("business_entity_type", {
    is: (entity) => entity?.value === "partnership",
    then: (schema) =>
      schema
        .min(1, "Registrar of Firms / Partnership deed is required")
        .required("Registrar of Firms / Partnership deed is required"),
    otherwise: (schema) => schema,
  }),

  // Conditional validations based on business category
  iso_certification: Yup.array().when("business_category", {
    is: (category) =>
      category?.value === "manufacturing" ||
      category?.value === "import_export",
    then: (schema) =>
      schema
        .min(1, "ISO Certification is required")
        .required("ISO Certification is required"),
    otherwise: (schema) => schema,
  }),
  quality_certificates: Yup.array().when("business_category", {
    is: (category) =>
      category?.value === "manufacturing" ||
      category?.value === "import_export",
    then: (schema) =>
      schema
        .min(1, "Quality Certificates are required")
        .required("Quality Certificates are required"),
    otherwise: (schema) => schema,
  }),
  // iec_certificate: Yup.array()
  //   .when("business_category", {
  //     is: (category) => category?.value === "import_export",
  //     then: (schema) => schema.min(1, "Import Export Code (IEC) is required").required("Import Export Code (IEC) is required"),
  //     otherwise: (schema) => schema,
  //   }),

  signature: Yup.array()
    .min(1, "Signature document is required")
    .required("Signature document is required"),

  // Final Declaration Security Validation
  // is_anti_fraud_declared: Yup.boolean()
  //   .oneOf([true], "Anti-fraud declaration must be accepted")
  //   .required("Anti-fraud declaration is required"),
  // is_terms_accepted: Yup.boolean()
  //   .oneOf([true], "Terms and conditions must be accepted")
  //   .required("Terms and conditions acceptance is required"),
  // is_nda_accepted: Yup.boolean()
  //   .oneOf([true], "Non-disclosure agreement must be accepted")
  //   .required("Non-disclosure agreement acceptance is required"),
});
