import { useState } from "react";
import { toast } from "react-toastify";
import { api, handleError, handleSuccess } from "../../axiosUtils";

const useForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sentEmail, setSentEmail] = useState(null);
  const [registrationKey, setRegistrationKey] = useState(null);

  const forgotPassword = async (identifier, roleId = 2) => {
    setIsLoading(true);
    setError(null);

    try {
      const isPhone = /^[0-9]{10}$/.test(identifier);
      const payload = {
        role_id: roleId,
        ...(isPhone ? { phone: identifier } : { email: identifier }),
      };

      const response = await api.post("/auth/forgot-password", payload);
      setSentEmail(identifier);

      const successResult = handleSuccess(response);

      if (successResult.success && successResult.message) {
        toast.success(successResult.message);
      }
      if (successResult.data && successResult.data.registration_key) {
        setRegistrationKey(successResult.data.registration_key);
      }

      return successResult;
    } catch (err) {
      const errorResult = handleError(err);
      setError(errorResult.message);
      toast.error("Account not found. Please sign up to continue.");
      return { success: false, message: errorResult.message };
    } finally {
      setIsLoading(false);
    }
  };

  const clearSentEmail = () => {
    setSentEmail(null);
    setRegistrationKey(null);
  };

  return {
    forgotPassword,
    isLoading,
    error,
    sentEmail,
    registrationKey,
    clearSentEmail,
  };
};

export default useForgotPassword;
