import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Helmet } from "react-helmet-async";
import { useAuthContext } from "./../utils/hooks/auth/useAuthContext";
import { usePhoneLogin } from "./../utils/hooks/auth/usePhoneLogin";
import { Phone, Mail } from "lucide-react";
import RippleButton from "../components/RippleButton";
import Input from "../components/Input";
import { sanitizeIndianPhone } from "../common/common-functions";
import OtpVerificationModal from "../components/OtpVerificationModal";
import Logo from "../resources/images/Logo-Transperent.png";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import slider1 from "../resources/images/slider-1.png";
import slider2 from "../resources/images/slider-2.png";
import slider3 from "../resources/images/slider-3.png";

const SendOtp = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { sendOtp, isLoading } = usePhoneLogin();
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

  useEffect(() => {
    if (user) {
      const roleId = parseInt(localStorage.getItem("role"));
      const redirectPath =
        roleId === 2 ? "/merchant/dashboard" : "/vendor/login";
      navigate(redirectPath, { replace: true });
    }
  }, [user, navigate]);

  const phoneValidationSchema = Yup.object({
    phone: Yup.string()
      .matches(/^[0-9]+$/, "Must be only digits")
      .min(10, "Mobile number must be at least 10 digits")
      .required("Mobile number is required"),
  });

  const formik = useFormik({
    initialValues: {
      phone: "",
    },
    validationSchema: phoneValidationSchema,
    onSubmit: async (values) => {
      const result = await sendOtp(values.phone);
      if (result.success) {
        setPhoneNumber(values.phone);
        setShowOtpModal(true);
      }
    },
  });

  return (
    <>
      <Helmet>
        <title>Send OTP | BuildMart</title>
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
            <img src={Logo} alt="BuildMart Logo" className="login_logo" />
          </div>
          <div className="login_content">
            <div className="welcome_title">
              <h1>Welcome back!</h1>
              <p>Please login to your account</p>
            </div>

            <form onSubmit={formik.handleSubmit} className="modern_login_form">
              <div className="input_main">
                {/* <label htmlFor="phone">Mobile Number</label> */}
                <Input
                  id="phone"
                  name="phone"
                  className="input_mobile_number"
                  type="tel"
                  autoComplete="tel"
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
                  <div className="error">{formik.errors.phone}</div>
                )}
              </div>

              <RippleButton
                type="submit"
                variant="large"
                className="submit_btn"
                disabled={isLoading}
                loading={isLoading}
              >
                <Phone size={18} />
                Send OTP
              </RippleButton>

              <RippleButton
                type="button"
                variant="large"
                className="submit_btn"
                onClick={() => navigate("/admin/login")}
              >
                <Mail size={18} />
                Sign In with Email
              </RippleButton>
            </form>

            <div className="login_footer">
              <span>Don't have an account yet?</span>
              <Link to="/vendor/register" className="login_link">
                Create a BuildMart account
              </Link>
            </div>
          </div>
        </div>

        <OtpVerificationModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          phoneNumber={phoneNumber}
        />
      </section>
    </>
  );
};

export default SendOtp;
