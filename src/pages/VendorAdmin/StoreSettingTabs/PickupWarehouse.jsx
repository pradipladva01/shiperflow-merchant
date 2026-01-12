import React, { useState, useEffect } from "react";
import RippleButton from "../../../components/RippleButton";
import Input from "../../../components/Input";
import CustomModal from "../../../components/CustomModal";
import { Country, State, City } from "country-state-city";
import Select from "react-select";
import { api } from "../../../utils/axiosUtils";
import { toast } from "react-toastify";
import { Check, PencilIcon, TrashIcon } from "lucide-react";

const PickupWarehouse = ({ formik, onRefresh }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [defaultSettingId, setDefaultSettingId] = useState(null);

  // Fetch warehouses from API and map into local structure
  const refreshWarehouses = async () => {
    try {
      const res = await api.get("/vendor/settings/pickup-warehouse");
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

      const mapped = list.map((w) => ({
        id: w.id,
        name: w.warehouse_name ?? w.name ?? "",
        contactPerson: w.contact_person ?? "",
        contactPhone: w.contact_phone ?? "",
        addressLine1: w.address_line_1 ?? "",
        addressLine2: w.address_line_2 ?? "",
        country: w.country ?? "",
        state: w.state ?? "",
        city: w.city ?? "",
        pincode: w.pincode ?? "",
        isDefault: w.default === 1 || w.default === 1 || w.isDefault === true,
      }));

      formik.setFieldValue("warehouses", mapped);
    } catch (err) {
      // Don't show toast for unauthenticated errors (401) - user might be logged out
      if (err?.response?.status !== 401) {
        toast.error(
          err?.response?.data?.message || "Failed to load warehouses from API"
        );
      }
    }
  };

  const handleAddWarehouse = () => {
    setEditingWarehouse(null);
    setShowAddModal(true);
  };

  const handleEditWarehouse = (index) => {
    setEditingWarehouse(index);
    setShowAddModal(true);
  };

  const handleSaveWarehouse = async (warehouseData) => {
    if (editingWarehouse !== null && editingWarehouse !== undefined) {
      // Update existing warehouse via API
      try {
        const existing = formik.values.warehouses[editingWarehouse] || {};
        const id = existing.id;
        if (!id) {
          toast.error("Warehouse ID not found for update");
          return;
        }

        const payload = {
          name: warehouseData.name || "",
          contact_person: warehouseData.contactPerson || "",
          contact_phone: warehouseData.contactPhone || "",
          address_line_1: warehouseData.addressLine1 || "",
          address_line_2: warehouseData.addressLine2 || "",
          country: warehouseData.country || "",
          state: warehouseData.state || "",
          city: warehouseData.city || "",
          pincode: warehouseData.pincode || "",
        };

        await api.put(`/vendor/user-account/warehouses/${id}`, payload);

        const updatedWarehouses = formik.values.warehouses.map((w, index) =>
          index === editingWarehouse ? { ...w, ...warehouseData } : w
        );
        formik.setFieldValue("warehouses", updatedWarehouses);
        toast.success("Warehouse updated successfully");
      } catch (err) {
        toast.error(
          err?.response?.data?.message ||
            "Failed to update warehouse. Please try again."
        );
        return;
      }
    } else {
      // Add new warehouse
      try {
        const isFirstWarehouse = (formik.values.warehouses || []).length === 0;
        const fd = new FormData();
        fd.append("name", warehouseData.name || "");
        fd.append("contact_person", warehouseData.contactPerson || "");
        fd.append("contact_phone", warehouseData.contactPhone || "");
        fd.append("address_line_1", warehouseData.addressLine1 || "");
        fd.append("address_line_2", warehouseData.addressLine2 || "");
        fd.append("country", warehouseData.country || "");
        fd.append("state", warehouseData.state || "");
        fd.append("city", warehouseData.city || "");
        fd.append("pincode", warehouseData.pincode || "");
        // Auto-set first warehouse as default
        fd.append("default", isFirstWarehouse ? "1" : "0");

        const res = await api.post("/vendor/user-account/add/warehouses", fd);
        const createdId = res?.data?.data?.id || res?.data?.id;
        const newWarehouse = createdId
          ? { ...warehouseData, id: createdId }
          : warehouseData;
        // Reflect default status in local state
        const withDefaultFlag = {
          ...newWarehouse,
          isDefault: isFirstWarehouse,
        };

        formik.setFieldValue("warehouses", [
          ...formik.values.warehouses,
          withDefaultFlag,
        ]);
        toast.success("Warehouse added successfully");
      } catch (err) {
        toast.error(
          err?.response?.data?.message ||
            "Failed to add warehouse. Please try again."
        );
        return;
      }
    }
    setShowAddModal(false);
    setEditingWarehouse(null);
  };

  const handleDeleteWarehouse = async (index) => {
    try {
      const existing = formik.values.warehouses[index] || {};
      const id = existing.id;
      if (id) {
        await api.delete(`/vendor/user-account/warehouses/${id}`);
      }
      const updatedWarehouses = formik.values.warehouses.filter(
        (_, i) => i !== index
      );
      formik.setFieldValue("warehouses", updatedWarehouses);
      toast.success("Warehouse deleted successfully");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Failed to delete warehouse. Please try again."
      );
    }
  };

  // Ensure warehouse has required fields before attempting default
  const isWarehouseComplete = (w) => {
    const required = [
      w?.name,
      w?.contactPerson,
      w?.contactPhone,
      w?.addressLine1,
      w?.country,
      w?.state,
      w?.city,
      w?.pincode,
    ];
    return required.every((val) =>
      typeof val === "string" ? val.trim().length > 0 : !!val
    );
  };

  const handleSetDefaultWarehouse = async (index) => {
    try {
      const selected = formik.values.warehouses[index] || {};

      // Guard: block default setting if required fields are missing
      if (!isWarehouseComplete(selected)) {
        toast.error(
          "Please complete warehouse details (name, contact, address, location, pincode) before setting default."
        );
        return;
      }

      const prevWarehouses = [...formik.values.warehouses];
      setDefaultSettingId(selected.id ?? index);
      const updatedWarehouses = formik.values.warehouses.map((w, i) => ({
        ...w,
        isDefault: i === index,
      }));
      formik.setFieldValue("warehouses", updatedWarehouses);
      toast.success(`${selected.name || "Warehouse"} set as default`);

      // Attempt to sync with API if the warehouse has an id
      if (selected.id) {
        try {
          // Primary: use user-account warehouses endpoint with full payload
          const payloadUserAccount = {
            name: selected.name || "",
            contact_person: selected.contactPerson || "",
            contact_phone: selected.contactPhone || "",
            address_line_1: selected.addressLine1 || "",
            address_line_2: selected.addressLine2 || "",
            country: selected.country || "",
            state: selected.state || "",
            city: selected.city || "",
            pincode: selected.pincode || "",
            default: 1,
          };
          try {
            await api.put(
              `/vendor/user-account/warehouses/${selected.id}`,
              payloadUserAccount
            );
          } catch (err1) {
            // Secondary: settings endpoint may require different field names
            const payloadSettings = {
              warehouse_name: selected.name || "",
              contact_person: selected.contactPerson || "",
              contact_phone: selected.contactPhone || "",
              address_line_1: selected.addressLine1 || "",
              address_line_2: selected.addressLine2 || "",
              country: selected.country || "",
              state: selected.state || "",
              city: selected.city || "",
              pincode: selected.pincode || "",
              default: 1,
            };
            try {
              await api.put(
                `/vendor/settings/pickup-warehouse/${selected.id}`,
                payloadSettings
              );
            } catch (err2) {
              // Tertiary: fallback POST to collection route
              await api.post(`/vendor/settings/pickup-warehouse`, {
                id: selected.id,
                ...payloadSettings,
              });
            }
          }
        } catch (err) {
          toast.error(
            err?.response?.data?.message ||
              "Failed to sync default status. Saved locally."
          );
          // Revert local state on failure
          formik.setFieldValue("warehouses", prevWarehouses);
        }
      }
    } catch (err) {
      toast.error("Failed to set default warehouse");
    } finally {
      setDefaultSettingId(null);
    }
  };

  return (
    <div className="pickup_warehouse">
      <div className="settings_content">
        {formik.values.warehouses.length === 0 ? (
          <div className="empty_state">
            <div className="empty_icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 21h18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 21V7l8-4v18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M19 21V11l-6-4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h3>No warehouses yet</h3>
            <p>
              Add your first pickup warehouse to start managing your shipping
              locations. You'll need at least one warehouse to process orders.
            </p>
            <RippleButton
              variant="primary"
              onClick={handleAddWarehouse}
              className="add_warehouse_btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Add Your First Warehouse
            </RippleButton>
          </div>
        ) : (
          <div className="warehouses_list">
            <div className="warehouses_header">
              <h3>Your Warehouses ({formik.values.warehouses.length})</h3>
              <RippleButton
                variant="outline"
                onClick={handleAddWarehouse}
                className="add_warehouse_btn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5v14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5 12h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Add Warehouse
              </RippleButton>
            </div>

            <div className="warehouses_grid">
              {formik.values.warehouses.map((warehouse, index) => (
                <div
                  key={warehouse.id}
                  className={`warehouse_card ${
                    warehouse.isDefault ? "default" : ""
                  }`}
                >
                  <div className="warehouse_header">
                    <h4>{warehouse.name}</h4>
                    {warehouse.isDefault && (
                      <span className="default_badge">Default</span>
                    )}
                  </div>
                  <div className="warehouse_details">
                    <p className="warehouse_address">
                      {warehouse.addressLine1}, {warehouse.city},{" "}
                      {warehouse.state}, {warehouse.country} -{" "}
                      {warehouse.pincode}
                    </p>
                    <p className="warehouse_contact">
                      {warehouse.contactPerson} • {warehouse.contactPhone}
                    </p>
                  </div>
                  <div className="warehouse_actions">
                    <button
                      onClick={() => handleEditWarehouse(index)}
                      className="action_btn"
                    >
                      <PencilIcon size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteWarehouse(index)}
                      className="action_btn"
                      disabled={warehouse.isDefault}
                    >
                      <TrashIcon size={16} />
                      Delete
                    </button>
                    {!warehouse.isDefault && (
                      <button
                        onClick={() => handleSetDefaultWarehouse(index)}
                        className="action_btn"
                        disabled={defaultSettingId === (warehouse.id ?? index)}
                      >
                        <Check size={16} />
                        Set as Default
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Warehouse Modal */}
      <WarehouseModal
        isOpen={showAddModal}
        warehouse={
          editingWarehouse !== null && editingWarehouse !== undefined
            ? formik.values.warehouses[editingWarehouse]
            : null
        }
        onSave={handleSaveWarehouse}
        onClose={() => {
          setShowAddModal(false);
          setEditingWarehouse(null);
        }}
      />
    </div>
  );
};

// Warehouse Modal Component
const WarehouseModal = ({ isOpen, warehouse, onSave, onClose }) => {
  const [selectedCountry, setSelectedCountry] = useState({
    value: "IN",
    label: "India",
    isoCode: "IN",
    numericId: 149,
  });
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);

  const [formData, setFormData] = useState({
    name: warehouse?.name || "",
    addressLine1: warehouse?.addressLine1 || "",
    addressLine2: warehouse?.addressLine2 || "",
    city: warehouse?.city || "",
    cityId: warehouse?.cityId || "",
    state: warehouse?.state || "",
    stateId: warehouse?.stateId || null,
    country: warehouse?.country || "India",
    countryId: warehouse?.countryId || 149,
    pincode: warehouse?.pincode || "",
    contactPerson: warehouse?.contactPerson || "",
    contactPhone: warehouse?.contactPhone || "",
    isDefault: warehouse?.isDefault || false,
  });

  const [errors, setErrors] = useState({});

  // Prefill text inputs when editing, reset on add
  useEffect(() => {
    if (!isOpen) {
      setErrors({});
      return;
    }
    if (warehouse) {
      setFormData((prev) => ({
        ...prev,
        name: warehouse.name || "",
        addressLine1: warehouse.addressLine1 || "",
        addressLine2: warehouse.addressLine2 || "",
        city: warehouse.city || "",
        state: warehouse.state || "",
        country: warehouse.country || "India",
        pincode: warehouse.pincode || "",
        contactPerson: warehouse.contactPerson || "",
        contactPhone: warehouse.contactPhone || "",
        isDefault: !!warehouse.isDefault,
      }));
    } else {
      setFormData({
        name: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        cityId: "",
        state: "",
        stateId: null,
        country: "India",
        countryId: 149,
        pincode: "",
        contactPerson: "",
        contactPhone: "",
        isDefault: false,
      });
    }
    setErrors({});
  }, [isOpen, warehouse]);

  // Prefill selects when editing
  useEffect(() => {
    if (!isOpen || !warehouse) return;
    // Prefill country
    const allCountries = Country?.getAllCountries?.() || [];
    const country = allCountries.find(
      (c) =>
        c?.name?.toLowerCase() === (warehouse.country || "India").toLowerCase()
    );
    if (country) {
      const countryOption = {
        value: country.isoCode,
        label: country.name,
        isoCode: country.isoCode,
        numericId: country.phonecode || 0,
      };
      setSelectedCountry(countryOption);

      // Prefill state
      const states = State.getStatesOfCountry(country.isoCode) || [];
      const st = states.find(
        (s) => s?.name?.toLowerCase() === (warehouse.state || "").toLowerCase()
      );
      if (st) {
        const stateOption = {
          value: st.isoCode,
          label: st.name,
          isoCode: st.isoCode,
          countryCode: st.countryCode,
          numericId:
            country.isoCode === "IN" ? indianStateCodes[st.isoCode] || 0 : 0,
        };
        setSelectedState(stateOption);

        // Prefill city
        const cities = City.getCitiesOfState(st.countryCode, st.isoCode) || [];
        const ct = cities.find(
          (c) => c?.name?.toLowerCase() === (warehouse.city || "").toLowerCase()
        );
        if (ct) {
          const cityIndex = cities.findIndex((c) => c.name === ct.name);
          setSelectedCity({
            value: ct.name,
            label: ct.name,
            numericId: (stateOption.numericId || 0) * 100 + cityIndex + 1,
          });
        } else {
          setSelectedCity(null);
        }
      } else {
        setSelectedState(null);
        setSelectedCity(null);
      }
    }
  }, [isOpen, warehouse]);

  const indianStateCodes = {
    AN: 35, // Andaman and Nicobar Islands
    AP: 37, // Andhra Pradesh
    AR: 12, // Arunachal Pradesh
    AS: 18, // Assam
    BR: 10, // Bihar
    CH: 4, // Chandigarh
    CT: 22, // Chhattisgarh
    DN: 26, // Dadra and Nagar Haveli
    DD: 25, // Daman and Diu
    DH: 26, // Dadra and Nagar Haveli and Daman and Diu
    DL: 7, // Delhi
    GA: 30, // Goa
    GJ: 24, // Gujarat
    HR: 6, // Haryana
    HP: 2, // Himachal Pradesh
    JK: 1, // Jammu and Kashmir
    JH: 20, // Jharkhand
    KA: 29, // Karnataka
    KL: 32, // Kerala
    LA: 31, // Ladakh
    LD: 26, // Lakshadweep
    MP: 23, // Madhya Pradesh
    MH: 27, // Maharashtra
    MN: 14, // Manipur
    ML: 17, // Meghalaya
    MZ: 15, // Mizoram
    NL: 13, // Nagaland
    OR: 21, // Odisha
    PY: 34, // Puducherry
    PB: 3, // Punjab
    RJ: 8, // Rajasthan
    SK: 11, // Sikkim
    TN: 33, // Tamil Nadu
    TG: 36, // Telangana
    TR: 16, // Tripura
    UP: 9, // Uttar Pradesh
    UT: 5, // Uttarakhand
    WB: 19, // West Bengal
  };

  // Function to get proper state ID
  const getStateId = (isoCode) => {
    return indianStateCodes[isoCode] || 0;
  };

  // Handle country change
  const handleCountryChange = (selectedOption) => {
    setSelectedCountry(selectedOption);
    setSelectedState(null);
    setSelectedCity(null);
    setFormData((prev) => ({
      ...prev,
      country: selectedOption?.label || "",
      countryId: selectedOption?.numericId || "",
      stateId: null,
      city: "",
      cityId: "",
    }));
  };

  // Handle state change
  const handleStateChange = (selectedOption) => {
    setSelectedState(selectedOption);
    setSelectedCity(null);
    const numericStateId =
      selectedCountry?.isoCode === "IN"
        ? getStateId(selectedOption?.isoCode)
        : selectedOption?.numericId || 0;
    setFormData((prev) => ({
      ...prev,
      state: selectedOption?.label || "",
      stateId: numericStateId,
      city: "",
      cityId: "",
    }));
    // Clear errors
    if (errors.state) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.state;
        return newErrors;
      });
    }
  };

  // Handle city change
  const handleCityChange = (selectedOption) => {
    setSelectedCity(selectedOption);
    const cityId = selectedOption?.numericId || 0;
    setFormData((prev) => ({
      ...prev,
      city: selectedOption?.label || "",
      cityId: cityId,
      stateId: cityId ? Math.floor(cityId / 100) : prev.stateId,
    }));
    // Clear errors
    if (errors.city) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.city;
        return newErrors;
      });
    }
  };

  // Get country options
  const countryOptions =
    Country?.getAllCountries?.()?.map((country) => ({
      value: country.isoCode,
      label: country.name,
      isoCode: country.isoCode,
      numericId: country.phonecode || 0,
    })) || [];

  // Get state options based on selected country
  const stateOptions = selectedCountry?.isoCode
    ? State.getStatesOfCountry(selectedCountry.isoCode).map((state) => ({
        value: state.isoCode,
        label: state.name,
        isoCode: state.isoCode,
        countryCode: state.countryCode,
        numericId:
          selectedCountry.isoCode === "IN" ? getStateId(state.isoCode) : 0,
      }))
    : [];

  const excludedCityPatterns = ["(Surat)"];

  const cityOptions =
    selectedState?.isoCode && selectedState?.countryCode
      ? City.getCitiesOfState(selectedState.countryCode, selectedState.isoCode)
          .filter(
            (city) =>
              !excludedCityPatterns.some((keyword) =>
                city.name.includes(keyword)
              )
          )
          .map((city, index) => ({
            value: city.name,
            label: city.name,
            numericId: selectedState.numericId * 100 + index + 1,
          }))
      : [];

  const clickableSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      cursor: "pointer",
      borderColor: state.isFocused
        ? state.selectProps.className?.includes("react-select-container--error")
          ? "#dc3545"
          : "#007bff"
        : state.selectProps.className?.includes("react-select-container--error")
        ? "#dc3545"
        : provided.borderColor,
      "&:hover": {
        cursor: "pointer",
        borderColor: state.selectProps.className?.includes(
          "react-select-container--error"
        )
          ? "#dc3545"
          : provided.borderColor,
      },
    }),
    valueContainer: (provided) => ({
      ...provided,
      cursor: "pointer",
    }),
    input: (provided) => ({
      ...provided,
      cursor: "pointer",
    }),
    placeholder: (provided) => ({
      ...provided,
      cursor: "pointer",
    }),
    singleValue: (provided) => ({
      ...provided,
      cursor: "pointer",
    }),
  };

  // Validation function
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Warehouse name is required";
    }

    if (!formData.contactPerson || formData.contactPerson.trim() === "") {
      newErrors.contactPerson = "Contact person is required";
    }

    if (!formData.contactPhone || formData.contactPhone.trim() === "") {
      newErrors.contactPhone = "Contact phone is required";
    } else if (formData.contactPhone.length !== 10) {
      newErrors.contactPhone = "Contact phone must be 10 digits";
    }

    if (!formData.addressLine1 || formData.addressLine1.trim() === "") {
      newErrors.addressLine1 = "Address line 1 is required";
    }

    if (!selectedState) {
      newErrors.state = "State is required";
    }

    if (!selectedCity) {
      newErrors.city = "City is required";
    }

    if (!formData.pincode || formData.pincode.trim() === "") {
      newErrors.pincode = "Pincode is required";
    } else if (formData.pincode.length !== 6) {
      newErrors.pincode = "Pincode must be 6 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      if (!warehouse) {
        setFormData({
          name: "",
          addressLine1: "",
          addressLine2: "",
          city: "",
          cityId: "",
          state: "",
          stateId: null,
          country: "India",
          countryId: 149,
          pincode: "",
          contactPerson: "",
          contactPhone: "",
          isDefault: false,
        });
        setSelectedCountry({
          value: "IN",
          label: "India",
          isoCode: "IN",
          numericId: 149,
        });
        setSelectedState(null);
        setSelectedCity(null);
        setErrors({});
      }
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const modalActions = [
    {
      variant: "outline",
      size: "medium",
      onClick: onClose,
      children: "Cancel",
      className: "cancel_button",
    },
    {
      variant: "primary",
      size: "medium",
      onClick: handleSubmit,
      children: warehouse ? "Update Warehouse" : "Add Warehouse",
      className: "submit_button",
    },
  ];

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={warehouse ? "Edit Warehouse" : "Add New Warehouse"}
      size="large"
      actions={modalActions}
      showFooter={true}
      closeOnOverlayClick={true}
    >
      <form onSubmit={handleSubmit} className="modal_form">
        <div className="form_section">
          <div className="form_grid">
            <div className="form_group">
              <Input
                label="Warehouse Name "
                name="name"
                required
                size="large"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter warehouse name"
                error={!!errors.name}
                errorMessage={errors.name}
              />
            </div>

            <div className="form_group">
              <Input
                size="large"
                label="Contact Person "
                name="contactPerson"
                value={formData.contactPerson}
                onChange={(e) => handleChange("contactPerson", e.target.value)}
                placeholder="Enter contact person name"
                required
                error={!!errors.contactPerson}
                errorMessage={errors.contactPerson}
              />
            </div>

            <div className="form_group">
              <Input
                size="large"
                label="Contact Phone"
                name="contactPhone"
                className="input_mobile_number"
                type="tel"
                value={formData.contactPhone}
                onChange={(e) => {
                  const cleaned = e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10);
                  handleChange("contactPhone", cleaned);
                }}
                placeholder="Enter 10-digit mobile number"
                icon={<span className="input-prefix">+91</span>}
                iconPosition="left"
                maxLength={10}
                required
                error={!!errors.contactPhone}
                errorMessage={errors.contactPhone}
              />
            </div>
            <div className="form_group full_width">
              <label className="input-label">
                Address Line 1 <span className="input-required">*</span>
              </label>
              <textarea
                name="addressLine1"
                value={formData.addressLine1}
                onChange={(e) => handleChange("addressLine1", e.target.value)}
                placeholder="Enter complete address"
                className={`form_textarea ${
                  errors.addressLine1 ? "form_textarea--error" : ""
                }`}
                rows={3}
                required
              />
              {errors.addressLine1 && (
                <div className="input-error-message">{errors.addressLine1}</div>
              )}
            </div>

            <div className="form_group">
              <Input
                size="large"
                label="Address Line 2 (Optional)"
                name="addressLine2"
                value={formData.addressLine2}
                onChange={(e) => handleChange("addressLine2", e.target.value)}
                placeholder="Additional address details"
              />
            </div>

            <div className="form_group">
              <div className="input-wrapper">
                <label className="input-label">
                  Country <span className="input-required">*</span>
                </label>
                <div className="select-wrapper">
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    options={countryOptions}
                    value={selectedCountry}
                    onChange={handleCountryChange}
                    placeholder="Select Country"
                    isSearchable={true}
                    isDisabled={true}
                    isClearable={false}
                    styles={clickableSelectStyles}
                  />
                </div>
              </div>
            </div>

            <div className="form_group">
              <div className="input-wrapper">
                <label className="input-label">
                  State <span className="input-required">*</span>
                </label>
                <div className="select-wrapper">
                  <Select
                    className={`react-select-container ${
                      errors.state ? "react-select-container--error" : ""
                    }`}
                    classNamePrefix="react-select"
                    options={stateOptions}
                    value={selectedState}
                    onChange={handleStateChange}
                    placeholder="Select State"
                    isSearchable={true}
                    isClearable={false}
                    isDisabled={!selectedCountry}
                    styles={clickableSelectStyles}
                  />
                </div>
                {errors.state && (
                  <div className="input-error-message">{errors.state}</div>
                )}
              </div>
            </div>

            <div className="form_group">
              <div className="input-wrapper">
                <label className="input-label">
                  City <span className="input-required">*</span>
                </label>
                <div className="select-wrapper">
                  <Select
                    className={`react-select-container ${
                      errors.city ? "react-select-container--error" : ""
                    }`}
                    classNamePrefix="react-select"
                    options={cityOptions}
                    value={selectedCity}
                    onChange={handleCityChange}
                    placeholder="Select City"
                    isSearchable={true}
                    isClearable={false}
                    isDisabled={!selectedState}
                    styles={clickableSelectStyles}
                  />
                </div>
                {errors.city && (
                  <div className="input-error-message">{errors.city}</div>
                )}
              </div>
            </div>

            <div className="form_group">
              <Input
                label="Pincode "
                size="large"
                name="pincode"
                type="number"
                value={formData.pincode}
                onChange={(e) => handleChange("pincode", e.target.value)}
                placeholder="Enter 6-digit pincode"
                required
                error={!!errors.pincode}
                errorMessage={errors.pincode}
              />
            </div>
          </div>
        </div>
      </form>
    </CustomModal>
  );
};

export default PickupWarehouse;
