export const business_entity_typeOptions = [
  { value: "private_limited", label: "Private Limited " },
  { value: "llp", label: "Limited Liability Partnership (LLP)" },
  { value: "partnership", label: "Partnership Firm" },
  { value: "proprietorship", label: "Proprietorship" },
  { value: "public_limited", label: "Public Limited " },
  { value: "hindu_undivided_family", label: "Hindu Undivided Family " },
];
export const annualTurnoverRangeOptions = [
  { value: "0_1000000", label: "0 - 10 Lakhs" },
  { value: "1000000_5000000", label: "10 - 50 Lakhs" },
  { value: "5000000_10000000", label: "50 Lakhs - 1 Crore" },
  { value: "10000000_50000000", label: "1 Crore - 5 Crore" },
  { value: "50000000_plus", label: "5 Crore +" },
];
export const complianceQualityOptions = [
  { value: "yes_in_house", label: "Yes - In-house testing facility" },
  { value: "no_third_party", label: "No - Third-party testing only" },
  {
    value: "partial_in_house",
    label: "Partial - Some tests in-house, some third-party",
  },
];

export const qualityCertificationsOptions = [
  { value: "iso_9001", label: "ISO 9001:2015" },
  { value: "iso_14001", label: "ISO 14001:2015" },
  { value: "iso_45001", label: "ISO 45001:2018" },
  { value: "iso_22000", label: "ISO 22000:2018" },
  { value: "haccp", label: "HACCP" },
  { value: "fssai", label: "FSSAI" },
  { value: "bureau_veritas", label: "Bureau Veritas" },
  { value: "sgs", label: "SGS" },
  { value: "intertek", label: "Intertek" },
  { value: "other", label: "Other" },
];

export const complianceStandardsOptions = [
  { value: "gmp", label: "Good Manufacturing Practices (GMP)" },
  { value: "haccp", label: "Hazard Analysis Critical Control Points (HACCP)" },
  { value: "fda", label: "FDA Compliance" },
  { value: "ce_marking", label: "CE Marking" },
  { value: "rohs", label: "RoHS Compliance" },
  { value: "reach", label: "REACH Compliance" },
  { value: "kosher", label: "Kosher Certification" },
  { value: "halal", label: "Halal Certification" },
  { value: "organic", label: "Organic Certification" },
  { value: "fair_trade", label: "Fair Trade" },
  { value: "other", label: "Other" },
];

export const business_categoryOptions = [
  { value: "manufacturing", label: "Manufacturing" },
  { value: "trading", label: "Trading" },
  { value: "services", label: "Services" },
  { value: "import_export", label: "Import & Export" },
];

export const product_categoriesOptions = [
  { value: "electronics", label: "Electronics & Gadgets" },
  { value: "fashion", label: "Fashion & Apparel" },
  { value: "home_garden", label: "Home & Garden" },
  { value: "beauty_health", label: "Beauty & Health" },
  { value: "sports_outdoors", label: "Sports & Outdoors" },
  { value: "books_media", label: "Books & Media" },
  { value: "toys_games", label: "Toys & Games" },
  { value: "automotive", label: "Automotive" },
  { value: "food_beverages", label: "Food & Beverages" },
  { value: "jewelry_watches", label: "Jewelry & Watches" },
  { value: "office_supplies", label: "Office Supplies" },
  { value: "pet_supplies", label: "Pet Supplies" },
  { value: "baby_kids", label: "Baby & Kids" },
  { value: "industrial_supplies", label: "Industrial Supplies" },
  { value: "other", label: "Other" },
];
export const geographic_areas_servedOptions = [
  { value: "india", label: "India" },
  { value: "international", label: "International" },
  { value: "other", label: "Other" },
];

export const kycInitialValues = {
  // Legal Business Details
  company_legal_name: "",
  trade_name: "",
  business_entity_type: null,
  year_of_establishment: "",
  business_category: null,
  gstin: "",
  gstVerified: false,
  pan_number: "",
  iec_code: "",
  cin: "",

  // Contact Information
  primary_contact_name: "",
  owner_name: "",
  email: "",
  mobile_number: "",
  alternative_number: "",
  whatsapp_number: "",
  country: null,
  state: null,
  city: null,
  factory_address: "",
  pincode: "",
  landmark: "",
  // is_same_as_primary: false,

  // Products Capacity
  product_categories: [],
  brands_detail: "",
  geographic_areas_served: [],
  manufacturing_capacity_text: "",
  serving_capacity: "",
  manufacturing_capacity: [],
  current_major_clients: [],

  // Financial Information
  registered_name_with_bank: "",
  bank_name: "",
  account_number: "",
  confirm_account_number: "",
  ifsc_code: "",
  branch_name: "",
  annual_turnover_range: [],

  // Compliance Quality
  quality_certification_details: [],
  quality_audit_report: [],
  testing_facility_available: null,

  // Document Uploads
  terms_and_conditions: [],
  non_disclosure_agreement: [],
  photograph_holding_gst_certificate: [],
  msme_registration: [],
  iso_certification: [],
  cin_certificate: [],
  // form_g: [],
  register_of_firms: [],
  gst_certificate: [],
  pan_card: [],
  company_registration: [],
  cancelled_cheque: [],
  address_proof: [],
  product_catalogs: [],
  price_lists: [],
  quality_certificates: [],
  // iec_certificate: [],
  company_image: [],

  // Legacy fields for backward compatibility
  is_anti_fraud_declared: false,
  is_terms_accepted: false,
  is_nda_accepted: false,
  signature: [],
};
