import React from "react";
import Input from "../../../components/Input";

const SeoAdditionalDetails = ({ formik }) => {
  return (
    <div className="form_main">
      <div className="input_form_main">
        <div className="input_main">
          <Input
            label="Meta Title"
            type="text"
            variant="large"
            name="metaTitle"
            className="form-control"
            placeholder="Enter meta title for SEO"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.metaTitle}
            error={formik.touched.metaTitle && formik.errors.metaTitle}
            errorMessage={formik.touched.metaTitle && formik.errors.metaTitle}
          />
          <div className="form-text">
            Recommended: 50-60 characters for optimal SEO
          </div>
        </div>
        <div className="input_main">
          <label className="form-label">Meta Description</label>
          <textarea
            name="metaDescription"
            className="form-control textarea"
            placeholder="Enter meta description for SEO"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.metaDescription}
            rows="3"
          />
          {formik.touched.metaDescription && formik.errors.metaDescription && (
            <div className="input-error-message">{formik.errors.metaDescription}</div>
          )}
          <div className="form-text">
            Recommended: 150-160 characters for optimal SEO
          </div>
        </div>
        <div className="input_main">
          <Input
            label="Keywords"
            type="text"
            variant="large"
            name="keywords"
            className="form-control"
            placeholder="Enter keywords separated by commas"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.keywords}
            error={formik.touched.keywords && formik.errors.keywords}
            errorMessage={formik.touched.keywords && formik.errors.keywords}
          />
          <div className="form-text">
            Separate keywords with commas (e.g., cotton, t-shirt, casual)
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeoAdditionalDetails;
