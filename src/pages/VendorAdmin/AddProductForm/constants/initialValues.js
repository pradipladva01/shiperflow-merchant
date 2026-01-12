export const productInitialValues = {
  // Basic Information
  productName: "",
  sku: "",
  category: null,
  childCategory: null,
  subCategory: null,
  description: "",
  isBrandedProduct: false,
  brandName: "",
  isCommodityProduct: false,
  shareWithOtherVendors: false,
  hasProductVariants: false,
  hsn_code: "",
  commission_rate: "",

  // Dimensions
  item_height: "",
  item_height_unit_of_measure: "",
  item_length: "",
  item_length_unit_of_measure: "",
  item_width: "",
  item_width_unit_of_measure: "",
  item_weight: "",
  item_weight_unit_of_measure: "",
  material_fragile: null,
  pack_type:null,

  // Pricing & Inventory
  basePrice: "",
  discountPercentage: "",
  gstRate: null,
  finalPrice: 0,

  // Inventory & Lead Time
  stockQuantity: "",
  leadTime: "",

  // Product Variants
  attributeName: "",
  attributeValues: "",
  attributes: [],
  variants: [],

  // Specifications
  specifications: [],

  // Media & Images (single image only)
  productImages: [],
};
