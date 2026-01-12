import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import RippleButton from "../../components/RippleButton";
import CustomModal from "../../components/CustomModal";
import Input from "../../components/Input";
import { toast } from "react-toastify";
import LegalBusinessDetails from "./KycForm/LegalBusinessDetails";
import Address from "./KycForm/Address";
import { kycInitialValues } from "./KycForm/constants/initialValues";
import { kycValidationSchema } from "./KycForm/constants/validationSchema";
import ContactInformation from "./KycForm/ContactInformation";
import ProductsCapacity from "./KycForm/ProductsCapacity";
import FinancialInformation from "./KycForm/FinancialInformation";
import ComplianceQuality from "./KycForm/ComplianceQuality";
import DocumentUploads from "./KycForm/DocumentUploads";
import FinalDeclarationSecurity from "./KycForm/FinalDeclarationSecurity";
import { api } from "../../utils/axiosUtils";
import { Helmet } from "react-helmet-async";
import {
  business_entity_typeOptions,
  annualTurnoverRangeOptions,
  complianceQualityOptions,
  business_categoryOptions,
  product_categoriesOptions,
  geographic_areas_servedOptions,
} from "./KycForm/constants/initialValues";
import { useNavigate } from "react-router-dom";
import { useSettingUpdate } from "../../utils/hooks/useSettingUpdate";

