import React, { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import RippleButton from "../../components/RippleButton";
import { toast } from "react-toastify";
import { useLogout } from "../../utils/hooks/auth/useLogout";
import ProfileSettings from "./StoreSettingTabs/ProfileSettings";
import BusinessInformation from "./StoreSettingTabs/BusinessInformation";
import PickupWarehouse from "./StoreSettingTabs/PickupWarehouse";
import SecurityPassword from "./StoreSettingTabs/SecurityPassword";
import { Helmet } from "react-helmet-async";
import { api } from "../../utils/axiosUtils";
import useSettingUpdate from "../../utils/hooks/useSettingUpdate";

const VendorStoreSetting = () => {
  const { logout } = useLogout();
  const { loadSettingData } = useSettingUpdate();

  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("activeStoreTab") || "Profile Settings";
  });
  const [isLoading, setIsLoading] = useState(false);

  const passwordValidationSchema = Yup.object().shape({
    currentPassword: Yup.string().required("Current password is required"),
    newPassword: Yup.string()
      .test(
        "password-requirements",
        "Password must be 8-15 characters and contain at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&)",
        function (value) {
          if (!value) return true; // Let required() handle empty values
          if (value.length < 8 || value.length > 15) return false;
          if (!/[a-z]/.test(value)) return false;
          if (!/[A-Z]/.test(value)) return false;
          if (!/\d/.test(value)) return false;
          if (!/[@$!%*?&]/.test(value)) return false;
          return true;
        }
      )
      .required("New password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
      .required("Confirm password is required"),
  });

  const validationSchema = Yup.object().shape({
    storeName: Yup.string().required("Store name is required"),
    businessType: Yup.object().required("Business type is required"),
    contactEmail: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
    contactPhone: Yup.string()
      .matches(/^[0-9]{10}$/, "Phone number must be 10 digits")
      .required("Phone number is required"),
    storeAddress: Yup.object().shape({
      address_line1: Yup.string().required("Address line 1 is required"),
      city: Yup.string().required("City is required"),
      state: Yup.string().required("State is required"),
      country: Yup.string().required("Country is required"),
      pincode: Yup.string()
        .required("Pincode is required")
        .matches(/^\d{6}$/, "Pincode must be exactly 6 digits"),
    }),
  });
  const ProfileValidationSchema = Yup.object().shape({
    displayName: Yup.string().required("Display name is required"),
    aboutStore: Yup.string().max(
      500,
      "About your store must be less than or equal to 500 characters"
    ),
  });

  const formik = useFormik({
    validateOnChange: true,
    validateOnBlur: true,
    validationSchema:
      activeTab === "Profile Settings"
        ? validationSchema
        : activeTab === "Profile Information"
        ? ProfileValidationSchema
        : null,
    initialValues: {
      store_logo: null,
      storeName: "",
      businessType: "",
      contactEmail: "",
      contactPhone: "",
      storeAddress: {
        address_line1: "",
        address_line2: "",
        landmark: "",
        city: "",
        state: "",
        country: "",
        pincode: "",
      },

      displayName: "",
      aboutStore: "",

      useDefaultPolicy: true,
      shippingPolicy: "",
      returnPolicy: "",
      cancellationPolicy: "",

      orderEmail: true,
      orderSms: true,
      orderPush: true,
      returnEmail: false,
      returnSms: false,
      paymentEmail: true,
      paymentSms: false,

      warehouses: [],

      courierApiKey: "",
      courierApiSecret: "",

      currentPassword: "",
      newPassword: "",
      confirmPassword: "",

      tickets: [],

      feedbackType: "",
      feedbackTitle: "",
      feedbackDescription: "",
      feedbackScreenshot: null,
    },
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        switch (activeTab) {
          case "Profile Settings":
            const profileFormData = new FormData();
            if (
              values?.store_logo instanceof File ||
              (typeof Blob !== "undefined" &&
                values?.store_logo instanceof Blob)
            ) {
              profileFormData.append("store_logo", values.store_logo);
            }
            profileFormData.append("store_name", values?.storeName);
            profileFormData.append(
              "business_type",
              values?.businessType?.value || ""
            );
            profileFormData.append("contact_email", values?.contactEmail);
            profileFormData.append("contact_phone", values?.contactPhone);
            Object.entries(values?.storeAddress).forEach(([key, value]) => {
              profileFormData.append(`store_address[${key}]`, value);
            });
            await api.post("/vendor/settings/profile", profileFormData, {
              headers: { "Content-Type": "multipart/form-data" },
            });
            fetchInitialData();
            loadSettingData();
            break;

          case "Profile Information":
            await api.post("/vendor/settings/business-information", {
              display_name: values?.displayName,
              about_your_store: values?.aboutStore,
            });
            loadSettingData();
            break;

          case "Integrations":
            await api.post("/vendor/settings/courier-settings", {
              api_key: values?.courierApiKey,
              api_secret: values?.courierApiSecret,
            });
            break;

          case "Security & Password":
            try {
              const response = await api.post("/vendor/settings/security", {
                current_password: values?.currentPassword,
                new_password: values?.newPassword,
                confirm_new_password: values?.confirmPassword,
              });

              if (response.data && response.data.message) {
                toast.success(response.data.message, { variant: "success" });
              } else {
                toast.success(
                  "Password updated successfully! Please login again with your new password.",
                  { variant: "success" }
                );
              }

              // Logout user after successful password change
              setTimeout(() => {
                logout();
              }, 1500);
            } catch (error) {
              // Handle API errors
              if (
                error.response &&
                error.response.data &&
                error.response.data.message
              ) {
                toast.error(error.response.data.message, { variant: "error" });
              } else {
                toast.error("Failed to update password. Please try again.", {
                  variant: "error",
                });
              }
              // Re-throw the error to be caught by the outer try-catch
              throw error;
            }
            break;

          default:
            break;
        }
        toast.success("Settings saved successfully!", { variant: "success" });
      } catch (error) {
        toast.error("Failed to save settings. Please try again.", {
          variant: "error",
        });
      } finally {
        setIsLoading(false);
      }
    },
  });

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const profileResponse = await api.get("/vendor/settings/profile");
      formik.setValues({
        ...formik.values,
        store_logo: profileResponse?.data?.store_logo || null,
        storeName: profileResponse?.data?.store_name || "",
        businessType: profileResponse?.data?.business_type
          ? {
              value: profileResponse?.data?.business_type,
              label: profileResponse?.data?.business_type,
            }
          : "",
        contactEmail: profileResponse?.data?.contact_email || "",
        contactPhone: profileResponse?.data?.contact_phone || "",
        storeAddress: {
          address_line1:
            profileResponse?.data?.store_address?.address_line1 || "",
          address_line2:
            profileResponse?.data?.store_address?.address_line2 || "",
          landmark: profileResponse?.data?.store_address?.landmark || "",
          city: profileResponse?.data?.store_address?.city || "",
          state: profileResponse?.data?.store_address?.state || "",
          country: profileResponse?.data?.store_address?.country || "India",
          pincode: profileResponse?.data?.store_address?.pincode || "",
        },
      });

      const businessResponse = await api.get(
        "/vendor/settings/business-information"
      );
      formik.setValues((prev) => ({
        ...prev,
        displayName: businessResponse.data.display_name || "",
        aboutStore: businessResponse.data.about_your_store || "",
      }));

      const warehouseResponse = await api.get(
        "/vendor/settings/pickup-warehouse"
      );
      formik.setValues((prev) => ({
        ...prev,
        warehouses: Array.isArray(warehouseResponse.data)
          ? warehouseResponse.data.map((warehouse) => ({
              name: warehouse?.warehouse_name || "",
              contactPerson: warehouse.contact_person,
              contactPhone: warehouse.contact_phone,
              addressLine1: warehouse.address_line_1,
              addressLine2: warehouse.address_line_2,
              country: warehouse.country,
              state: warehouse.state,
              city: warehouse.city,
              pincode: warehouse.pincode,
              isDefault: warehouse.default === 1,
              id: warehouse.id,
            }))
          : [],
      }));

      const courierResponse = await api.get(
        "/vendor/settings/courier-settings"
      );
      formik.setValues((prev) => ({
        ...prev,
        courierApiKey: courierResponse.data.api_key || "",
        courierApiSecret: courierResponse.data.api_secret || "",
      }));
      formik.setValues((prev) => ({
        ...prev,
      }));
    } catch (error) {
      toast.error("Failed to fetch initial settings.", {
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleTabChange = (label) => {
    setActiveTab(label);
    localStorage.setItem("activeStoreTab", label);
  };

  const handleSave = async () => {
    if (activeTab === "Security & Password") {
      try {
        // Validate password fields
        await passwordValidationSchema.validate(
          {
            currentPassword: formik.values.currentPassword,
            newPassword: formik.values.newPassword,
            confirmPassword: formik.values.confirmPassword,
          },
          { abortEarly: false }
        );

        // If validation passes, submit the form
        formik.handleSubmit();
      } catch (error) {
        // Handle validation errors
        const errors = {};
        error.inner.forEach((err) => {
          errors[err.path] = err.message;
        });
        formik.setErrors(errors);
      }
    } else {
      formik.handleSubmit();
    }
  };

  const tabItems = [
    {
      label: "Profile Settings",
      component: <ProfileSettings formik={formik} />,
    },
    {
      label: "Profile Information",
      component: <BusinessInformation formik={formik} />,
    },
    {
      label: "Pickup Warehouse",
      component: (
        <PickupWarehouse formik={formik} onRefresh={fetchInitialData} />
      ),
    },
    {
      label: "Security & Password",
      component: (
        <SecurityPassword
          formik={formik}
          validationSchema={passwordValidationSchema}
        />
      ),
    },
  ];

  useEffect(() => {
    return () => {
      localStorage.removeItem("activeStoreTab");
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>Settings - Vendor Dashboard | BuildMart Admin</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>Settings</h1>
        </div>
        <div className="setting_main_section">
          <div className="setting_scroll">
            <ul className="nav nav-pills mb-3" role="tablist">
              {tabItems.map(({ label }) => {
                const id = label.toLowerCase().replace(/ & | /g, "-");
                return (
                  <li className="nav-item" role="presentation" key={label}>
                    <RippleButton
                      className={`nav-link ${
                        activeTab === label ? "active" : ""
                      }`}
                      onClick={() => handleTabChange(label)}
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
          {activeTab !== "Pickup Warehouse" && (
            <div className="submit_button">
              <RippleButton
                type="button"
                variant="primary"
                onClick={handleSave}
                disabled={isLoading}
                loading={isLoading}
              >
                Save Changes
              </RippleButton>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default VendorStoreSetting;
