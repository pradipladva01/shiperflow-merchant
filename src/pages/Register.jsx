import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import RippleButton from "../components/RippleButton";
import Input from "../components/Input";
import { sanitizeIndianPhone } from "../common/common-functions";
import { useRegister } from "../utils/hooks/auth/useRegister";
import RegistrationOtpModal from "../components/RegistrationOtpModal";
import { Country, State, City } from "country-state-city";
import Select from "react-select";
import { Eye, EyeOff } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Logo from "../resources/images/Logo-Transperent.png";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/autoplay";
import slider1 from "../resources/images/slider-1.png";
import slider2 from "../resources/images/slider-2.png";
import slider3 from "../resources/images/slider-3.png";
import LogoMobile from "../resources/images/Logo.png";
const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState({
    value: "IN",
    label: "India",
    isoCode: "IN",
    numericId: 149,
  });
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [registrationKey, setRegistrationKey] = useState("");

  const { register, isLoading: registerLoading } = useRegister();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      company_name: "",
      country: "India",
      countryId: 149,
      state_code: 0,
      state: "",
      city: "",
      pincode: "",
      phone: "",
      password: "",
      password_confirmation: "",
      role_id: 2,
      type: "email",
      registration_key: "",
    },
    validationSchema: Yup.object({
      name: Yup.string()
        .min(2, "Name must be at least 2 characters")
        .max(50, "Name must be less than 50 characters")
        .matches(/^[a-zA-Z\s]+$/, "Name can only contain letters and spaces")
        .required("Name is required"),
      email: Yup.string()
        .required("Email is required")
        .test(
          "email-validation",
          "Please enter a valid email",
          function (value) {
            if (!value) return true;

            const email = value.trim();

            const atCount = (email.match(/@/g) || []).length;
            if (atCount === 0) {
              return this.createError({
                message: "Email must contain @ symbol",
              });
            }
            if (atCount > 1) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            const parts = email.split("@");
            const localPart = parts[0];
            const domainPart = parts[1];

            if (!localPart || !domainPart) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }
            if (/\s/.test(localPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (!/^[a-zA-Z0-9._-]+$/.test(localPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (/<[^>]*>/.test(email)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (/\$/.test(domainPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (localPart.startsWith(".")) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (localPart.endsWith(".")) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (/\.\./.test(localPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (!/\./.test(domainPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (domainPart.endsWith("-")) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (domainPart.startsWith("-")) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            const domainParts = domainPart.split(".");
            const mainDomain = domainParts[0];
            if (mainDomain && /^\d+$/.test(mainDomain)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (/\.\./.test(domainPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            if (!/^[a-zA-Z0-9.-]+$/.test(domainPart)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            const tld = domainParts[domainParts.length - 1];
            if (!tld || tld.length < 2 || !/^[a-zA-Z]+$/.test(tld)) {
              return this.createError({
                message: "Please enter a valid email",
              });
            }

            return true;
          }
        ),
      company_name: Yup.string()
        .min(2, "Company name must be at least 2 characters")
        .max(100, "Company name must be less than 100 characters")
        .required("Company name is required"),
      country: Yup.string().required("Country is required"),
      state_code: Yup.number()
        .min(1, "State is required")
        .required("State is required"),
      city: Yup.string().required("City is required"),
      pincode: Yup.string()
        .matches(/^\d{6}$/, "Pincode must be exactly 6 digits")
        .required("Pincode is required"),
      phone: Yup.string()
        .matches(/^\d{10}$/, "Please enter a valid 10-digit mobile number")
        .test(
          "valid-indian-mobile",
          "Mobile number must start with 6, 7, 8, or 9",
          function (value) {
            if (!value) return true;
            return /^[6-9]\d{9}$/.test(value);
          }
        )
        .required("Mobile number is required"),
      password: Yup.string()
        .test(
          "password-requirements",
          "Password must be 8-15 characters and contain at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&)",
          function (value) {
            if (!value) return true;
            if (value.length < 8 || value.length > 15) return false;
            if (!/[a-z]/.test(value)) return false;
            if (!/[A-Z]/.test(value)) return false;
            if (!/\d/.test(value)) return false;
            if (!/[@$!%*?&]/.test(value)) return false;
            return true;
          }
        )
        .required("Password is required"),
      password_confirmation: Yup.string()
        .oneOf([Yup.ref("password"), null], "Passwords must match")
        .required("Confirm password is required"),
    }),
  });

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

  const getStateId = (isoCode) => {
    return indianStateCodes[isoCode] || 0;
  };

  const handleCountryChange = (selectedOption) => {
    setSelectedCountry(selectedOption);
    setSelectedState(null);
    setSelectedCity(null);
    formik.setFieldValue("country", selectedOption?.label || "");
    formik.setFieldValue("countryId", selectedOption?.numericId || "");
    formik.setFieldValue("state_code", 0);
    formik.setFieldValue("city", "");
    formik.setFieldTouched("country", true);
  };

  const handleStateChange = (selectedOption) => {
    setSelectedState(selectedOption);
    setSelectedCity(null);
    const numericStateId =
      selectedCountry?.isoCode === "IN"
        ? getStateId(selectedOption?.isoCode)
        : selectedOption?.numericId || 0;
    formik.setFieldValue("state_code", numericStateId, true);
    formik.setFieldValue("state", selectedOption?.label || "");
    formik.setFieldValue("city", "");
    formik.setFieldTouched("state_code", true);
    formik.setFieldError("state_code", undefined);
  };

  const handleCityChange = (selectedOption) => {
    setSelectedCity(selectedOption);
    formik.setFieldValue("city", selectedOption?.label || "");
    formik.setFieldTouched("city", true);
    formik.setFieldError("city", undefined);
    if (formik.errors.city) {
      formik.setFieldError("city", undefined);
    }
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

  const handleRegisterClick = async () => {
    Object.keys(formik.values).forEach((field) => {
      formik.setFieldTouched(field, true);
    });

    if (selectedCity && formik.errors.city) {
      formik.setFieldError("city", undefined);
    }

    if (
      selectedState &&
      formik.values.state_code > 0 &&
      formik.errors.state_code
    ) {
      formik.setFieldError("state_code", undefined);
    }

    // Validate form before submitting
    const errors = await formik.validateForm();
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register(formik.values, formik);
      if (result && result.registration_key) {
        setRegistrationKey(result.registration_key);
        setPhoneNumber(formik.values.phone);
        setShowOtpModal(true);
      }
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegistrationSuccess = () => {
    setShowOtpModal(false);
  };

  useEffect(() => {
    if (selectedCity && formik.errors.city) {
      formik.setFieldError("city", undefined);
    }
  }, [selectedCity, formik.errors.city, formik]);

  useEffect(() => {
    if (
      selectedState &&
      formik.values.state_code > 0 &&
      formik.errors.state_code
    ) {
      formik.setFieldError("state_code", undefined);
    }
  }, [
    selectedState,
    formik.values.state_code,
    formik.errors.state_code,
    formik,
  ]);

  const clickableSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      cursor: "pointer",
      "&:hover": {
        cursor: "pointer",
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

  return (
    <>
      <Helmet>
        <title>Register | BuildMart</title>
      </Helmet>
      <div className="modern_login_container">
        <div className="login_left_panel">
          <div className="decorative_shapes">
            <div className="logo_container">
              <img src={Logo} alt="BuildMart Logo" className="login_logo" />
            </div>
            <Swiper
              navigation={true}
              pagination={{
                clickable: true,
                bulletClass: "swiper-pagination-bullet",
                bulletActiveClass: "swiper-pagination-bullet-active",
              }}
              loop={true}
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
              }}
              modules={[Navigation, Pagination, Autoplay]}
              className="onboarding-swiper"
              spaceBetween={0}
              slidesPerView={1}
            >
              <SwiperSlide>
                <div className="swiper-slide-content">
                  <div className="slide-image-container">
                    <img
                      src={slider1}
                      alt="BuildMart Welcome"
                      className="slide-image"
                    />
                  </div>
                  <div className="slide-text-content">
                    <h2 className="slide-title">Welcome to BuildMart</h2>
                    <p className="slide-description">
                      Contractor-grade materials from trusted suppliers.
                    </p>
                    <p className="slide-description">
                      Order in minutes, delivered to your site.
                    </p>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="swiper-slide-content">
                  <div className="slide-image-container">
                    <img
                      src={slider2}
                      alt="BuildMart Features"
                      className="slide-image"
                    />
                  </div>
                  <div className="slide-text-content">
                    <h2 className="slide-title">Quality Materials</h2>
                    <p className="slide-description">
                      Premium construction materials from verified suppliers.
                    </p>
                    <p className="slide-description">
                      Built to last, delivered on time.
                    </p>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="swiper-slide-content">
                  <div className="slide-image-container">
                    <img
                      src={slider3}
                      alt="BuildMart Delivery"
                      className="slide-image"
                    />
                  </div>
                  <div className="slide-text-content">
                    <h2 className="slide-title">Fast Delivery</h2>
                    <p className="slide-description">
                      Quick and reliable delivery to your construction site.
                    </p>
                    <p className="slide-description">
                      Track your orders in real-time.
                    </p>
                  </div>
                </div>
              </SwiperSlide>
            </Swiper>
          </div>
        </div>
        <div className="login_right_panel">
          <div className="logo_container">
            <img src={LogoMobile} alt="BuildMart Logo" className="login_logo" />
          </div>
          <div className="login_content">
            <div className="welcome_title">
              <h1>Create Account!</h1>
              <p>Please fill in your details to get started</p>
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="modern_login_form"
            >
              <div className="form_row">
                <div className="input_main">
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    label="Name"
                    placeholder="Please enter your name"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.name}
                    required
                  />
                  {formik.touched.name && formik.errors.name && (
                    <div className="input-error-message">
                      {formik.errors.name}
                    </div>
                  )}
                </div>

                <div className="input_main">
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    label="Email"
                    placeholder="Please enter your email"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.email}
                    required
                    autoComplete="off"
                  />
                  {formik.touched.email && formik.errors.email && (
                    <div className="input-error-message">
                      {formik.errors.email}
                    </div>
                  )}
                </div>
              </div>
              <div className="input_main">
                <Input
                  id="phone"
                  name="phone"
                  className="input_mobile_number"
                  type="tel"
                  label="Mobile Number"
                  placeholder="Enter 10-digit mobile number"
                  icon={<span className="input-prefix">+91</span>}
                  iconPosition="left"
                  onChange={(e) => {
                    const cleaned = sanitizeIndianPhone(e.target.value);
                    formik.setFieldValue("phone", cleaned);
                  }}
                  onBlur={formik.handleBlur}
                  value={formik.values.phone}
                  maxLength={10}
                  required
                />
                {formik.touched.phone && formik.errors.phone && (
                  <div className="input-error-message">
                    {formik.errors.phone}
                  </div>
                )}
              </div>
              <div className="input_main">
                <Input
                  id="company_name"
                  name="company_name"
                  type="text"
                  label="Company Name"
                  placeholder="Please enter your company name"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.company_name}
                  required
                />
                {formik.touched.company_name && formik.errors.company_name && (
                  <div className="input-error-message">
                    {formik.errors.company_name}
                  </div>
                )}
              </div>
              <div className="form_row">
                <div className="input_main ">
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
                        isClearable={false}
                        isDisabled={selectedCountry?.isoCode === "IN"}
                        styles={clickableSelectStyles}
                      />
                    </div>
                    {formik.touched.country && formik.errors.country && (
                      <div className="input-error-message">
                        {formik.errors.country}
                      </div>
                    )}
                  </div>
                </div>

                <div className="input_main">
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
                        onBlur={() =>
                          formik.setFieldTouched("state_code", true)
                        }
                        placeholder="Select State"
                        isSearchable={true}
                        isClearable={false}
                        isDisabled={!selectedCountry}
                        styles={clickableSelectStyles}
                      />
                    </div>
                    {formik.touched.state_code && formik.errors.state_code && (
                      <div className="input-error-message">
                        {formik.errors.state_code}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form_row">
                <div className="input_main">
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
                        placeholder="Select City"
                        isSearchable={true}
                        isClearable={false}
                        isDisabled={!selectedState}
                        styles={clickableSelectStyles}
                      />
                    </div>
                    {formik.touched.city && formik.errors.city && (
                      <div className="input-error-message">
                        {formik.errors.city}
                      </div>
                    )}
                  </div>
                </div>

                <div className="input_main">
                  <Input
                    id="pincode"
                    name="pincode"
                    type="number"
                    label="Pincode"
                    placeholder="Please enter your pincode"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.pincode}
                    maxLength="6"
                    required
                  />
                  {formik.touched.pincode && formik.errors.pincode && (
                    <div className="input-error-message">
                      {formik.errors.pincode}
                    </div>
                  )}
                </div>
                <div className="input_main">
                  <label htmlFor="password">
                    Password <span className="input-required">*</span>
                  </label>
                  <div className="password_input_wrapper">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Please enter your password"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.password}
                      required
                      autoComplete="off"
                    />
                    <span onClick={() => setShowPassword((prev) => !prev)}>
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </span>
                  </div>
                  {formik.touched.password && formik.errors.password && (
                    <div className="input-error-message">
                      {formik.errors.password}
                    </div>
                  )}
                </div>

                <div className="input_main">
                  <label htmlFor="password_confirmation">
                    Confirm Password <span className="input-required">*</span>
                  </label>
                  <div className="password_input_wrapper">
                    <Input
                      id="password_confirmation"
                      name="password_confirmation"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Please confirm your password"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.password_confirmation}
                      required
                      autoComplete="off"
                    />
                    <span
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                    </span>
                  </div>
                  {formik.touched.password_confirmation &&
                    formik.errors.password_confirmation && (
                      <div className="input-error-message">
                        {formik.errors.password_confirmation}
                      </div>
                    )}
                </div>
              </div>

              <RippleButton
                type="button"
                variant="large"
                className="submit_btn"
                disabled={isSubmitting || registerLoading}
                loading={isSubmitting || registerLoading}
                onClick={handleRegisterClick}
              >
                {isSubmitting || registerLoading
                  ? "Sending OTP..."
                  : "Send OTP"}
              </RippleButton>
            </form>
            <div className="privacy_policy_footer">
              <h6>
                By continuing, you agree to our
                <Link to="/privacy-policy" className="privacy_policy_link">
                  Privacy Policy
                </Link>
                and
                <Link
                  to="/terms-and-conditions"
                  className="privacy_policy_link"
                >
                  Terms & Conditions
                </Link>
              </h6>
            </div>
            <div className="login_footer">
              <span>Already have an account?</span>
              <Link to="/login" className="login_link">
                Sign in to BuildMart
              </Link>
            </div>
          </div>
        </div>
        <RegistrationOtpModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          phoneNumber={phoneNumber}
          registrationData={formik.values}
          registrationKey={registrationKey}
          onRegistrationSuccess={handleRegistrationSuccess}
        />
      </div>
    </>
  );
};

export default Register;