const VendorKyc = () => {
  const navigate = useNavigate();

  const {
    settingData,
    loading: settingLoading,
    loadSettingData,
  } = useSettingUpdate();
  const userData = settingData?.data?.user;
  const isKyc = userData?.is_kyc === 1;
  // Always start on Legal Business Details; do not rely on persisted state
  const [activeTab, setActiveTab] = useState("Legal Business Details");
  const [enabledTabs, setEnabledTabs] = useState(
    new Set(["Legal Business Details"])
  );
  const [isLoading, setIsLoading] = useState(false);
  const [kycId, setKycId] = useState(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestData, setRequestData] = useState({
    subject: "",
    message: "",
  });

  useEffect(() => {
    const fetchKycData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get("/vendor/kyc/show");
        if (response.status >= 200 && response.status < 300 && response.data) {
          const transformedData = transformApiDataToFormik(response.data);

          const savedGstData = localStorage.getItem("gstVerificationData");
          const apiGst = (transformedData.gstin || "").trim().toUpperCase();

          if (savedGstData) {
            try {
              const parsedData = JSON.parse(savedGstData);
              const savedGst = (parsedData.gstin || "").trim().toUpperCase();

              // If GST from API doesn't match saved GST, clear localStorage
              if (apiGst && savedGst && apiGst !== savedGst) {
                localStorage.removeItem("gstVerificationData");
              } else if (!apiGst && savedGst) {
                localStorage.removeItem("gstVerificationData");
              }
            } catch (error) {
              localStorage.removeItem("gstVerificationData");
            }
          }

          // If GST exists in API response and is verified, save to localStorage
          // This ensures LegalBusinessDetails component can properly restore verification status
          if (apiGst && transformedData.gstVerified) {
            const gstVerificationData = {
              gstin: apiGst,
              gstVerified: true,
              gstData: transformedData.gstData || {},
              company_legal_name: transformedData.company_legal_name || "",
              // taxpayer_type: transformedData.taxpayer_type || "",
              trade_name: transformedData.trade_name || "",
              business_entity_type:
                transformedData.business_entity_type || null,
              year_of_establishment:
                transformedData.year_of_establishment || "",
              business_category: transformedData.business_category || null,
              pan_number: transformedData.pan_number || "",
              timestamp: new Date().toISOString(),
            };
            localStorage.setItem(
              "gstVerificationData",
              JSON.stringify(gstVerificationData)
            );
          }

          formik.setValues(transformedData);
          setKycId(response.data.kyc?.id || null);
          // Always reset to the first tab after loading data
          setActiveTab("Legal Business Details");
        }
      } catch (error) {
        if (error.response?.status === 404) {
          localStorage.removeItem("gstVerificationData");
        } else if (
          error.response?.status !== 404 &&
          error.response?.status !== 401
        ) {
          // Don't show toast for unauthenticated errors (401) - user might be logged out
          toast.error("Failed to load KYC details. Starting fresh.", {
            variant: "warning",
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    if (settingData && !settingLoading) {
      fetchKycData();
    }
  }, [settingData, settingLoading]);

  useEffect(() => {
    loadSettingData();
  }, []);
  const transformApiDataToFormik = (apiResponse) => {
    if (!apiResponse || !apiResponse.kyc) return kycInitialValues;

    const kycData = apiResponse.kyc;
    const filesData = apiResponse.files || {};
    const formikData = { ...kycInitialValues, kyc_id: kycData.id || "" };

    // Map API fields to Formik fields (handle naming differences)
    formikData.company_legal_name = kycData.company_legal_name || "";
    // formikData.taxpayer_type = kycData.taxpayer_type || "";
    formikData.trade_name = kycData.trade_name || "";
    formikData.year_of_establishment = kycData.year_of_establishment || "";
    formikData.gstin = kycData.gst_number || "";
    formikData.pan_number = kycData.pan_number || "";
    formikData.iec_code = kycData.iec_code || "";
    formikData.cin = kycData.cin || "";
    formikData.primary_contact_name = kycData.primary_contact_name || "";
    formikData.owner_name = kycData.owner_name || "";
    formikData.email = kycData.email || "";
    formikData.mobile_number = kycData.mobile_number || "";
    formikData.alternative_number = kycData.alternative_number || "";
    formikData.whatsapp_number = kycData.whatsapp_number || "";
    formikData.factory_address = kycData.factory_address || "";
    formikData.pincode = kycData.pincode || "";
    formikData.landmark = kycData.landmark || "";
    // formikData.is_same_as_primary = kycData.is_same_as_primary || false;
    formikData.brands_detail = kycData.brands_detail || "";
    formikData.manufacturing_capacity_text =
      kycData?.manufacturing_capacity_text || "";
    formikData.serving_capacity = kycData.serving_capacity || "";
    formikData.registered_name_with_bank =
      kycData.registered_name_with_bank || "";
    formikData.bank_name = kycData.bank_name || "";
    formikData.account_number = kycData.account_number || "";
    formikData.confirm_account_number = kycData.account_number || "";
    formikData.ifsc_code = kycData.ifsc_code || "";
    formikData.branch_name = kycData.branch_name || "";
    formikData.is_anti_fraud_declared = kycData.is_anti_fraud_declared || false;
    formikData.is_terms_accepted = kycData.is_terms_accepted || false;
    formikData.is_nda_accepted = kycData.is_nda_accepted || false;

    // Set gstVerified to true if GST number exists (indicating it was previously verified)
    // If GST exists in API response, it means it was already verified and saved
    formikData.gstVerified = !!kycData.gst_number;

    const mapToOption = (value, options) => {
      if (!value) return null;
      const option = options.find((opt) => opt.value === value);
      return option ? option : { value, label: value };
    };

    formikData.business_entity_type = mapToOption(
      kycData.business_entity_type,
      business_entity_typeOptions
    );
    formikData.business_category = mapToOption(
      kycData.business_category,
      business_categoryOptions
    );

    formikData.testing_facility_available = kycData.testing_facility_available
      ? complianceQualityOptions.find((opt) => opt.value === "yes_in_house")
      : complianceQualityOptions.find((opt) => opt.value === "no_third_party");

    const mapToMultiOptions = (value, options) => {
      if (!value) return [];
      let values = [];
      if (typeof value === "string") {
        values = value
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);
      } else if (Array.isArray(value)) {
        values = value;
      }
      return values.map((val) => {
        const option = options.find((opt) => opt.value === val);
        return option ? option : { value: val, label: val };
      });
    };

    formikData.product_categories = mapToMultiOptions(
      kycData.product_categories,
      product_categoriesOptions
    );
    formikData.geographic_areas_served = mapToMultiOptions(
      kycData.geographic_areas_served,
      geographic_areas_servedOptions
    );
    formikData.annual_turnover_range = mapToMultiOptions(
      kycData.annual_turnover_range,
      annualTurnoverRangeOptions
    );

    formikData.city = kycData.city
      ? { value: kycData.city, label: kycData.city }
      : null;
    formikData.state = kycData.state_id
      ? { value: kycData.state_id, label: kycData.state_id }
      : null;
    formikData.country = kycData.country_id
      ? { value: kycData.country_id, label: kycData.country_id }
      : null;

    const fileMappings = {
      manufacturing_capacity: "manufacturing_capacity_path_id",
      current_major_clients: "current_major_clients_path_id",
      quality_certification_details: "quality_certification_details_path_id",
      quality_audit_report: "quality_audit_report_path_id",
      gst_certificate: "gst_certificate_path_id",
      pan_card: "pan_card_path_id",
      company_registration: "company_registration_path_id",
      cancelled_cheque: "cancelled_cheque_path_id",
      address_proof: "address_proof_path_id",
      product_catalogs: "product_catalogs_path_id",
      price_lists: "price_lists_path_id",
      signature: "signature_path_id",
      company_image: "company_image_path_id",
      non_disclosure_agreement: "non_disclosure_agreement_path_id",
      terms_and_conditions: "terms_and_conditions_path_id",
      photograph_holding_gst_certificate:
        "photograph_holding_gst_certificate_id", // Note: _id not _path_id
      // Add others if present, e.g., msme_registration: "msme_registration_path_id" (null → [])
      msme_registration: "msme_registration_path_id",
      iso_certification: "iso_certification_path_id",
      cin_certificate: "cin_certificate_path_id",
      // form_g: "form_g_path_id",
      register_of_firms: "register_of_firms_path_id",
      quality_certificates: "quality_certificates_path_id",
      // iec_certificate: "iec_certificate_path_id",
    };

    Object.keys(fileMappings).forEach((formField) => {
      const apiPathId = fileMappings[formField];
      const pathIdValue = kycData[apiPathId];

      if (pathIdValue && filesData[apiPathId]) {
        const fileData = filesData[apiPathId];
        const fileArray = Array.isArray(fileData) ? fileData : [fileData];
        formikData[formField] = fileArray
          .filter((fileInfo) => fileInfo && (fileInfo.url || fileInfo.path))
          .map((fileInfo) => ({
            name: fileInfo.original_name || fileInfo.name || "Existing File",
            url: fileInfo.url || fileInfo.path || "",
            size: fileInfo.size || 0,
          }));
      } else {
        formikData[formField] = [];
      }
    });

    return formikData;
  };

  const formik = useFormik({
    initialValues: {
      ...kycInitialValues,
      kyc_id: "",
    },
    validationSchema: kycValidationSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const formData = new FormData();
        const appendNonFileFields = (fieldName, value) => {
          if (
            value === null ||
            value === undefined ||
            fieldName === "kyc_id" ||
            fieldName === "country" ||
            fieldName === "state" ||
            fieldName === "city"
          )
            return;

          if (Array.isArray(value)) {
            if (fieldName === "product_categories") {
              formData.append(
                fieldName,
                value
                  .map((item) =>
                    typeof item === "object" ? item.label || item.name : item
                  )
                  .join(",") || ""
              );
            } else if (fieldName === "annual_turnover_range") {
              formData.append(
                fieldName,
                value
                  .map((item) => (typeof item === "object" ? item.value : item))
                  .join(",") || ""
              );
            } else {
              formData.append(
                fieldName,
                value
                  .map((item) => (typeof item === "object" ? item.value : item))
                  .join(",") || ""
              );
            }
          } else if (typeof value === "object" && value !== null) {
            formData.append(fieldName, value.value || value || "");
          } else {
            formData.append(fieldName, value);
          }
        };

        // Append all non-file fields (skip files)
        Object.keys(values).forEach((key) => {
          const fileFields = [
            "terms_and_conditions",
            "non_disclosure_agreement",
            "photograph_holding_gst_certificate",
            "msme_registration",
            "iso_certification",
            "cin_certificate",
            // "form_g",
            "register_of_firms",
            "gst_certificate",
            "pan_card",
            "company_registration",
            "cancelled_cheque",
            "address_proof",
            "product_catalogs",
            "price_lists",
            "quality_certificates",
            // "iec_certificate",
            "company_image",
            "signature",
            "quality_certification_details",
            "quality_audit_report",
            "manufacturing_capacity",
            "current_major_clients",
          ];

          if (!fileFields.includes(key)) {
            appendNonFileFields(key, values[key]);
          }
        });

        if (values.country) {
          formData.append(
            "country_id",
            values.country.label || values.country.value || ""
          );
        }
        if (values.state) {
          formData.append(
            "state_id",
            values.state.label || values.state.value || ""
          );
        }
        if (values.city) {
          formData.append("city", values.city.value || "");
        }

        appendNonFileFields(
          "business_entity_type",
          values.business_entity_type
        );
        appendNonFileFields("business_category", values.business_category);
        appendNonFileFields(
          "testing_facility_available",
          values.testing_facility_available
        );
        appendNonFileFields(
          "annual_turnover_range",
          values.annual_turnover_range
        );
        appendNonFileFields("product_categories", values.product_categories);
        appendNonFileFields(
          "geographic_areas_served",
          values.geographic_areas_served
        );

        formData.append("gst_number", values.gstin);

        if (values.kyc_id) {
          formData.append("kyc_id", values.kyc_id);
        }

        const fileFields = [
          "terms_and_conditions",
          "non_disclosure_agreement",
          "photograph_holding_gst_certificate",
          "msme_registration",
          "iso_certification",
          "cin_certificate",
          // "form_g",
          "register_of_firms",
          "gst_certificate",
          "pan_card",
          "company_registration",
          "cancelled_cheque",
          "address_proof",
          "product_catalogs",
          "price_lists",
          "quality_certificates",
          // "iec_certificate",
          "company_image",
          "signature",
          "quality_certification_details",
          "quality_audit_report",
          "manufacturing_capacity",
          "current_major_clients",
        ];

        fileFields.forEach((field) => {
          const files = values[field] || [];
          if (field === "price_lists") {
            // Special handling for price_lists: send null if no file is present
            if (Array.isArray(files) && files.length > 0) {
              const fileObjects = files.filter(
                (fileObj) => fileObj instanceof File
              );
              if (fileObjects.length > 0) {
                fileObjects.forEach((fileObj) => {
                  formData.append(field, fileObj);
                });
              } else {
                // No new file uploaded, send null
                formData.append(field, null);
              }
            } else {
              // Empty array, send null
              formData.append(field, null);
            }
          } else {
            if (Array.isArray(files) && files.length > 0) {
              files.forEach((fileObj) => {
                if (fileObj instanceof File) {
                  formData.append(field, fileObj);
                }
              });
            }
          }
        });

        const endpoint = values.kyc_id ? "/vendor/kyc/update" : "/vendor/kyc";
        const method = values.kyc_id ? "post" : "post";

        const response = await api[method](endpoint, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        if (response.status >= 200 && response.status < 300) {
          const message = values.kyc_id
            ? "KYC details updated successfully!"
            : "KYC details submitted successfully!";
          toast.success(message);
          navigate("/merchant/dashboard");
          if (!values.kyc_id) {
            formik.resetForm();
            setKycId(null);
          } else {
            const refreshResponse = await api.get("/vendor/kyc/show");
            if (refreshResponse.data) {
              const refreshedData = transformApiDataToFormik(
                refreshResponse.data
              );
              formik.setValues(refreshedData);
            }
          }
        } else {
          toast.error(
            response.data?.message ||
              "Failed to submit KYC details. Please try again.",
            {
              variant: "error",
            }
          );
        }
      } catch (error) {
        let errorMessage = "Failed to submit KYC details. Please try again.";

        if (error.response) {
          errorMessage =
            error.response.data?.message ||
            `Server error: ${error.response.status}`;
        } else if (error.request) {
          errorMessage =
            "Unable to connect to server. Please check your internet connection.";
        } else {
          errorMessage = error.message || "An unexpected error occurred.";
        }

        toast.error(errorMessage, {
          variant: "error",
        });
      } finally {
        setIsLoading(false);
      }
    },
  });
  const handleTabChange = (tab) => {
    if (!isKyc && !enabledTabs.has(tab) && tab !== activeTab) {
      toast.error("Please complete the current step first");
      return;
    }
    setActiveTab(tab);
  };

  const handleSave = () => {
    formik.validateForm().then((errors) => {
      if (Object.keys(errors).length > 0) {
        const allFields = Object.keys(formik.values);
        const touchedFields = {};
        allFields.forEach((field) => {
          touchedFields[field] = true;
        });
        formik.setTouched(touchedFields);

        const tabFields = {
          "Legal Business Details": [
            "company_legal_name",
            // "taxpayer_type",
            "trade_name",
            "business_entity_type",
            "year_of_establishment",
            "business_category",
            "gstin",
            "gstVerified",
            "pan_number",
            "cin",
          ],
          Address: ["country", "state", "city", "factory_address", "pincode"],
          "Contact Information": [
            "primary_contact_name",
            "owner_name",
            "email",
            "mobile_number",
            "alternative_number",
            "whatsapp_number",
          ],
          "Products Capacity": [
            "product_categories",
            "brands_detail",
            "geographic_areas_served",
            "manufacturing_capacity_text",
            "serving_capacity",
            "manufacturing_capacity",
            "current_major_clients",
          ],
          "Financial Information": [
            "registered_name_with_bank",
            "bank_name",
            "account_number",
            "confirm_account_number",
            "ifsc_code",
            "branch_name",
            "annual_turnover_range",
          ],
          "Compliance Quality": ["testing_facility_available"],
          "Document Uploads": [
            "terms_and_conditions",
            "non_disclosure_agreement",
            "photograph_holding_gst_certificate",
            "msme_registration",
            "iso_certification",
            "cin_certificate",
            // "form_g",
            "register_of_firms",
            "gst_certificate",
            "pan_card",
            "company_registration",
            "cancelled_cheque",
            "address_proof",
            "product_catalogs",
            "price_lists",
            "quality_certificates",
          ],
          "Final Declaration Security": [
            "is_anti_fraud_declared",
            "is_terms_accepted",
            "signature",
            "is_nda_accepted",
            "company_image",
          ],
        };

        // First, check if current tab has any errors
        const currentTabFields = tabFields[activeTab] || [];
        const currentTabHasErrors = currentTabFields.some(
          (field) => errors[field]
        );

        // If current tab has errors, stay on current tab
        if (currentTabHasErrors) {
          toast.error("Please fix all validation errors before submitting", {
            variant: "error",
          });
          return;
        }

        // If current tab has no errors, find the first tab with errors
        const firstErrorField = Object.keys(errors)[0];
        for (const [tabName, fields] of Object.entries(tabFields)) {
          if (fields.includes(firstErrorField)) {
            setActiveTab(tabName);
            break;
          }
        }

        toast.error("Please fix all validation errors before submitting", {
          variant: "error",
        });
        return;
      }
      formik.handleSubmit();
    });
  };

  const handleNext = async () => {
    const currentTabFields = getCurrentTabFields();
    const touchedFields = {};
    currentTabFields.forEach((field) => {
      touchedFields[field] = true;
    });

    formik.setTouched(touchedFields);

    const currentTabSchema = kycValidationSchema.pick(currentTabFields);

    try {
      await currentTabSchema.validate(formik.values, { abortEarly: false });

      const currentIndex = tabItems.findIndex(
        (item) => item.label === activeTab
      );
      if (currentIndex < tabItems.length - 1) {
        const nextTab = tabItems[currentIndex + 1].label;
        setEnabledTabs((prev) => new Set([...prev, nextTab]));
        setActiveTab(nextTab);
      }
    } catch (error) {
      if (error.inner) {
        const validationErrors = {};
        error.inner.forEach((err) => {
          validationErrors[err.path] = err.message;
        });

        formik.setErrors(validationErrors);
      } else {
        toast.error(`Validation error: ${error.message}`, {
          variant: "error",
        });
      }
    }
  };

  const getCurrentTabFields = () => {
    const tabFields = {
      "Legal Business Details": [
        "company_legal_name",
        // "taxpayer_type",
        "trade_name",
        "business_entity_type",
        "year_of_establishment",
        "business_category",
        "gstin",
        "gstVerified",
        "pan_number",
        "cin",
      ],
      Address: ["country", "state", "city", "factory_address", "pincode"],
      "Contact Information": [
        "primary_contact_name",
        "owner_name",
        "email",
        "mobile_number",
        "alternative_number",
        "whatsapp_number",
      ],
      "Products Capacity": [
        "product_categories",
        "brands_detail",
        "geographic_areas_served",
        "manufacturing_capacity_text",
        "serving_capacity",
        "manufacturing_capacity",
        "current_major_clients",
      ],
      "Financial Information": [
        "registered_name_with_bank",
        "bank_name",
        "account_number",
        "confirm_account_number",
        "ifsc_code",
        "branch_name",
        "annual_turnover_range",
      ],
      "Compliance Quality": ["testing_facility_available"],
      "Document Uploads": [
        "terms_and_conditions",
        "non_disclosure_agreement",
        "photograph_holding_gst_certificate",
        "msme_registration",
        "iso_certification",
        "cin_certificate",
        // "form_g",
        "register_of_firms",
        "gst_certificate",
        "pan_card",
        "company_registration",
        "cancelled_cheque",
        "address_proof",
        "product_catalogs",
        "price_lists",
        "quality_certificates",
      ],
      "Final Declaration Security": [
        "is_anti_fraud_declared",
        "is_terms_accepted",
        "signature",
        "is_nda_accepted",
        "company_image",
      ],
    };

    return tabFields[activeTab] || [];
  };

  const handleBack = () => {
    const currentIndex = tabItems.findIndex((item) => item.label === activeTab);
    if (currentIndex > 0) {
      const prevTab = tabItems[currentIndex - 1].label;
      setActiveTab(prevTab);
    } else {
      window.history.back();
    }
  };

  const shouldShowSubmitButton =
    (settingData?.data?.user?.is_kyc === 1 &&
      settingData?.data?.user?.update_status === 1) ||
    settingData?.data?.user?.is_kyc === 0;

  const isReadOnly =
    (settingData?.data?.user?.is_kyc === 1 ||
      settingData?.data?.user?.is_kyc === 2) &&
    settingData?.data?.user?.update_status === 0;

  const isLastTab = () => {
    const currentIndex = tabItems.findIndex((item) => item.label === activeTab);
    return currentIndex === tabItems.length - 1;
  };

  const tabItems = [
    {
      label: "Legal Business Details",
      component: (
        <LegalBusinessDetails formik={formik} isReadOnly={isReadOnly} />
      ),
    },
    {
      label: "Address",
      component: <Address formik={formik} isReadOnly={isReadOnly} />,
    },
    {
      label: "Contact Information",
      component: <ContactInformation formik={formik} isReadOnly={isReadOnly} />,
    },
    {
      label: "Products Capacity",
      component: <ProductsCapacity formik={formik} isReadOnly={isReadOnly} />,
    },
    {
      label: "Financial Information",
      component: (
        <FinancialInformation formik={formik} isReadOnly={isReadOnly} />
      ),
    },
    {
      label: "Compliance Quality",
      component: <ComplianceQuality formik={formik} isReadOnly={isReadOnly} />,
    },
    {
      label: "Document Uploads",
      component: <DocumentUploads formik={formik} isReadOnly={isReadOnly} />,
    },
    {
      label: "Final Declaration Security",
      component: (
        <FinalDeclarationSecurity formik={formik} isReadOnly={isReadOnly} />
      ),
    },
  ];

  const handleRequestToAdmin = () => {
    setIsRequestModalOpen(true);
  };

  const handleCloseRequestModal = () => {
    setIsRequestModalOpen(false);
    setRequestData({
      subject: "",
      message: "",
    });
  };

  const handleRequestSubmit = async () => {
    if (!requestData.subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    if (!requestData.message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    try {
      setIsLoading(true);
      const response = await api.post("/vendor/request-to-admin", {
        subject: requestData.subject,
        message: requestData.message,
      });

      if (response.status >= 200 && response.status < 300) {
        toast.success("Request submitted successfully!");
        handleCloseRequestModal();
      } else {
        toast.error("Failed to submit request. Please try again.");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to submit request. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>KYC Verification | BuildMart</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>
            {kycId ? "Edit KYC Verification" : "KYC Verification"}
            {settingData?.data?.user?.is_kyc === 1 &&
              (settingData?.data?.user?.update_status === 0 ||
                settingData?.data?.user?.update_status === 1) && (
                <span className="status_badge status_badge--verified">
                  Verified
                </span>
              )}
          </h1>
          {settingData?.data?.user?.is_kyc === 1 &&
            settingData?.data?.user?.update_status === 0 && (
              <RippleButton
                type="button"
                variant="outline"
                className="back_button"
                onClick={handleRequestToAdmin}
              >
                Request to admin
              </RippleButton>
            )}
        </div>
        <div className="setting_main_section">
          <div className="setting_scroll">
            <ul className="nav nav-pills mb-3" role="tablist">
              {tabItems.map(({ label }) => {
                const id = label.toLowerCase().replace(/ & | /g, "-");
                const isActive = activeTab === label;
                const isDisabled =
                  !isKyc && !enabledTabs.has(label) && !isActive;
                return (
                  <li className="nav-item" role="presentation" key={label}>
                    <RippleButton
                      className={`nav-link ${isActive ? "active" : ""} ${
                        isDisabled ? "disabled" : ""
                      }`}
                      onClick={() => !isDisabled && handleTabChange(label)}
                      id={`pills-${id}-tab`}
                      data-bs-toggle="pill"
                      data-bs-target={`#pills-${id}`}
                      type="button"
                      role="tab"
                      aria-controls={`pills-${id}`}
                      aria-selected={activeTab === label}
                    >
                      {label}
                    </RippleButton>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="tab-content" id="pills-tabContent">
            {tabItems.map(({ label, component }) => {
              const id = label.toLowerCase().replace(/ & | /g, "-");
              return (
                <div
                  key={label}
                  className={`tab-pane fade ${
                    activeTab === label ? "show active" : ""
                  }`}
                  id={`pills-${id}`}
                  role="tabpanel"
                  aria-labelledby={`pills-${id}-tab`}
                  tabIndex="0"
                >
                  {component}
                </div>
              );
            })}
          </div>
          {shouldShowSubmitButton && (
            <div className="submit_button">
              {activeTab !== "Legal Business Details" && (
                <RippleButton
                  type="button"
                  variant="outline"
                  className="back_button"
                  onClick={handleBack}
                >
                  Back
                </RippleButton>
              )}
              <div className="next_button_container">
                <RippleButton
                  type="button"
                  variant="primary"
                  onClick={() => {
                    if (isLastTab()) {
                      handleSave();
                    } else {
                      handleNext();
                    }
                  }}
                  disabled={isLoading}
                  loading={isLoading}
                >
                  {isLastTab() ? (kycId ? "Update" : "Submit") : "Next"}
                </RippleButton>
              </div>
            </div>
          )}
          {/* {(isLoading || settingLoading)
            ? <div>Loading KYC data...</div>
            : <>
              
            </>
          } */}
        </div>
      </div>

      {/* Request to Admin Modal */}
      <CustomModal
        isOpen={isRequestModalOpen}
        onClose={handleCloseRequestModal}
        title="Request to Admin"
        size="medium"
        showFooter={true}
        loading={isLoading}
        actions={[
          {
            variant: "outline",
            onClick: handleCloseRequestModal,
            children: "Cancel",
            className: "cancel_button",
            disabled: isLoading,
          },
          {
            variant: "primary",
            onClick: handleRequestSubmit,
            children: "Submit",
            className: "submit_button",
            loading: true,
          },
        ]}
      >
        <div className="request_modal_form">
          <div className="form_group">
            <Input
              type="text"
              label="Subject"
              placeholder="Enter subject"
              value={requestData.subject}
              onChange={(e) =>
                setRequestData({ ...requestData, subject: e.target.value })
              }
              required={true}
              size="large"
            />
          </div>
          <div className="form_group">
            <label className="input-label">
              Message <span className="input-required">*</span>
            </label>
            <textarea
              className="form_textarea"
              placeholder="Enter your message"
              value={requestData.message}
              onChange={(e) =>
                setRequestData({ ...requestData, message: e.target.value })
              }
              rows={6}
            />
          </div>
        </div>
      </CustomModal>
    </>
  );
};

export default VendorKyc;
