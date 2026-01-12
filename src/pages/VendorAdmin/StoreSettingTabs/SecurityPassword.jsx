import React, { useState } from "react";
import Input from "../../../components/Input";
import { Eye, EyeOff } from "lucide-react";
import * as Yup from "yup";

// Validation Schema
export const passwordValidationSchema = Yup.object().shape({
  currentPassword: Yup.string().required("Current password is required"),
  newPassword: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/\d/, "Password must contain at least one number")
    .matches(
      /[@$!%*?&]/,
      "Password must contain at least one special character (@$!%*?&)"
    )
    .required("New password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
    .required("Confirm password is required"),
});

const SecurityPassword = ({ formik }) => {
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  return (
    <div className="security_password">
      <div className="settings_content">
        <div className="password_form">
          <div className="input_main">
            <label htmlFor="currentPassword">
              Current Password <span className="input-required">*</span>
            </label>
            <div className="password_input_wrapper">
              <Input
                id="currentPassword"
                name="currentPassword"
                type={showPassword.current ? "text" : "password"}
                value={formik.values.currentPassword || ""}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                onFocus={() => formik.setFieldTouched("currentPassword", true)}
                placeholder="Enter current password"
                required
                autoComplete="off"
              />
              <span
                onClick={() =>
                  setShowPassword({
                    ...showPassword,
                    current: !showPassword.current,
                  })
                }
                style={{ cursor: "pointer" }}
              >
                {showPassword.current ? <EyeOff /> : <Eye />}
              </span>
            </div>
            {formik.touched.currentPassword &&
              formik.errors.currentPassword && (
                <div className="input-error-message">
                  {formik.errors.currentPassword}
                </div>
              )}
          </div>
          <div className="input_main">
            <label htmlFor="newPassword">
              New Password <span className="input-required">*</span>
            </label>
            <div className="password_input_wrapper">
              <Input
                id="newPassword"
                name="newPassword"
                type={showPassword.new ? "text" : "password"}
                placeholder="Please enter your password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                onFocus={() => formik.setFieldTouched("newPassword", true)}
                value={formik.values.newPassword || ""}
                required
                autoComplete="off"
              />
              <span
                onClick={() =>
                  setShowPassword({
                    ...showPassword,
                    new: !showPassword.new,
                  })
                }
                style={{ cursor: "pointer" }}
              >
                {showPassword.new ? <EyeOff /> : <Eye />}
              </span>
            </div>
            {formik.touched.newPassword && formik.errors.newPassword && (
              <div className="input-error-message">
                {formik.errors.newPassword}
              </div>
            )}
          </div>

          <div className="input_main">
            <label htmlFor="confirmPassword">
              Confirm Password <span className="input-required">*</span>
            </label>
            <div className="password_input_wrapper">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword.confirm ? "text" : "password"}
                placeholder="Please confirm your password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                onFocus={() => formik.setFieldTouched("confirmPassword", true)}
                value={formik.values.confirmPassword || ""}
                required
                autoComplete="off"
              />
              <span
                onClick={() =>
                  setShowPassword({
                    ...showPassword,
                    confirm: !showPassword.confirm,
                  })
                }
                style={{ cursor: "pointer" }}
              >
                {showPassword.confirm ? <EyeOff /> : <Eye />}
              </span>
            </div>
            {formik.touched.confirmPassword &&
              formik.errors.confirmPassword && (
                <div className="input-error-message">
                  {formik.errors.confirmPassword}
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityPassword;
