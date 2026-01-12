import React, { useState } from "react";
import Input from "../../../components/Input";
import Select from "react-select";

const Policies = ({ formik }) => {
  const [expandedPolicy, setExpandedPolicy] = useState(null);

  const togglePolicy = (policy) => {
    setExpandedPolicy(expandedPolicy === policy ? null : policy);
  };

  const returnPolicyOptions = [
    { value: "7_days", label: "7 Days" },
    { value: "14_days", label: "14 Days" },
    { value: "30_days", label: "30 Days" },
  ];

  return (
    <div className="policies">
      <div className="settings_content">
        <div className="form_section">
          <div className="default_policy_section">
            <div className="policy_toggle_container">
              <div className="policy_toggle_content">
                <h3>Use Default Marketplace Policy</h3>
                <p>
                  Use our standard policies or create your own custom policies.
                </p>
              </div>
              <div className="form_switch_container">
                <label className="form_switch_label">
                  <div className="switch">
                    <input
                      type="checkbox"
                      checked={formik.values.useDefaultPolicy}
                      onChange={(e) =>
                        formik.setFieldValue(
                          "useDefaultPolicy",
                          e.target.checked
                        )
                      }
                    />
                    <span className="slider"></span>
                  </div>
                  <span className="switch_text">
                    {formik.values.useDefaultPolicy ? "Enabled" : "Disabled"}
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Custom Policies */}
          {!formik.values.useDefaultPolicy && (
            <div className="custom_policies">
              {/* Shipping Policy */}
              <div className="policy_item">
                <div
                  className="policy_header"
                  onClick={() => togglePolicy("shipping")}
                >
                  <h3>Shipping Policy</h3>
                  <svg
                    className={`chevron ${
                      expandedPolicy === "shipping" ? "expanded" : ""
                    }`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {expandedPolicy === "shipping" && (
                  <div className="policy_content">
                    <textarea
                      name="shippingPolicy"
                      value={formik.values.shippingPolicy}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Enter your shipping policy details..."
                      multiline
                      className="form_textarea"
                      rows={4}
                      error={
                        formik.touched.shippingPolicy &&
                        formik.errors.shippingPolicy
                      }
                    />
                  </div>
                )}
              </div>

              {/* Return Policy */}
              <div className="policy_item">
                <div
                  className="policy_header"
                  onClick={() => togglePolicy("return")}
                >
                  <h3>Return Policy</h3>
                  <svg
                    className={`chevron ${
                      expandedPolicy === "return" ? "expanded" : ""
                    }`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {expandedPolicy === "return" && (
                  <>
                    <div className="policy_content">
                      <div className="form_group mb-3">
                        <label className="input-label">
                          Return Policy{" "}
                          <span className="input-required">*</span>
                        </label>
                        <Select
                          label="Return Policy"
                          name="returnPolicy"
                          value={returnPolicyOptions.find(
                            (option) =>
                              option.value === formik.values.returnPolicy
                          )}
                          onChange={(option) =>
                            formik.setFieldValue("returnPolicy", option.value)
                          }
                          placeholder="Select return policy"
                          options={returnPolicyOptions}
                          className="option_select"
                        />
                      </div>
                      <textarea
                        name="returnPolicy"
                        value={formik.values.returnPolicy}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="Enter your return policy details..."
                        multiline
                        className="form_textarea"
                        rows={4}
                        error={
                          formik.touched.returnPolicy &&
                          formik.errors.returnPolicy
                        }
                        errorMessage={formik.errors.returnPolicy}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Cancellation Policy */}
              <div className="policy_item">
                <div
                  className="policy_header"
                  onClick={() => togglePolicy("cancellation")}
                >
                  <h3>Cancellation Policy</h3>
                  <svg
                    className={`chevron ${
                      expandedPolicy === "cancellation" ? "expanded" : ""
                    }`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {expandedPolicy === "cancellation" && (
                  <div className="policy_content">
                    <textarea
                      name="cancellationPolicy"
                      value={formik.values.cancellationPolicy}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Enter your cancellation policy details..."
                      multiline
                      className="form_textarea"
                      rows={4}
                      error={
                        formik.touched.cancellationPolicy &&
                        formik.errors.cancellationPolicy
                      }
                      errorMessage={formik.errors.cancellationPolicy}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Policies;
