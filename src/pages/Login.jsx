import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Helmet } from "react-helmet-async";
import { useAuthContext } from "./../utils/hooks/auth/useAuthContext";
import { useLogin } from "./../utils/hooks/auth/useLogin";
import { Eye, EyeOff, Phone } from "lucide-react";
import RippleButton from "../components/RippleButton";
import Input from "../components/Input";
import Logo from "../resources/images/Logo-Transperent.png";
import LogoMobile from "../resources/images/Logo.png";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import slider1 from "../resources/images/slider-1.png";
import slider2 from "../resources/images/slider-2.png";
import slider3 from "../resources/images/slider-3.png";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading } = useLogin();
  const navigate = useNavigate();
  const { user } = useAuthContext();

  useEffect(() => {
    if (user) {
      navigate("/merchant/dashboard", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    sessionStorage.removeItem("registrationEmail");
    sessionStorage.removeItem("registrationPassword");
  }, []);

  const formik = useFormik({
    initialValues: {
      email:
        (localStorage.getItem("rememberMe") === "true" &&
          sessionStorage.getItem("rememberedEmail")) ||
        sessionStorage.getItem("registrationEmail") ||
        "",
      password:
        (localStorage.getItem("rememberMe") === "true" &&
          sessionStorage.getItem("rememberedPassword")) ||
        sessionStorage.getItem("registrationPassword") ||
        "",
      remember: localStorage.getItem("rememberMe") === "true",
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email("Please enter a valid email")
        .matches(
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
          "Please enter a valid email"
        )
        .required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    }),
    onSubmit: async (values) => {
      if (values.remember) {
        sessionStorage.setItem("rememberedEmail", values.email);
        sessionStorage.setItem("rememberedPassword", values.password);
        localStorage.setItem("rememberMe", "true");
      } else {
        sessionStorage.removeItem("rememberedEmail");
        sessionStorage.removeItem("rememberedPassword");
        localStorage.setItem("rememberMe", "false");
      }
      await login(values);
    },
  });

  return (
    <>
      <Helmet>
        <title>Login | BuildMart</title>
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
              <h1>Welcome back Vendor panel!</h1>
              <p>Please login to your account</p>
            </div>

            <form
              onSubmit={formik.handleSubmit}
              className="modern_login_form"
              noValidate
            >
              <div className="input_main">
                <label htmlFor="email">Email</label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Please enter your email"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.email}
                  required
                  autoComplete="email"
                />
                {formik.touched.email && formik.errors.email && (
                  <div className="input-error-message">
                    {formik.errors.email}
                  </div>
                )}
              </div>

              <div className="input_main">
                <label htmlFor="password">Password</label>
                <div className="password_input_wrapper">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Please enter your password"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.password}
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

              <div className="form_actions">
                <div className="remember_me">
                  <input
                    className="checkbox"
                    type="checkbox"
                    id="remember"
                    onChange={(e) => {
                      formik.handleChange(e);
                      if (!e.target.checked) {
                        sessionStorage.removeItem("rememberedEmail");
                        sessionStorage.removeItem("rememberedPassword");
                        localStorage.setItem("rememberMe", "false");
                      } else {
                        // Store current form values in sessionStorage when remember me is checked
                        if (formik.values.email) {
                          sessionStorage.setItem(
                            "rememberedEmail",
                            formik.values.email
                          );
                        }
                        if (formik.values.password) {
                          sessionStorage.setItem(
                            "rememberedPassword",
                            formik.values.password
                          );
                        }
                        localStorage.setItem("rememberMe", "true");
                      }
                    }}
                    checked={formik.values.remember}
                  />
                  <label className="checkbox_label" htmlFor="remember">
                    Remember me
                  </label>
                </div>
                <Link to="/vendor/forgot-password" className="forgot_password">
                  Forgot password?
                </Link>
              </div>

              <RippleButton
                type="submit"
                variant="large"
                className="submit_btn"
                disabled={isLoading}
                loading={isLoading}
              >
                Sign In
              </RippleButton>

              <RippleButton
                type="button"
                variant="large"
                className="submit_btn"
                onClick={() => navigate("/vendor/phone/send-otp")}
              >
                <Phone size={18} />
                Sign In with Mobile Number
              </RippleButton>
            </form>
            {/* <div className="privacy_policy_footer">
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
            </div> */}

            <div className="login_footer">
              <span>Don't have an account yet?</span>
              <Link to="/vendor/register" className="login_link">
                Create a BuildMart account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
