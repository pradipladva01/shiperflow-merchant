import React from "react";
import Input from "../../../components/Input";
import RippleButton from "../../../components/RippleButton";
import { HelpCircleIcon, LockIcon } from "lucide-react";
import { CheckIcon } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

const Integrations = ({ formik }) => {
  const isConnected =
    formik.values.courierApiKey && formik.values.courierApiSecret;

  const handleTestConnection = async () => {
    try {
      await axios.post("/settings/courier-settings", {
        api_key: formik.values.courierApiKey,
        api_secret: formik.values.courierApiSecret,
      });
      toast.success("API connection successful!", { variant: "success" });
    } catch (error) {
      toast.error("API connection failed. Please check your credentials.", {
        variant: "error",
      });
    }
  };

  const benefits = [
    "Automated shipping label generation",
    "Real-time tracking updates",
    "Bulk order processing",
    "Delivery confirmation notifications",
  ];

  return (
    <div className="integrations">
      <div className="settings_content">
        <div className="integration_card">
          <div className="integration_header">
            <div className="integration_title">
              <h3>Courier API Integration</h3>
              <span
                className={`status_badge ${
                  isConnected ? "connected" : "not_connected"
                }`}
              >
                {isConnected ? "Connected" : "Not Connected"}
              </span>
            </div>
          </div>
          <div className="integration_form">
            <div className="form_group mb-3">
              <Input
                size="large"
                label="API Key"
                name="courierApiKey"
                type="password"
                value={formik.values.courierApiKey}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter your courier API key"
                error={
                  formik.touched.courierApiKey && formik.errors.courierApiKey
                }
                icon={<LockIcon />}
              />
            </div>
            <div className="form_group">
              <Input
                size="large"
                label="API Secret"
                name="courierApiSecret"
                type="password"
                value={formik.values.courierApiSecret}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter your courier API secret"
                error={
                  formik.touched.courierApiSecret &&
                  formik.errors.courierApiSecret
                }
                icon={<LockIcon />}
                showPasswordToggle
              />
            </div>
            <div className="test_connection_section">
              <RippleButton
                type="button"
                variant="outline"
                onClick={handleTestConnection}
                className="test_connection_btn"
              >
                Test Connection
              </RippleButton>
            </div>
          </div>
          <div className="integration_benefits">
            <h4>Integration Benefits</h4>
            <ul className="benefits_list">
              {benefits.map((benefit, index) => (
                <li key={index} className="benefit_item">
                  <CheckIcon />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="help_section">
            <h4>Need Help?</h4>
            <p>
              Contact our support team to get assistance with API integration.
            </p>
            <RippleButton type="button" variant="outline" className="help_btn">
              <HelpCircleIcon />
              Contact Support
            </RippleButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
