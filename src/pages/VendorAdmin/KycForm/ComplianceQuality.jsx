import React from "react";
import FileUpload from "../../../components/FileUpload";
import Select from "react-select";
import { complianceQualityOptions } from "./constants/initialValues";

const ComplianceQuality = ({ formik, isReadOnly = false }) => {
  return (
    <>
      <div className="form_main">
        <div className="input_form_main">
          <div className="input_main">
            <FileUpload
              label="Quality Certification Details "
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("quality_certification_details", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("quality_certification_details", files)
              }
              files={formik.values.quality_certification_details || []}
              maxSize={15}
              variant="outlined"
              multiple={false}
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              label="Quality Audit Report "
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("quality_audit_report", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("quality_audit_report", files)
              }
              files={formik.values.quality_audit_report || []}
              maxSize={15}
              variant="outlined"
              multiple={false}
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <label className="form-label">
              Compliance Quality <span>*</span>
            </label>
            <Select
              variant="large"
              name="testing_facility_available"
              options={complianceQualityOptions}
              value={complianceQualityOptions.find(
                (option) =>
                  option.value ===
                  (formik.values.testing_facility_available?.value ||
                    formik.values.testing_facility_available)
              )}
              onChange={(selectedOption) => {
                const newValue = selectedOption || null;
                formik.setFieldValue(
                  "testing_facility_available",
                  newValue,
                  false
                );
                formik.setFieldTouched("testing_facility_available", true);
                // Clear error immediately if value is valid
                if (newValue && newValue.value !== undefined) {
                  formik.setFieldError("testing_facility_available", undefined);
                }
                // Then validate
                setTimeout(() => {
                  formik.validateField("testing_facility_available");
                }, 0);
              }}
              onBlur={() =>
                formik.setFieldTouched("testing_facility_available", true)
              }
              className="option_select"
              placeholder="Select compliance quality"
              isSearchable={false}
              isClearable
              isDisabled={isReadOnly}
            />
            {formik.touched.testing_facility_available &&
              formik.errors.testing_facility_available && (
                <div className="input-error-message">
                  {formik.errors.testing_facility_available}
                </div>
              )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ComplianceQuality;
