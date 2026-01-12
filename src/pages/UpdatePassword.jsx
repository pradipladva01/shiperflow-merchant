import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Helmet } from "react-helmet-async";
import { toast } from "react-toastify";
import { useAuthContext } from "../utils/hooks/auth/useAuthContext";
import useForgotPasswordOtp from "../utils/hooks/auth/useForgotPasswordOtp";
import { Eye, EyeOff } from "lucide-react";
import RippleButton from "../components/RippleButton";
import Input from "../components/Input";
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
const UpdatePassword = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { updatePassword, isLoading } = useForgotPasswordOtp();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthContext();

  const { email, otp } = location.state || {};

  useEffect(() => {
    if (user) {
      const roleId = user.role_id || parseInt(localStorage.getItem("role"));
      const redirectPath =
        roleId === 2 ? "/merchant/dashboard" : "/vendor/login";
      navigate(redirectPath, { replace: true });
    }
    if (!email || !otp) {
      navigate("/vendor/update-password", { replace: true });
    }
  }, [user, navigate, email, otp]);

  const formik = useFormik({
    initialValues: {
      password: "",
      password_confirmation: "",
    },
    validationSchema: Yup.object({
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
    onSubmit: async (values) => {
      try {
        const result = await updatePassword(email, otp, values.password);

        if (result.success) {
          toast.success("Password updated successfully!");
          navigate("/vendor/login");
        } else {
          toast.error(result.message || "Failed to update password");
        }
      } catch (error) {
        toast.error("Failed to update password. Please try again.");
      }
    },
  });

  return (
    <>
      <Helmet>
        <title>Update Password | BuildMart</title>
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
              <h1>Reset Your Password</h1>
              <p>Enter your new password</p>
            </div>
            <form
              onSubmit={(e) => {
                formik.handleSubmit(e);
              }}
              className="modern_login_form reset_password_form"
            >
              <div className="form_row">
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
                    />
                    <span onClick={() => setShowPassword((prev) => !prev)}>
                      {showPassword ? <EyeOff /> : <Eye />}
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
                    />
                    <span
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? <EyeOff /> : <Eye />}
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
                type="submit"
                variant="large"
                className="submit_btn"
                disabled={isLoading}
                loading={isLoading}
              >
                Update Password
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
    </>
  );
};

export default UpdatePassword;
