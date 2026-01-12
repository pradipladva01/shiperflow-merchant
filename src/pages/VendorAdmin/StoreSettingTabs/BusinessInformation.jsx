import React from "react";
import Input from "../../../components/Input";

const BusinessInformation = ({ formik }) => {
  return (
    <div className="business_information">
      <div className="settings_content">
        <div className="form_section">
          <div className="form_group mb-3">
            <Input
              label="Display Name"
              name="displayName"
              size="large"
              value={formik.values.displayName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Enter display name for your store"
              required
              error={formik.touched.displayName && formik.errors.displayName}
              errorMessage={formik.errors.displayName}
            />
          </div>
          <div className="form_group">
            <label className="input-label">About Your Store</label>
            <textarea
              name="aboutStore"
              value={formik.values.aboutStore}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Tell buyers about your store, products, and what makes you unique..."
              className={`form_textarea ${
                formik.touched.aboutStore && formik.errors.aboutStore
                  ? "input-error-message"
                  : ""
              }`}
              rows={6}
            />
            {formik.touched.aboutStore && formik.errors.aboutStore && (
              <div className="input-error-message">
                {formik.errors.aboutStore}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessInformation;
