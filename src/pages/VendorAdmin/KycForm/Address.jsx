import React, { useEffect, useState } from "react";
import Select from "react-select";
import { Country, State, City } from "country-state-city";
import Input from "../../../components/Input";

const Address = ({ formik, isReadOnly = false }) => {
  const [selectedCountry, setSelectedCountry] = useState(formik.values.country);
  const [selectedState, setSelectedState] = useState(formik.values.state);
  const [selectedCity, setSelectedCity] = useState(formik.values.city);

  const IndiaCountryOption = {
    value: "IN",
    label: "India",
    isoCode: "IN",
    numericId: 91,
  };

  useEffect(() => {
    setSelectedCountry(IndiaCountryOption);
    formik.setFieldValue("country", IndiaCountryOption);
  }, []);

  // Sync local state with formik values when they change (e.g., from GST verification)
  useEffect(() => {
    if (formik.values.state && formik.values.state !== selectedState) {
      setSelectedState(formik.values.state);
    }
  }, [formik.values.state]);

  useEffect(() => {
    if (formik.values.city && formik.values.city !== selectedCity) {
      setSelectedCity(formik.values.city);
    }
  }, [formik.values.city]);

  const indianStateCodes = {
    AN: 35,
    AP: 37,
    AR: 12,
    AS: 18,
    BR: 10,
    CH: 4,
    CT: 22,
    DN: 26,
    DD: 25,
    DH: 26, // Dadra and Nagar Haveli and Daman and Diu
    DL: 7,
    GA: 30,
    GJ: 24,
    HR: 6,
    HP: 2,
    JK: 1,
    JH: 20,
    KA: 29,
    KL: 32,
    LA: 31,
    LD: 26,
    MP: 23,
    MH: 27,
    MN: 14,
    ML: 17,
    MZ: 15,
    NL: 13,
    OR: 21,
    PY: 34,
    PB: 3,
    RJ: 8,
    SK: 11,
    TN: 33,
    TG: 36,
    TR: 16,
    UP: 9,
    UT: 5,
    WB: 19,
  };
  const getStateId = (isoCode) => {
    return indianStateCodes[isoCode] || 0;
  };

  const handleCountryChange = (selectedOption) => {
    const countryWithName = {
      ...selectedOption,
      value: selectedOption.label,
      label: selectedOption.label,
    };
    setSelectedCountry(countryWithName);
    setSelectedState(null);
    setSelectedCity(null);
    formik.setFieldValue("country", countryWithName, false);
    formik.setFieldValue("state", null, false);
    formik.setFieldValue("city", null, false);
    formik.setFieldTouched("country", true);
    // Clear error immediately if value is valid
    if (countryWithName && countryWithName.value !== undefined) {
      formik.setFieldError("country", undefined);
    }
    // Clear validation errors for state and city when country changes
    if (formik.errors.state) {
      formik.setFieldError("state", undefined);
    }
    if (formik.errors.city) {
      formik.setFieldError("city", undefined);
    }
    // Then validate
    setTimeout(() => {
      formik.validateField("country");
    }, 0);
  };

  const handleStateChange = (selectedOption) => {
    const stateWithName = {
      ...selectedOption,
      value: selectedOption.label,
      label: selectedOption.label,
    };
    setSelectedState(stateWithName);
    setSelectedCity(null);
    formik.setFieldValue("state", stateWithName, false);
    formik.setFieldValue("city", null, false);
    formik.setFieldTouched("state", true);
    // Clear error immediately if value is valid
    if (stateWithName && stateWithName.value !== undefined) {
      formik.setFieldError("state", undefined);
    }
    // Clear city validation error when state changes
    if (formik.errors.city) {
      formik.setFieldError("city", undefined);
    }
    // Then validate
    setTimeout(() => {
      formik.validateField("state");
    }, 0);
  };

  const handleCityChange = (selectedOption) => {
    const newValue = selectedOption || null;
    setSelectedCity(newValue);
    formik.setFieldValue("city", newValue, false);
    formik.setFieldTouched("city", true);
    // Clear error immediately if value is valid
    if (newValue && newValue.value !== undefined) {
      formik.setFieldError("city", undefined);
    }
    // Then validate
    setTimeout(() => {
      formik.validateField("city");
    }, 0);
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
      numericId:
        selectedCountry.isoCode === "IN" ? getStateId(state.isoCode) : 0,
    }))
    : [];

  const excludedCityPatterns = ["(Surat)"];

  const cityOptions =
    selectedState?.isoCode && selectedState?.countryCode
      ? City.getCitiesOfState(
        selectedState.countryCode,
        selectedState.isoCode
      )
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
      "&:hover": { cursor: "pointer" },
    }),
    valueContainer: (provided) => ({ ...provided, cursor: "pointer" }),
    input: (provided) => ({ ...provided, cursor: "pointer" }),
    placeholder: (provided) => ({ ...provided, cursor: "pointer" }),
    singleValue: (provided) => ({ ...provided, cursor: "pointer" }),
  };

  return (
    <div className="form_main">
      <div className="input_form_main">
        <div className="input_main">
          <label className="form-label">Country</label>
          <Select
            className="react-select-container"
            classNamePrefix="react-select"
            options={countryOptions}
            value={selectedCountry}
            onChange={handleCountryChange}
            placeholder="Select Country"
            isSearchable={false}
            isClearable={false}
            isDisabled={true}
            styles={clickableSelectStyles}
          />
        </div>
        <div className="input_main">
          <label className="form-label">State</label>
          <Select
            className="react-select-container"
            classNamePrefix="react-select"
            options={stateOptions}
            value={selectedState}
            onChange={handleStateChange}
            placeholder="Select State"
            isSearchable={true}
            isClearable={false}
            isDisabled={true}
            styles={clickableSelectStyles}
          />
          {formik.touched.state && formik.errors.state && (
            <div className="input-error-message">{formik.errors.state}</div>
          )}
        </div>
        <div className="input_main">
          <label className="form-label">City</label>
          <Select
            className="react-select-container"
            classNamePrefix="react-select"
            options={cityOptions}
            value={selectedCity}
            onChange={handleCityChange}
            placeholder="Select City"
            isSearchable={true}
            isClearable={false}
            isDisabled={true}
            styles={clickableSelectStyles}
          />
          {formik.touched.city && formik.errors.city && (
            <div className="input-error-message">{formik.errors.city}</div>
          )}
        </div>
        <div className="input_main">
          <label className="form-label">Pincode</label>
          <Input
            type="number"
            variant="large"
            name="pincode"
            className="form-control"
            placeholder="Enter pincode"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.pincode}
            maxLength="6"
            disabled={true}
            error={formik.touched.pincode && formik.errors.pincode}
            errorMessage={formik.touched.pincode && formik.errors.pincode}
          />
        </div>
        <div className="input_main">
          <label className="form-label">Address</label>
          <textarea
            name="factory_address"
            className="form-control textarea"
            placeholder="Enter complete factory address"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.factory_address}
            rows="3"
            disabled={isReadOnly}
          />
          {formik.touched.factory_address && formik.errors.factory_address && (
            <div className="input-error-message">
              {formik.errors.factory_address}
            </div>
          )}
        </div>
        <div className="input_main">
          <label className="form-label">Landmark</label>
          <Input
            type="text"
            variant="large"
            name="landmark"
            className="form-control"
            placeholder="Enter nearby landmark"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.landmark}
            disabled={isReadOnly}
            error={formik.touched.landmark && formik.errors.landmark}
            errorMessage={formik.touched.landmark && formik.errors.landmark}
          />
        </div>
      </div>
      {/* <div className="input_main">
        <div className="form_switch_container">
          <label className="form_switch_label">
            <div className="switch">
              <input
                type="checkbox"
                name="is_same_as_primary"
                checked={formik.values.is_same_as_primary}
                onChange={(e) =>
                  formik.setFieldValue("is_same_as_primary", e.target.checked)
                }
                onBlur={formik.handleBlur}
              />
              <span className="slider"></span>
            </div>
            <span className="switch_text">Same as primary office</span>
          </label>
        </div>
      </div> */}
    </div>
  );
};

export default Address;
