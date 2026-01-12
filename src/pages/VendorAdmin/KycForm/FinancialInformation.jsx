import React, { useState } from "react";
import Input from "../../../components/Input";
import Select from "react-select";
import { annualTurnoverRangeOptions } from "./constants/initialValues";
import { api, handleSuccess } from "../../../utils/axiosUtils";
import { toast } from "react-toastify";

const FinancialInformation = ({ formik, isReadOnly = false }) => {
  const [isVerifyingIfsc, setIsVerifyingIfsc] = useState(false);
  const [ifscVerificationStatus, setIfscVerificationStatus] = useState(null);

  const verifyIfscCode = async (ifscCode) => {
    if (!ifscCode || ifscCode.length < 11) {
      setIfscVerificationStatus(null);
      return;
    }

    setIsVerifyingIfsc(true);
    setIfscVerificationStatus(null);

    try {
      const response = await api.post("/vendor/kyc/ifsc-check", {
        ifsc: ifscCode,
      });

      const result = handleSuccess(response);

      if (result.success) {
        setIfscVerificationStatus({
          isValid: true,
          message: "IFSC code verified successfully",
          bankDetails: result.data,
        });

        // Show success toast message
        toast.success("IFSC code verified successfully!");

        if (result.data?.bank) {
          formik.setFieldValue("bank_name", result.data.bank);
        }
        if (result.data?.branch) {
          formik.setFieldValue("branch_name", result.data.branch);
        }
      } else {
        setIfscVerificationStatus({
          isValid: false,
          message: "Invalid IFSC code",
        });

        toast.error("Invalid IFSC code");
      }
    } catch (error) {
      setIfscVerificationStatus("Invalid IFSC code");
      // toast.error("Failed to verify IFSC code");
    } finally {
      setIsVerifyingIfsc(false);
    }
  };

  const handleIfscChange = (e) => {
    const upper = (e.target.value || "").toUpperCase();
    formik.setFieldValue("ifsc_code", upper);

    // Clear previous verification status when user types
    setIfscVerificationStatus(null);

    // Verify IFSC code when it's complete (11 characters)
    if (upper.length === 11) {
      verifyIfscCode(upper);
    }
  };

  const handleConfirmAccountNumberChange = (e) => {
    // Only allow numeric input
    if (e.target.value === "" || /^[0-9\b]+$/.test(e.target.value)) {
      const value = e.target.value;
      formik.setFieldValue("confirm_account_number", value);
      formik.setFieldTouched("confirm_account_number", true, false);
      formik.validateField("confirm_account_number");
    }
  };

  const handleAccountNumberChange = (e) => {
    // Only allow numeric input
    if (e.target.value === "" || /^[0-9\b]+$/.test(e.target.value)) {
      formik.handleChange(e);
      if (formik.touched.confirm_account_number) {
        formik.validateField("confirm_account_number");
      }
    }
  };

  const handleBranchNameChange = (e) => {
    const value = e.target.value;
    formik.setFieldValue("branch_name", value);
    formik.setFieldTouched("branch_name", true, false);
    formik.validateField("branch_name");
  };

  return (
    <>
      <div className="form_main">
        <div className="input_form_main">
          <div className="input_main">
            <Input
              required
              label="Registered Name with Bank"
              type="text"
              variant="large"
              name="registered_name_with_bank"
              className="form-control"
              placeholder="Enter registered name with bank"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.registered_name_with_bank}
              disabled={isReadOnly}
              error={
                formik.touched.registered_name_with_bank &&
                formik.errors.registered_name_with_bank
              }
              errorMessage={
                formik.touched.registered_name_with_bank &&
                formik.errors.registered_name_with_bank
              }
            />
          </div>
          <div className="input_main">
            <Input
              required
              label="Bank Name"
              type="text"
              variant="large"
              name="bank_name"
              className="form-control"
              placeholder="Enter bank name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.bank_name}
              error={formik.touched.bank_name && formik.errors.bank_name}
              errorMessage={formik.touched.bank_name && formik.errors.bank_name}
              disabled={ifscVerificationStatus?.isValid || isReadOnly}
            />
          </div>
          <div className="input_main">
            <Input
              required
              label="Account Number"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              variant="large"
              name="account_number"
              className="form-control"
              placeholder="Enter account number"
              onChange={handleAccountNumberChange}
              onBlur={formik.handleBlur}
              value={formik.values.account_number}
              disabled={isReadOnly}
              error={
                formik.touched.account_number && formik.errors.account_number
              }
              errorMessage={
                formik.touched.account_number && formik.errors.account_number
              }
            />
          </div>
          <div className="input_main">
            <Input
              required
              label="Confirm Account Number"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              variant="large"
              name="confirm_account_number"
              className="form-control"
              placeholder="Re-enter account number"
              onChange={handleConfirmAccountNumberChange}
              onBlur={formik.handleBlur}
              value={formik.values.confirm_account_number}
              disabled={isReadOnly}
              error={
                formik.touched.confirm_account_number &&
                formik.errors.confirm_account_number
              }
              errorMessage={
                formik.touched.confirm_account_number &&
                formik.errors.confirm_account_number
              }
            />
          </div>
          <div className="input_main">
            <Input
              required
              label="IFSC Code"
              type="text"
              variant="large"
              name="ifsc_code"
              className="form-control"
              placeholder="Enter ifsc code"
              onChange={handleIfscChange}
              onBlur={formik.handleBlur}
              value={(formik.values.ifsc_code || "").toUpperCase()}
              disabled={isReadOnly}
              error={formik.touched.ifsc_code && formik.errors.ifsc_code}
              errorMessage={formik.touched.ifsc_code && formik.errors.ifsc_code}
            />

            {/* {ifscVerificationStatus && !isVerifyingIfsc && (
              <div
                className={`ifsc-verification-status ${ifscVerificationStatus.isValid ? "valid" : "invalid"
                  }`}
              >
                <span className="verification-icon">
                  {ifscVerificationStatus.isValid ? "✅" : "❌"}
                </span>
                {ifscVerificationStatus.message}
              </div>
            )} */}
          </div>
          <div className="input_main">
            <Input
              required
              label="Branch Name"
              type="text"
              variant="large"
              name="branch_name"
              className="form-control"
              placeholder="Enter branch name"
              onChange={handleBranchNameChange}
              onBlur={formik.handleBlur}
              value={formik.values.branch_name}
              error={formik.touched.branch_name && formik.errors.branch_name}
              errorMessage={
                formik.touched.branch_name && formik.errors.branch_name
              }
              disabled={ifscVerificationStatus?.isValid || isReadOnly}
            />
          </div>
          <div className="input_main">
            <label className="form-label">
              Annual Turnover Range <span>*</span>
            </label>
            <Select
              variant="large"
              name="annual_turnover_range"
              options={annualTurnoverRangeOptions}
              value={formik.values.annual_turnover_range || null}
              onChange={(selectedOption) => {
                const newValue = selectedOption || null;
                formik.setFieldValue("annual_turnover_range", newValue, false);
                formik.setFieldTouched("annual_turnover_range", true);
                // Clear error immediately if value is valid
                if (
                  newValue &&
                  (newValue.value !== undefined ||
                    (Array.isArray(newValue) && newValue.length > 0))
                ) {
                  formik.setFieldError("annual_turnover_range", undefined);
                }
                // Then validate
                setTimeout(() => {
                  formik.validateField("annual_turnover_range");
                }, 0);
              }}
              onBlur={() => {
                formik.setFieldTouched("annual_turnover_range", true);
              }}
              className="option_select"
              placeholder="Select annual turnover range"
              isClearable
              isDisabled={isReadOnly}
              menuPlacement={
                formik.values.annual_turnover_range?.value ===
                annualTurnoverRangeOptions[
                  annualTurnoverRangeOptions.length - 1
                ]?.value
                  ? "top"
                  : "auto"
              }
              error={
                formik.touched.annual_turnover_range &&
                formik.errors.annual_turnover_range
              }
              errorMessage={
                formik.touched.annual_turnover_range &&
                formik.errors.annual_turnover_range
              }
            />
            {formik.touched.annual_turnover_range &&
              formik.errors.annual_turnover_range && (
                <div className="input-error-message">
                  {formik.errors.annual_turnover_range}
                </div>
              )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FinancialInformation;
