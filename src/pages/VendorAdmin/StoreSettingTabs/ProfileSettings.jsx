import React, { useEffect, useState, useRef } from "react";
import Input from "../../../components/Input";
import Select from "react-select";
import { Pencil } from "lucide-react";
import { Country, State, City } from "country-state-city";
import useSettingUpdate from "../../../utils/hooks/useSettingUpdate";
import Avatar from "../../../resources/images/avatar-1.png";

const ProfileSettings = ({ formik }) => {
  const [logoPreview, setLogoPreview] = useState(null);
  const [isHoveringPhoto, setIsHoveringPhoto] = useState(false);
  const fileInputRef = useRef(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const { settingData } = useSettingUpdate();
  const userData = settingData?.data?.user;

  const businessTypeOptions = [
    { value: "Retail", label: "Retail" },
    { value: "Wholesale", label: "Wholesale" },
    { value: "Manufacturer", label: "Manufacturer" },
    { value: "Distributor", label: "Distributor" },
    { value: "Service Provider", label: "Service Provider" },
  ];

  const clickableSelectStyles = {
    control: (provided) => ({
      ...provided,
      cursor: "pointer",
      "&:hover": { cursor: "pointer" },
    }),
    valueContainer: (provided) => ({ ...provided, cursor: "pointer" }),
    input: (provided) => ({ ...provided, cursor: "pointer" }),
    placeholder: (provided) => ({ ...provided, cursor: "pointer" }),
    singleValue: (provided) => ({ ...provided, cursor: "pointer" }),
  };

  const countryOptions = Country.getAllCountries().map((country) => ({
    value: country.isoCode,
    label: country.name,
    isoCode: country.isoCode,
    numericId: country.phonecode || 0,
  }));

  const stateOptions = selectedCountry?.isoCode
    ? State.getStatesOfCountry(selectedCountry.isoCode).map((state) => ({
        value: state.isoCode,
        label: state.name,
        isoCode: state.isoCode,
        countryCode: state.countryCode,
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

  useEffect(() => {
    // Initialize selected country/state/city from existing form values
    const existingCountryLabel = formik.values.storeAddress?.country;
    const existingStateLabel = formik.values.storeAddress?.state;
    const existingCityLabel = formik.values.storeAddress?.city;

    if (existingCountryLabel && !selectedCountry) {
      const matchCountry = countryOptions.find(
        (c) => c.label === existingCountryLabel
      );
      if (matchCountry) setSelectedCountry(matchCountry);
    }

    if (selectedCountry && existingStateLabel && !selectedState) {
      const states = State.getStatesOfCountry(selectedCountry.isoCode).map(
        (s) => ({
          value: s.isoCode,
          label: s.name,
          isoCode: s.isoCode,
          countryCode: s.countryCode,
        })
      );
      const matchState = states.find((s) => s.label === existingStateLabel);
      if (matchState) setSelectedState(matchState);
    }

    if (
      selectedState &&
      existingCityLabel &&
      !selectedCity &&
      selectedState.countryCode
    ) {
      const cities = City.getCitiesOfState(
        selectedState.countryCode,
        selectedState.isoCode
      ).map((c) => ({ value: c.name, label: c.name }));
      const matchCity = cities.find((c) => c.label === existingCityLabel);
      if (matchCity) setSelectedCity(matchCity);
    }
  }, [
    formik.values.storeAddress?.country,
    formik.values.storeAddress?.state,
    formik.values.storeAddress?.city,
    selectedCountry,
    selectedState,
    selectedCity,
  ]);

  const handleCountryChange = (option) => {
    setSelectedCountry(option);
    setSelectedState(null);
    setSelectedCity(null);
    formik.setFieldValue("storeAddress.country", option?.label || "");
    formik.setFieldTouched("storeAddress.country", true);
  };

  const handleStateChange = (option) => {
    setSelectedState(option);
    setSelectedCity(null);
    formik.setFieldValue("storeAddress.state", option?.label || "");
    formik.setFieldTouched("storeAddress.state", true);
    formik.setFieldError("storeAddress.state", undefined);
  };

  const handleCityChange = (option) => {
    setSelectedCity(option);
    formik.setFieldValue("storeAddress.city", option?.label || "");
    formik.setFieldTouched("storeAddress.city", true);
    formik.setFieldError("storeAddress.city", undefined);
  };

  useEffect(() => {
    if (formik.values.store_logo) {
      if (formik.values.store_logo instanceof File) {
        const objectUrl = URL.createObjectURL(formik.values.store_logo);
        setLogoPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
      } else if (typeof formik.values.store_logo === "string") {
        setLogoPreview(formik.values.store_logo);
      }
    } else {
      setLogoPreview(null);
    }
  }, [formik.values.store_logo]);

  useEffect(() => {
    if (selectedCity && formik.errors.storeAddress?.city) {
      formik.setFieldError("storeAddress.city", undefined);
    }
  }, [selectedCity, formik.errors.storeAddress?.city, formik]);

  useEffect(() => {
    if (
      selectedState &&
      formik.values.storeAddress?.state &&
      formik.errors.storeAddress?.state
    ) {
      formik.setFieldError("storeAddress.state", undefined);
    }
  }, [
    selectedState,
    formik.values.storeAddress?.state,
    formik.errors.storeAddress?.state,
    formik,
  ]);

  const handleLogoSelect = (files) => {
    if (files && files.length > 0) {
      const file = files[0];
      const accepted = ["image/jpeg", "image/png", "image/webp"];
      const withinSize = file.size <= 2 * 1024 * 1024; // 2MB
      if (!accepted.includes(file.type)) return;
      if (!withinSize) return;
      formik.setFieldValue("store_logo", file);
    }
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };
  const storeLogo = userData?.store_logo;
  const storeLogoUrl = storeLogo
    ? `${process.env.REACT_APP_API_BASE_URL}/storage/${storeLogo}`
    : Avatar;

  return (
    <div className="profile_settings">
      <div className="settings_content">
        <div className="form_section">
          <h3>Profile Photo</h3>
          <div className="logo_upload_container">
            <div className="logo_upload_wrapper">
              <div
                className="logo_preview"
                style={{ position: "relative" }}
                onMouseEnter={() => setIsHoveringPhoto(true)}
                onMouseLeave={() => setIsHoveringPhoto(false)}
              >
                <div className="logo_placeholder">
                  {logoPreview ? (
                    <img
                      src={
                        logoPreview.startsWith("blob:") ||
                        logoPreview.startsWith("data:") ||
                        logoPreview.startsWith("http")
                          ? logoPreview
                          : `${process.env.REACT_APP_API_BASE_URL_IMAGE}${logoPreview}`
                      }
                      alt="Store Logo"
                      className="logo_image"
                    />
                  ) : (
                    <img src={storeLogoUrl} alt="Avatar" className="avatar" />
                  )}
                </div>

                {/* Hidden native input for selecting photo */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleLogoSelect(e.target.files)}
                  style={{ display: "none" }}
                />

                {/* Hover overlay with edit icon to add photo */}
                <button
                  type="button"
                  className="photo_edit_overlay"
                  title="Edit photo"
                  onClick={triggerUpload}
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(0,0,0,0.45)",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    opacity: isHoveringPhoto ? 1 : 0,
                    transition: "opacity 150ms ease-in-out",
                    borderRadius: "50%",
                  }}
                >
                  <Pencil size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="form_section">
          <h3>Store Information</h3>
          <div className="form_grid">
            <div className="form_group">
              <Input
                label="Store Name"
                name="storeName"
                size="large"
                value={formik.values.storeName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter store name"
                required
                error={formik.touched.storeName && formik.errors.storeName}
                errorMessage={
                  formik.touched.storeName && formik.errors.storeName
                }
              />
            </div>
            <div className="form_group">
              <label className="input-label">
                Business Type <span className="input-required">*</span>
              </label>
              <Select
                className="option_select"
                variant="large"
                name="businessType"
                value={formik.values.businessType}
                onChange={(option) =>
                  formik.setFieldValue("businessType", option)
                }
                onBlur={formik.handleBlur}
                placeholder="Select business type"
                options={businessTypeOptions}
                error={
                  formik.touched.businessType && formik.errors.businessType
                }
                required
              />
              {formik.touched.businessType && formik.errors.businessType && (
                <div className="input-error-message">
                  {formik.errors.businessType}
                </div>
              )}
            </div>
            <div className="form_group">
              <Input
                label="Contact Email"
                name="contactEmail"
                size="large"
                type="email"
                value={formik.values.contactEmail}
                disabled={true}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter contact email"
                error={
                  formik.touched.contactEmail && formik.errors.contactEmail
                }
                errorMessage={
                  formik.touched.contactEmail && formik.errors.contactEmail
                }
                required
              />
            </div>
            <div className="form_group">
              <Input
                label="Contact Phone"
                name="contactPhone"
                size="large"
                type="tel"
                className="input_mobile_number"
                value={formik.values.contactPhone}
                disabled={true}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter 10-digit mobile number"
                icon={<span className="input-prefix">+91</span>}
                iconPosition="left"
                maxLength={10}
                error={
                  formik.touched.contactPhone && formik.errors.contactPhone
                }
                errorMessage={
                  formik.touched.contactPhone && formik.errors.contactPhone
                }
                // errorMessage={formik.touched.contactPhone &&
                //   formik.errors.contactPhone}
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
                    placeholder="Select country"
                    isSearchable={true}
                    isClearable={false}
                    styles={clickableSelectStyles}
                    isDisabled={selectedCountry?.isoCode === "IN"}
                  />
                </div>
                {formik.touched.storeAddress?.country &&
                  formik.errors.storeAddress?.country && (
                    <div className="input-error-message">
                      {formik.errors.storeAddress.country}
                    </div>
                  )}
              </div>
            </div>
            <div className="form_group">
              <div className="input-wrapper">
                <label className="input-label">
                  State <span className="input-required">*</span>
                </label>
                <div className="select-wrapper">
                  <Select
                    className="react-select-container"
                    classNamePrefix="react-select"
                    options={stateOptions}
                    value={selectedState}
                    onChange={handleStateChange}
                    placeholder="Select state"
                    isSearchable={true}
                    isClearable={false}
                    isDisabled={!selectedCountry}
                    styles={clickableSelectStyles}
                  />
                </div>
                {formik.touched.storeAddress?.state &&
                  formik.errors.storeAddress?.state && (
                    <div className="input-error-message">
                      {formik.errors.storeAddress.state}
                    </div>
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
                    className="react-select-container"
                    classNamePrefix="react-select"
                    options={cityOptions}
                    value={selectedCity}
                    onChange={handleCityChange}
                    placeholder="Select city"
                    isSearchable={true}
                    isClearable={false}
                    isDisabled={!selectedState}
                    styles={clickableSelectStyles}
                  />
                </div>
                {formik.touched.storeAddress?.city &&
                  formik.errors.storeAddress?.city && (
                    <div className="input-error-message">
                      {formik.errors.storeAddress.city}
                    </div>
                  )}
              </div>
            </div>
            <div className="form_group">
              <Input
                label="Landmark"
                name="storeAddress.landmark"
                size="large"
                value={formik.values.storeAddress.landmark}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter landmark"
                error={
                  formik.touched.storeAddress?.landmark &&
                  formik.errors.storeAddress?.landmark
                }
              />
            </div>
            <div className="form_group">
              <Input
                label="Address Line 1"
                name="storeAddress.address_line1"
                size="large"
                value={formik.values.storeAddress.address_line1}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter address line 1"
                required
                error={
                  formik.touched.storeAddress?.address_line1 &&
                  formik.errors.storeAddress?.address_line1
                }
                errorMessage={
                  formik.touched.storeAddress?.address_line1 &&
                  formik.errors.storeAddress?.address_line1
                }
              />
            </div>
            <div className="form_group">
              <Input
                label="Address Line 2"
                name="storeAddress.address_line2"
                size="large"
                value={formik.values.storeAddress.address_line2}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter address line 2"
                error={
                  formik.touched.storeAddress?.address_line2 &&
                  formik.errors.storeAddress?.address_line2
                }
              />
            </div>

            <div className="form_group">
              <Input
                type="number"
                label="Pincode"
                name="storeAddress.pincode"
                size="large"
                value={formik.values.storeAddress.pincode}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter pincode"
                max={6}
                min={6}
                required
                error={
                  formik.touched.storeAddress?.pincode &&
                  formik.errors.storeAddress?.pincode
                }
                errorMessage={
                  formik.touched.storeAddress?.pincode &&
                  formik.errors.storeAddress?.pincode
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
