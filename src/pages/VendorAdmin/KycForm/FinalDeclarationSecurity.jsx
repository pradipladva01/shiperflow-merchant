import React from "react";
import FileUpload from "../../../components/FileUpload";

const FinalDeclarationSecurity = ({ formik, isReadOnly = false }) => {
  return (
    <>
      <div className="form_main">
        <div className="input_form_main">
          <div className="input_main">
            <FileUpload
              required
              label="Digital Signature / Upload Signature"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) => formik.setFieldValue("signature", files)}
              onFileRemove={(files) => formik.setFieldValue("signature", files)}
              files={formik.values.signature || []}
              onBlur={formik.handleBlur}
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={formik.touched.signature && formik.errors.signature}
              errorMessage={formik.touched.signature && formik.errors.signature}
              disabled={isReadOnly}
            />
          </div>

          <div className="input_main">
            <FileUpload
              required
              label="Company Logo and Images"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("company_image", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("company_image", files)
              }
              files={formik.values.company_image || []}
              onBlur={formik.handleBlur}
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.company_image && formik.errors.company_image
              }
              errorMessage={
                formik.touched.company_image && formik.errors.company_image
              }
              disabled={isReadOnly}
            />
          </div>

          {/* <div className="input_main">
            <div className="form_switch_container">
              <label className="form_switch_label">
                <div className="switch">
                  <input
                    type="checkbox"
                    name="is_terms_accepted"
                    checked={formik.values.is_terms_accepted}
                    onChange={(e) =>
                      formik.setFieldValue(
                        "is_terms_accepted",
                        e.target.checked
                      )
                    }
                    onBlur={formik.handleBlur}
                    disabled={isReadOnly}
                  />
                  <span className="slider"></span>
                </div>
                <span className="switch_text">
                  Terms & Conditions Acceptance <span>*</span>
                </span>
              </label>
              {formik.touched.is_terms_accepted &&
                formik.errors.is_terms_accepted && (
                  <div className="input-error-message">{formik.errors.is_terms_accepted}</div>
                )}
            </div>
          </div>
          <div className="input_main">
            <div className="form_switch_container">
              <label className="form_switch_label">
                <div className="switch">
                  <input
                    type="checkbox"
                    name="is_anti_fraud_declared"
                    checked={formik.values.is_anti_fraud_declared}
                    onChange={(e) =>
                      formik.setFieldValue(
                        "is_anti_fraud_declared",
                        e.target.checked
                      )
                    }
                    onBlur={formik.handleBlur}
                    disabled={isReadOnly}
                  />
                  <span className="slider"></span>
                </div>
                <span className="switch_text">
                  Anti-fraud Declaration <span>*</span>
                </span>
              </label>
              {formik.touched.is_anti_fraud_declared &&
                formik.errors.is_anti_fraud_declared && (
                  <div className="input-error-message">
                    {formik.errors.is_anti_fraud_declared}
                  </div>
                )}
            </div>
          </div>

          <div className="input_main">
            <div className="form_switch_container">
              <label className="form_switch_label">
                <div className="switch">
                  <input
                    type="checkbox"
                    name="is_nda_accepted"
                    checked={formik.values.is_nda_accepted}
                    onChange={(e) =>
                      formik.setFieldValue("is_nda_accepted", e.target.checked)
                    }
                    onBlur={formik.handleBlur}
                    disabled={isReadOnly}
                    error={
                      formik.touched.is_nda_accepted &&
                      formik.errors.is_nda_accepted
                    }
                  />
                  <span className="slider"></span>
                </div>
                <span className="switch_text">
                  Non-disclosure Agreement <span>*</span>
                </span>
              </label>
              {formik.touched.is_nda_accepted &&
                formik.errors.is_nda_accepted && (
                  <div className="input-error-message">{formik.errors.is_nda_accepted}</div>
                )}
            </div>
          </div> */}
        </div>
      </div>
    </>
  );
};

export default FinalDeclarationSecurity;
