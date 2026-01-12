import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Helmet } from "react-helmet-async";
import { useAuthContext } from "./../utils/hooks/auth/useAuthContext";
import RippleButton from "../components/RippleButton";
import useForgotPassword from "../utils/hooks/auth/useForgotPassword";
import Input from "../components/Input";
import ForgotPasswordOtpModal from "../components/ForgotPasswordOtpModal";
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
const ForgotPassword = () => {
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const { forgotPassword, isLoading, registrationKey, clearSentEmail } =
    useForgotPassword();
  const navigate = useNavigate();
  const { token } = useAuthContext();

  useEffect(() => {
    if (token && window.location.pathname !== "/vendor/forgot-password") {
      navigate("/merchant/dashboard", { replace: true });
    }
  }, [token, navigate]);

  const formik = useFormik({
    initialValues: {
      emailOrPhone: "",
    },
    validationSchema: Yup.object({
      emailOrPhone: Yup.string()
        .required("Email or Phone is required")
        .test(
          "emailOrPhone",
          "Please enter a valid email or phone number (10 digits)",
          (value) => {
            const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
            const phoneRegex = /^[0-9]{10}$/;
            return emailRegex.test(value) || phoneRegex.test(value);
          }
        ),
    }),
    onSubmit: async (values) => {
      const result = await forgotPassword(values.emailOrPhone);
      if (result.success) {
        setUserEmail(values.emailOrPhone);
        setShowOtpModal(true);
      }
    },
  });

  const handleOtpVerification = (otpCode) => {
    // OTP verification is handled in the modal
    // This callback is called after successful verification
    // Navigation is handled by the modal component
  };

  const handleCloseOtpModal = () => {
    setShowOtpModal(false);
    clearSentEmail();
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password | BuildMart</title>
      </Helmet>
      <section className="modern_login_container">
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
              <h1>Forgot Your Password</h1>
            </div>
            <form onSubmit={formik.handleSubmit} className="modern_login_form">
              <div className="input_main">
                <label htmlFor="emailOrPhone">Email or Phone Number</label>
                <Input
                  id="emailOrPhone"
                  name="emailOrPhone"
                  type="text"
                  placeholder="Enter your email or phone number"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.emailOrPhone}
                  autoComplete="email"
                />
                {formik.touched.emailOrPhone && formik.errors.emailOrPhone && (
                  <div className="input-error-message">
                    {formik.errors.emailOrPhone}
                  </div>
                )}
              </div>

              <RippleButton
                type="submit"
                variant="large"
                className="submit_btn"
                disabled={isLoading}
                loading={isLoading}
              >
                Send OTP
              </RippleButton>
            </form>
            <div className="login_footer">
              <span className="register_btn">Remember your password?</span>
              <Link to="/login" className="login_btn_secondary">
                Back To Login
              </Link>
            </div>
          </div>
        </div>
      </section>
      <ForgotPasswordOtpModal
        isOpen={showOtpModal}
        onClose={handleCloseOtpModal}
        email={userEmail}
        registrationKey={registrationKey}
        onVerifySuccess={handleOtpVerification}
      />
    </>
  );
};

export default ForgotPassword;
