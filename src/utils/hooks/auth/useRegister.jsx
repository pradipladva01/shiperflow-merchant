import { useState } from "react";
import { useAuthContext } from "./useAuthContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { api, handleError } from "../../axiosUtils";

export const useRegister = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const { dispatch } = useAuthContext();
  const navigate = useNavigate();

  const register = async (userData, formikRef) => {
    setIsLoading(true);
    setFieldErrors({});

    try {
      const registerPayload = {
        ...userData,
        role_id: userData.role_id || "merchant",
      };

      const response = await api.post(
        "/auth/send-registration-otp",
        registerPayload
      );

      if (response.data) {
        if (response.data.token) {
          const { token, user } = response.data;

          localStorage.setItem("token", token);
          localStorage.setItem("email", user.email);
          localStorage.setItem("role", user.role_id.toString() || "merchant");

          dispatch({
            type: "LOGIN",
            payload: user,
          });

          toast.success("Registration successful!");
          if (user.role_id === "merchant") {
            navigate("/merchant/dashboard", { replace: true });
          } else {
            navigate("/merchant/login", { replace: true });
          }

          return response.data;
        } else {
          toast.success(
            response.data.message ||
              "Registration successful! Please check your email for verification."
          );
          return response.data;
        }
      } else {
        toast.error("Registration failed. Please try again.");
      }
    } catch (error) {
      const errorResponse = handleError(error);
      if (errorResponse.data?.errors) {
        const errors = errorResponse.data.errors;
        setFieldErrors(errors);
        if (formikRef) {
          Object.keys(errors).forEach((field) => {
            if (errors[field] && errors[field].length > 0) {
              formikRef.setFieldError(field, errors[field][0]);
            }
          });
        }
        // Removed toast notifications for validation errors - errors are shown in form fields
      } else {
        toast.error(
          errorResponse.message || "Registration failed. Please try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { register, isLoading, fieldErrors, setFieldErrors };
};
