import { useState } from "react";
import { api, handleError, handleSuccess } from "../../axiosUtils/index";

const useForgotPasswordOtp = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const verifyOtp = async (identifier, otp, registrationKey) => {
    setIsLoading(true);
    setError(null);

    try {
      const isPhone = /^[0-9]{10}$/.test(identifier);
      const payload = {
        token: otp,
        role_id: 2,
        ...(isPhone ? { phone: identifier } : { email: identifier }),
      };

      const response = await api.post("/auth/verify-reset-token", payload);

      const result = handleSuccess(response);
      return result;
    } catch (err) {
      const errorResult = handleError(err);
      setError(errorResult.data?.message);
      return { ...errorResult, message: errorResult.data?.message };
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async (identifier) => {
    setIsLoading(true);
    setError(null);

    try {
      const isPhone = /^[0-9]{10}$/.test(identifier);
      const payload = {
        role_id: 2,
        ...(isPhone ? { phone: identifier } : { email: identifier }),
      };

      const response = await api.post("/auth/forgot-password", payload);

      const result = handleSuccess(response);
      return result;
    } catch (err) {
      const errorResult = handleError(err);
      setError(errorResult.message);
      return errorResult;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (identifier, otp, newPassword) => {
    setIsLoading(true);
    setError(null);

    try {
      const isPhone = /^[0-9]{10}$/.test(identifier);
      const payload = {
        token: otp,
        password: newPassword,
        password_confirmation: newPassword,
        role_id: 2,
        ...(isPhone ? { phone: identifier } : { email: identifier }),
      };

      const response = await api.post("/auth/update-password", payload);
      const result = handleSuccess(response);
      return result;
    } catch (err) {
      const errorResult = handleError(err);
      setError(errorResult.message);
      return errorResult;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    verifyOtp,
    resendOtp,
    updatePassword,
    isLoading,
    error,
  };
};

export default useForgotPasswordOtp;
