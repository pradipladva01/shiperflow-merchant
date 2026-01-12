import React, { useEffect, useState } from "react";
import Input from "../../../components/Input";
import { formatIndianCurrency } from "../../../common/common-functions";
import Select from "react-select";

const PricingInventory = ({ formik, hasAttributes = false }) => {
  const [isBasePriceFocused, setIsBasePriceFocused] = useState(false);
  const gstRateOptions = [
    { value: "0", label: "0%" },
    { value: "5", label: "5%" },
    { value: "12", label: "12%" },
    { value: "18", label: "18%" },
    { value: "28", label: "28%" },
  ];

  // Calculate final price
  const calculateFinalPrice = () => {
    const basePrice = parseFloat(formik.values.basePrice) || 0;
    const gstRate = parseFloat(formik.values.gstRate?.value) || 0;
    const discountPercentage =
      parseFloat(formik.values.discountPercentage) || 0;

    // Formula: Final Price = Base Price × (1 + GST Rate/100) × (1 - Discount/100)
    const priceWithGst = basePrice * (1 + gstRate / 100);
    const finalPrice = priceWithGst * (1 - discountPercentage / 100);

    return {
      finalPrice: parseFloat(finalPrice.toFixed(2)), // Round to 2 decimal places
      gstAmount: (((basePrice * gstRate) / 100) * 100) / 100,
      basePrice: basePrice,
    };
  };

  const priceCalculation = calculateFinalPrice();

  // Update final price when base price, GST rate, or discount changes
  useEffect(() => {
    const { finalPrice } = calculateFinalPrice();
    formik.setFieldValue("finalPrice", finalPrice);
  }, [
    formik.values.basePrice,
    formik.values.gstRate,
    formik.values.discountPercentage,
  ]);

  return (
    <>
      <div className="form_main pricing_inventory_form">
        <div className=" input_form_main_2">
          <div className="input_main">
            <Input
              label="Base Price (excluding GST)"
              type="number"
              variant="large"
              name="basePrice"
              className="form-control"
              placeholder="Enter base price"
              step="0.01"
              onFocus={() => setIsBasePriceFocused(true)}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "") {
                  formik.setFieldValue("basePrice", "");
                } else if (value === "." || value.endsWith(".")) {
                  formik.setFieldValue("basePrice", value);
                } else {
                  const num = parseFloat(value);
                  if (!isNaN(num) && num >= 0) {
                    const parts = value.split(".");
                    if (parts.length === 2 && parts[1].length > 2) {
                      formik.setFieldValue(
                        "basePrice",
                        parts[0] + "." + parts[1].substring(0, 2)
                      );
                    } else {
                      formik.setFieldValue("basePrice", value);
                    }
                  }
                }
              }}
              onBlur={(e) => {
                setIsBasePriceFocused(false);
                if (
                  formik.values.basePrice !== "" &&
                  formik.values.basePrice !== "."
                ) {
                  const num = parseFloat(formik.values.basePrice);
                  if (!isNaN(num) && num >= 0) {
                    const formattedValue = parseFloat(num.toFixed(2));
                    formik.setFieldValue("basePrice", formattedValue);
                  }
                }
                formik.handleBlur(e);
              }}
              value={
                isBasePriceFocused ||
                formik.values.basePrice === "" ||
                formik.values.basePrice === "."
                  ? formik.values.basePrice
                  : (() => {
                      const num = parseFloat(formik.values.basePrice);
                      return !isNaN(num) ? num.toFixed(2) : "";
                    })()
              }
              error={formik.touched.basePrice && formik.errors.basePrice}
              errorMessage={formik.touched.basePrice && formik.errors.basePrice}
              disabled={false}
              required
            />
          </div>
          <div className="input_main">
            <Input
              label="Discount Percentage"
              type="number"
              variant="large"
              name="discountPercentage"
              className="form-control"
              placeholder="Enter discount percentage"
              onChange={(e) => {
                const value = e.target.value;
                if (value === "") {
                  formik.setFieldValue("discountPercentage", "");
                } else {
                  const num = parseFloat(value);
                  if (!isNaN(num)) {
                    formik.setFieldValue(
                      "discountPercentage",
                      Math.min(100, Math.max(0, num))
                    );
                  }
                }
              }}
              onBlur={(e) => {
                if (formik.values.discountPercentage !== "") {
                  formik.setFieldValue(
                    "discountPercentage",
                    parseFloat(formik.values.discountPercentage)
                  );
                }
                formik.handleBlur(e);
              }}
              value={formik.values.discountPercentage}
              error={
                formik.touched.discountPercentage &&
                formik.errors.discountPercentage
              }
              errorMessage={
                formik.touched.discountPercentage &&
                formik.errors.discountPercentage
              }
              disabled={false}
            />
          </div>
          <div className="input_main">
            <label className="form-label">
              GST Rate <span>*</span>
            </label>
            <Select
              variant="large"
              name="gstRate"
              options={gstRateOptions}
              value={formik.values.gstRate}
              onChange={(option) => formik.setFieldValue("gstRate", option)}
              onBlur={() => formik.setFieldTouched("gstRate", true)}
              className="option_select"
              placeholder="Auto-filled from sub-category"
              isDisabled={true}
              error={formik.touched.gstRate && formik.errors.gstRate}
              errorMessage={formik.touched.gstRate && formik.errors.gstRate}
            />
          </div>
        </div>

        <div className="input_form_main">
          <div className="input_main">
            <label className="form-label">Calculation</label>
            <div className="final-price-display">
              <span className="price">
                Base: ₹
                {formatIndianCurrency(priceCalculation.basePrice.toFixed(2))} +
                GST ({formik.values.gstRate?.label || "0%"}): ₹
                {formatIndianCurrency(priceCalculation.gstAmount.toFixed(2))}
              </span>
            </div>
          </div>
          <div className="input_main">
            <label className="form-label">
              Final Price (including GST & discount)
            </label>
            <div className="final-price-display">
              <div className="final-price-value">
                <span className="currency">₹</span>
                <span className="price">
                  {formatIndianCurrency(priceCalculation.finalPrice.toFixed(2))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="price-calculation-section">
        <div className="calculation-header">
          <span className="calculator-icon">🧮</span>
          <span className="calculation-title">Price Calculation</span>
        </div>
        <div className="calculation-formula">
          <p>
            <strong>Formula:</strong> Final Price = (Base Price × (1 + GST
            Rate/100)) × (1 - Discount/100)
          </p>
          <p>
            <strong>Current Calculation:</strong> ₹
            {formatIndianCurrency(priceCalculation.basePrice || 0)} base +{" "}
            {formik.values.gstRate?.label || "0%"} GST -{" "}
            {formik.values.discountPercentage || 0}% discount = (₹
            {formatIndianCurrency(priceCalculation.basePrice || 0)} ×{" "}
            {(
              1 +
              (parseFloat(formik.values.gstRate?.value) || 0) / 100
            ).toFixed(2)}
            ) ×{" "}
            {(
              1 -
              (formatIndianCurrency(formik.values.discountPercentage) || 0) /
                100
            ).toFixed(2)}{" "}
            = ₹
            {(
              (formatIndianCurrency(priceCalculation.basePrice || 0)) *
              (1 + (parseFloat(formik.values.gstRate?.value) || 0) / 100)
            ).toFixed(2)}{" "}
            ×{" "}
            {(
              1 -
              (parseFloat(formik.values.discountPercentage) || 0) / 100
            ).toFixed(2)}{" "}
            = ₹{formatIndianCurrency(priceCalculation.finalPrice.toFixed(2))} (
            {formatIndianCurrency(priceCalculation.finalPrice.toFixed(2))})
          </p>
        </div>
      </div>
    </>
  );
};

export default PricingInventory;
