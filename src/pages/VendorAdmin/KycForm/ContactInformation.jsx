import React from "react";
import Input from "../../../components/Input";
import { sanitizeIndianPhone } from "../../../common/common-functions";

const ContactInformation = ({ formik, hasAttemptedSubmit, isReadOnly = false }) => {
  const formatmobile_number = (value) => {
    if (value.startsWith("+91")) {
      const digitsAfter91 = value.substring(3).replace(/\D/g, "");
      const limitedDigits = digitsAfter91.substring(0, 10);
      return "+91 " + limitedDigits;
    } else {
      const digits = value.replace(/\D/g, "");
      if (digits.length === 10) {
        return "+91 " + digits;
      } else if (digits.length < 10) {
        return "+91 " + digits;
      } else if (digits.length > 10) {
        return "+91 " + digits.substring(0, 10);
      }
    }
    return value;
  };
  return (
    <div className="form_main">
      <div className="input_form_main">
        <div className="input_main">
          <Input
            variant="large"
            id="primary_contact_name"
            name="primary_contact_name"
            type="text"
            label="Primary Contact Name"
            className="form-control"
            placeholder="Please enter primary contact name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.primary_contact_name}
            disabled={isReadOnly}

            error={
              formik.touched.primary_contact_name &&
              formik.errors.primary_contact_name
            }
            errorMessage={
              formik.touched.primary_contact_name &&
              formik.errors.primary_contact_name
            }
            required
          />
        </div>
        <div className="input_main">
          <Input
            variant="large"
            id="owner_name"
            name="owner_name"
            type="text"
            label="Owner Name"
            className="form-control"
            placeholder="Please enter owner name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.owner_name}
            disabled={isReadOnly}
            error={formik.touched.owner_name && formik.errors.owner_name}
            errorMessage={formik.touched.owner_name && formik.errors.owner_name}
            required
          />
        </div>
        <div className="input_main">
          <Input
            variant="large"
            id="email"
            name="email"
            type="email"
            label="Email"
            className="form-control"
            placeholder="Please enter email address"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.email}
            disabled={isReadOnly}
            error={formik.touched.email && formik.errors.email}
            errorMessage={formik.touched.email && formik.errors.email}
            required
          />
        </div>
        <div className="input_main">
          <Input
            variant="large"
            id="mobile_number"
            name="mobile_number"
            type="tel"
            label="Mobile Number"
            className="input_mobile_number"
            placeholder="Enter 10-digit mobile number"
            icon={<span className="input-prefix">+91</span>}
            iconPosition="left"
            onChange={(e) => {
              const cleaned = sanitizeIndianPhone(e.target.value);
              formik.setFieldValue("mobile_number", cleaned);
            }}
            onBlur={formik.handleBlur}
            value={formik.values.mobile_number}
            disabled={isReadOnly}
            maxLength={10}
            error={formik.touched.mobile_number && formik.errors.mobile_number}
            errorMessage={
              formik.touched.mobile_number && formik.errors.mobile_number
            }
            required
          />
        </div>
        <div className="input_main">
          <Input
            variant="large"
            id="alternative_number"
            name="alternative_number"
            type="tel"
            label="Alternative Number"
            className="input_mobile_number"
            placeholder="Enter 10-digit mobile number"
            icon={<span className="input-prefix">+91</span>}
            iconPosition="left"
            onChange={(e) => {
              const cleaned = sanitizeIndianPhone(e.target.value);
              formik.setFieldValue("alternative_number", cleaned);
            }}
            onBlur={formik.handleBlur}
            value={formik.values.alternative_number}
            disabled={isReadOnly}
            maxLength={10}
            error={
              formik.touched.alternative_number &&
              formik.errors.alternative_number
            }
            errorMessage={
              formik.touched.alternative_number &&
              formik.errors.alternative_number
            }
          />
        </div>
        <div className="input_main">
          <Input
            variant="large"
            id="whatsapp_number"
            name="whatsapp_number"
            type="tel"
            label="WhatsApp Number"
            className="input_mobile_number"
            placeholder="Enter 10-digit mobile number"
            icon={<span className="input-prefix">+91</span>}
            iconPosition="left"
            onChange={(e) => {
              const cleaned = sanitizeIndianPhone(e.target.value);
              formik.setFieldValue("whatsapp_number", cleaned);
            }}
            onBlur={formik.handleBlur}
            value={formik.values.whatsapp_number}
            disabled={isReadOnly}
            maxLength={10}
            error={
              formik.touched.whatsapp_number && formik.errors.whatsapp_number
            }
            errorMessage={
              formik.touched.whatsapp_number && formik.errors.whatsapp_number
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ContactInformation;
