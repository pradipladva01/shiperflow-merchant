import React, { useEffect } from "react";
import Input from "../../../components/Input";
import { formatIndianCurrency } from "../../../common/common-functions";

const InvenoryLeadTime = ({ formik }) => {
  // Check if product variants are present
  const hasVariants =
    formik.values.hasProductVariants &&
    formik.values.attributes &&
    formik.values.attributes.length > 0;

  // Clear stockQuantity error when variants are enabled
  useEffect(() => {
    if (hasVariants && formik.errors.stockQuantity) {
      const newErrors = { ...formik.errors };
      delete newErrors.stockQuantity;
      formik.setErrors(newErrors);
      // Also clear the touched state to prevent error display
      const newTouched = { ...formik.touched };
      delete newTouched.stockQuantity;
      formik.setTouched(newTouched);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasVariants]);

  // Calculate inventory value based on stock quantity and final price
  const calculateInventoryValue = () => {
    const stockQuantity = parseFloat(formik.values.stockQuantity) || 0;
    const finalPrice = parseFloat(formik.values.finalPrice) || 0;
    return stockQuantity * finalPrice;
  };

  // Calculate expected delivery time based on lead time
  const calculateExpectedDelivery = () => {
    const leadTime = parseFloat(formik.values.leadTime) || 0;
    const minDays = leadTime + 2; // Lead time + 2 days minimum
    const maxDays = leadTime + 5; // Lead time + 5 days maximum
    return { minDays, maxDays };
  };

  // Determine stock level based on quantity
  const getStockLevel = () => {
    const stockQuantity = parseFloat(formik.values.stockQuantity) || 0;
    if (stockQuantity >= 50) return { level: "High Stock", color: "high" };
    if (stockQuantity >= 20) return { level: "Medium Stock", color: "medium" };
    return { level: "Low Stock", color: "low" };
  };

  const inventoryValue = calculateInventoryValue();
  const expectedDelivery = calculateExpectedDelivery();
  const stockLevel = getStockLevel();

  return (
    <>
      <div className="form_main">
        <div className=" input_form_main">
          <div className="input_main">
            <Input
              label="Stock Quantity"
              type="text"
              variant="large"
              name="stockQuantity"
              className="form-control"
              placeholder={
                hasVariants
                  ? "Stock managed per variant"
                  : "Enter stock quantity"
              }
              value={hasVariants ? "" : formik.values.stockQuantity}
              onChange={(e) => {
                const value = e.target.value;

                // Allow empty
                if (value === "") {
                  formik.setFieldValue("stockQuantity", "");
                  return;
                }

                // Allow numbers with optional decimal
                if (!/^\d*\.?\d*$/.test(value)) return;

                // Allow max 2 decimals
                if (value.includes(".")) {
                  const [, decimals] = value.split(".");
                  if (decimals.length > 2) return;
                }

                formik.setFieldValue("stockQuantity", value);
              }}
              onBlur={(e) => {
                const value = formik.values.stockQuantity;

                if (value !== "") {
                  formik.setFieldValue(
                    "stockQuantity",
                    Number(value).toFixed(2)
                  );
                }
                formik.handleBlur(e);
              }}
              error={
                formik.touched.stockQuantity && formik.errors.stockQuantity
              }
              errorMessage={
                formik.touched.stockQuantity && formik.errors.stockQuantity
              }
              required={!hasVariants}
              disabled={hasVariants}
            />

            {hasVariants && (
              <div className="form-text text-info">
                <i className="fas fa-info-circle"></i>
                Stock quantity is managed individually for each product variant.
                Go to the "Product Variants" tab to set stock for each variant.
              </div>
            )}
          </div>
          <div className="input_main">
            <Input
              label="Dispatch Time (Days)"
              type="number"
              variant="large"
              name="leadTime"
              className="form-control"
              placeholder="Enter lead time in days"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.leadTime}
              error={formik.touched.leadTime && formik.errors.leadTime}
              errorMessage={formik.touched.leadTime && formik.errors.leadTime}
              required
            />
            <div className="form-text">
              Time required to fulfill orders after payment
            </div>
          </div>
        </div>
        <div className="inventory-summary-cards">
          <div className="summary-card">
            <div className="card-value current-stock">
              {hasVariants
                ? "Per Variant"
                : formik.values.stockQuantity
                ? parseFloat(formik.values.stockQuantity).toFixed(2)
                : "0.00"}
            </div>
            <div className="card-label">Current Stock</div>
            {!hasVariants && (
              <div className={`stock-level-badge ${stockLevel.color}`}>
                {stockLevel.level}
              </div>
            )}
            {hasVariants && (
              <div className="stock-level-badge variant-info">
                Managed per variant
              </div>
            )}
          </div>

          <div className="summary-card">
            <div className="card-value lead-time">
              {formik.values.leadTime || 0}
            </div>
            <div className="card-label">Dispatch Time (Days)</div>
          </div>

          <div className="summary-card">
            <div className="card-value inventory-value">
              {hasVariants
                ? "Per Variant"
                : `₹${formatIndianCurrency(inventoryValue)}`}
            </div>
            <div className="card-label">Inventory Value</div>
          </div>
        </div>
        {/* <div className="inventory-tips">
          <div className="tips-header">
            <span className="tips-icon">📄</span>
            <span className="tips-title">Inventory Tips</span>
          </div>
          <ul className="tips-list">
            <li>Maintain at least 100 units for consistent availability</li>
            <li>Dispatch time affects customer satisfaction - be realistic</li>
            <li>Low stock products get lower search ranking</li>
          </ul>
        </div> */}
      </div>
    </>
  );
};

export default InvenoryLeadTime;
