import React, { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import Input from "../../components/Input";
import FileUpload from "../../components/FileUpload";
import RippleButton from "../../components/RippleButton";
import { api } from "../../utils/axiosUtils";
import { toast } from "react-toastify";
import { ChevronDown } from "lucide-react";
import PageLoader from "../../components/PageLoader";

const channelValidationSchema = Yup.object({
  storeName: Yup.string()
    .required("Store name is required")
    .min(2, "Store name must be at least 2 characters")
    .max(100, "Store name must be less than 100 characters"),
  storeUrl: Yup.string()
    .required("Store URL is required")
    .matches(
      /^[a-zA-Z0-9-]+\.myshopify\.com$/,
      "Store URL must be in format: yourshopname.myshopify.com"
    ),
  apiKey: Yup.string()
    .required("API Key is required")
    .min(10, "API Key must be at least 10 characters"),
  apiSecret: Yup.string()
    .required("API Secret is required")
    .min(10, "API Secret must be at least 10 characters"),
  apiVersion: Yup.string()
    .required("API Version is required")
    .matches(/^\d+(\.\d+)?$/, "API Version must be a decimal number"),
  logo: Yup.mixed().nullable(),
});

const AddEditChannel = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [isStepsExpanded, setIsStepsExpanded] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const fileInputRef = useRef(null);

  const formik = useFormik({
    initialValues: {
      storeName: "",
      logo: null,
      storeUrl: "",
      apiKey: "",
      apiSecret: "",
      apiVersion: "",
    },
    validationSchema: channelValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append("storeName", values.storeName);
        formData.append("storeUrl", values.storeUrl);
        formData.append("apiKey", values.apiKey);
        formData.append("apiSecret", values.apiSecret);
        formData.append("apiVersion", values.apiVersion);

        if (values.logo instanceof File) {
          formData.append("logo", values.logo);
        }

        let response;
        if (isEditMode) {
          response = await api.put(`/shops/${id}`, formData, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
        } else {
          response = await api.post("/shops", formData, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
        }

        if (response?.data) {
          toast.success(
            isEditMode
              ? "Shop updated successfully"
              : "Shop created successfully"
          );
          setIsConnected(true);
        }
      } catch (error) {
        console.error("Error saving shop:", error);
        toast.error(
          error?.response?.data?.message ||
            `Failed to ${
              isEditMode ? "update" : "create"
            } shop. Please try again.`
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  useEffect(() => {
    if (isEditMode && id) {
      const fetchChannel = async () => {
        try {
          setIsLoading(true);
          const response = await api.get(`/shops/${id}`);
          const channel = response?.data?.data || response?.data;

          if (channel) {
            formik.setValues({
              storeName: channel.store_name || channel.name || "",
              logo: channel.logo || null,
              storeUrl: channel.store_url || channel.url || "",
              apiKey: channel.api_key || "",
              apiSecret: channel.api_secret || "",
              apiVersion: channel.api_version || "",
            });

            if (channel.logo) {
              const logoUrl = channel.logo.startsWith("http")
                ? channel.logo
                : `${process.env.REACT_APP_API_BASE_URL}/storage/${channel.logo}`;
              setLogoPreview(logoUrl);
            }
          }
        } catch (error) {
          console.error("Error fetching channel:", error);
          toast.error(
            error?.response?.data?.message || "Failed to fetch channel details"
          );
        } finally {
          setIsLoading(false);
        }
      };

      fetchChannel();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, id]);

  const handleLogoSelect = (files) => {
    if (files && files.length > 0) {
      const file = files[0];
      const accepted = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      const withinSize = file.size <= 5 * 1024 * 1024; // 5MB

      if (!accepted.includes(file.type)) {
        toast.error("Please upload a valid image file (JPEG, PNG, WEBP, GIF)");
        return;
      }

      if (!withinSize) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      formik.setFieldValue("logo", file);
      const previewUrl = URL.createObjectURL(file);
      setLogoPreview(previewUrl);
    }
  };

  const handleLogoRemove = () => {
    formik.setFieldValue("logo", null);
    setLogoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleBack = () => {
    navigate("/merchant/channel-setup");
  };

  const handleShopifyInstall = async () => {
    try {
      setIsSubmitting(true);
      const response = await api.get("/shopify/install");

      if (response?.data) {
        toast.success("Shopify connected successfully");
      }
    } catch (error) {
      console.error("Error installing Shopify:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to connect Shopify. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleButtonClick = (e) => {
    if (isConnected) {
      e.preventDefault();
      handleShopifyInstall();
    }
  };

  if (isLoading) {
    return (
      <div className="page_loading_wrapper">
        <div className="loading_container">
          <PageLoader />
          <div className="loading_text">Loading channel details...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEditMode ? "Edit Channel" : "Add Channel"} | BuildMart</title>
      </Helmet>
      <div className="channel_form_section">
        <div className="page_header">
          <h1>{isEditMode ? "Edit Channel" : "New Channel"}</h1>
        </div>

        <div className="channel_form_wrapper">
          {/* Integration Steps Section */}
          <div className="integration_steps_section">
            <div
              className="steps_header"
              onClick={() => setIsStepsExpanded(!isStepsExpanded)}
            >
              <h3>Integration Steps</h3>
              <ChevronDown
                size={20}
                className={`expand_icon ${isStepsExpanded ? "expanded" : ""}`}
              />
            </div>

            {isStepsExpanded && (
              <div className="steps_content">
                <div className="step_item">
                  <div className="step_number">1</div>
                  <div className="step_content">
                    <div className="step_text">
                      Log in to Shopify Admin Panel.
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">2</div>
                  <div className="step_content">
                    <div className="step_text">Go to Apps.</div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">3</div>
                  <div className="step_content">
                    <div className="step_text">
                      Scroll to find "Develop apps for your store" button.
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">4</div>
                  <div className="step_content">
                    <div className="step_text">
                      Click "Create an App" button.
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">5</div>
                  <div className="step_content">
                    <div className="step_text">
                      Give the Custom app a recognizable name (e.g., Shipdaak).
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">6</div>
                  <div className="step_content">
                    <div className="step_text">
                      Click "Create app" to proceed.
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">7</div>
                  <div className="step_content">
                    <div className="step_text">
                      Click "Configure Admin API scopes" under the Overview tab
                      to see admin access scopes.
                    </div>
                    <div className="step_subtext">
                      <strong>Read Access:</strong>
                      <ul>
                        <li>Inventory</li>
                      </ul>
                      <strong>Read & Write Access:</strong>
                      <ul>
                        <li>Orders</li>
                        <li>Products</li>
                        <li>Channels</li>
                        <li>Shipping</li>
                        <li>Fulfillments</li>
                        <li>Locations</li>
                        <li>Customers</li>
                        <li>Discounts</li>
                        <li>Discovery</li>
                        <li>Files</li>
                        <li>Inventory</li>
                        <li>Returns</li>
                        <li>Locales</li>
                        <li>Merchant-managed fulfillments</li>
                        <li>Custom fulfillments</li>
                        <li>Fulfillment constraint rules</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">8</div>
                  <div className="step_content">
                    <div className="step_text">
                      After defining scopes, click "Install App" in the top
                      right.
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">9</div>
                  <div className="step_content">
                    <div className="step_text">
                      Click "Install" to get App credentials (Admin API Access
                      Token, API Key, and API Secret Key) from the API
                      credentials tab.
                    </div>
                    <div className="step_subtext">
                      <strong>Note:</strong> Store URL format:
                      yourshopname.myshopify.com
                      <br />
                      API Key, API Secret, Access Token, and API Version will be
                      available in the API credentials tab.
                    </div>
                  </div>
                </div>

                <div className="step_item">
                  <div className="step_number">10</div>
                  <div className="step_content">
                    <div className="step_text">
                      Paste the same credentials to integrate the channel.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Form Section */}
          <div className="channel_form_container">
            <form onSubmit={formik.handleSubmit} className="channel_form">
              <div className="form_section">
                <h3>General</h3>
                <div className="form_group">
                  <Input
                    type="text"
                    label="Store Name"
                    placeholder="Enter store name"
                    value={formik.values.storeName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    name="storeName"
                    required
                    error={
                      formik.touched.storeName && formik.errors.storeName
                        ? true
                        : false
                    }
                    errorMessage={
                      formik.touched.storeName && formik.errors.storeName
                        ? formik.errors.storeName
                        : ""
                    }
                    size="large"
                  />
                </div>

                <div className="form_group">
                  <FileUpload
                    label="Logo"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    maxSize={5}
                    files={formik.values.logo ? [formik.values.logo] : []}
                    onFileSelect={handleLogoSelect}
                    onFileRemove={handleLogoRemove}
                    showPreview={true}
                    showFileSize={true}
                    variant="outlined"
                    multiple={false}
                    placeholder="Choose file"
                  />
                </div>
              </div>
              {/* Seller Panel Section */}
              <div className="form_section">
                <h3>Seller Panel</h3>
                <div className="form_group">
                  <Input
                    type="text"
                    label="Store URL"
                    placeholder="yourshopname.myshopify.com"
                    value={formik.values.storeUrl}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    name="storeUrl"
                    required
                    error={
                      formik.touched.storeUrl && formik.errors.storeUrl
                        ? true
                        : false
                    }
                    errorMessage={
                      formik.touched.storeUrl && formik.errors.storeUrl
                        ? formik.errors.storeUrl
                        : ""
                    }
                    size="large"
                  />
                </div>

                <div className="form_group">
                  <Input
                    type="text"
                    label="API Key"
                    placeholder="Enter API key"
                    value={formik.values.apiKey}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    name="apiKey"
                    required
                    error={
                      formik.touched.apiKey && formik.errors.apiKey
                        ? true
                        : false
                    }
                    errorMessage={
                      formik.touched.apiKey && formik.errors.apiKey
                        ? formik.errors.apiKey
                        : ""
                    }
                    size="large"
                  />
                </div>

                <div className="form_group">
                  <Input
                    type="text"
                    label="API Secret"
                    placeholder="Enter API secret"
                    value={formik.values.apiSecret}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    name="apiSecret"
                    required
                    error={
                      formik.touched.apiSecret && formik.errors.apiSecret
                        ? true
                        : false
                    }
                    errorMessage={
                      formik.touched.apiSecret && formik.errors.apiSecret
                        ? formik.errors.apiSecret
                        : ""
                    }
                    size="large"
                  />
                </div>

                <div className="form_group">
                  <Input
                    type="text"
                    label="API Version"
                    placeholder="Enter API version (e.g., 2024.01)"
                    value={formik.values.apiVersion}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    name="apiVersion"
                    required
                    error={
                      formik.touched.apiVersion && formik.errors.apiVersion
                        ? true
                        : false
                    }
                    errorMessage={
                      formik.touched.apiVersion && formik.errors.apiVersion
                        ? formik.errors.apiVersion
                        : ""
                    }
                    size="large"
                  />
                </div>
              </div>
              <div className="form_actions">
                <RippleButton
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={isSubmitting}
                >
                  Cancel
                </RippleButton>
                <RippleButton
                  type={isConnected ? "button" : "submit"}
                  variant="primary"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  onClick={handleButtonClick}
                >
                  {isConnected ? "Connect to Shopify" : "Save & Test"}
                </RippleButton>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddEditChannel;
