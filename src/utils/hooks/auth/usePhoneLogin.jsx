import { useState } from "react";
import { useAuthContext } from "./useAuthContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { api } from "../../axiosUtils";

export const usePhoneLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { dispatch } = useAuthContext();
  const navigate = useNavigate();

  const sendOtp = async (phone) => {
    setIsLoading(true);

    try {
      if (!phone || phone.length < 10) {
        toast.error("Please enter a valid mobile number");
        return { success: false, message: "Invalid mobile number" };
      }

      const formattedPhone = phone.replace(/\D/g, "");

      const response = await api.post("/auth/send-otp-with-phone", {
        phone: formattedPhone,
        role_id: 2,
      });

      if (response.data) {
        toast.success("OTP sent successfully to your mobile number!");
        return { success: true, data: response.data };
      } else {
        toast.error(
          response.data?.message || "Failed to send OTP. Please try again."
        );
        return { success: false, message: response.data?.message };
      }
    } catch (error) {
      let errorMessage = "Failed to send OTP. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (
        error.otp === "NETWORK_ERROR" ||
        error.message === "Network Error"
      ) {
        errorMessage =
          "Network error. Please check your internet connection and try again.";
      } else if (error.response?.status === 404) {
        errorMessage = "API endpoint not found. Please contact support.";
      } else if (error.response?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error.response?.status === 429) {
        errorMessage =
          "Too many requests. Please wait a moment before trying again.";
      }

      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (phone, otp) => {
    setIsLoading(true);

    try {
      if (!phone || !otp) {
        toast.error("Please enter both mobile number and verification OTP");
        return { success: false, message: "Missing required fields" };
      }

      const formattedPhone = phone.replace(/\D/g, "");
      const requestPayload = {
        phone: formattedPhone,
        otp: otp.trim(),
        role_id: 2,
      };

      const response = await api.post("/auth/verify-phone-otp", requestPayload);

      if (response.data && response.data.user) {
        const { user, token } = response.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("phone", formattedPhone);
        localStorage.setItem("role", user.role_id?.toString() || "2");
        localStorage.setItem("user_id", user.id?.toString() || "");

        dispatch({
          type: "LOGIN",
          payload: user,
        });

        toast.success("Phone login successful!");
        const roleId = user.role_id;
        if (roleId === 2) {
          const targetPath =
            user.is_kyc === 0 ? "/vendor/kyc" : "/merchant/dashboard";
          window.history.replaceState(null, "", targetPath);
          navigate(targetPath, { replace: true });
        } else {
          navigate("/vendor/login", { replace: true });
        }

        return { success: true, data: response.data };
      } else {
        toast.error(response.data?.message || "Invalid OTP. Please try again.");
        return { success: false, message: response.data?.message };
      }
    } catch (error) {
      let errorMessage = "Invalid OTP. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (
        error.otp === "NETWORK_ERROR" ||
        error.message === "Network Error"
      ) {
        errorMessage =
          "Network error. Please check your internet connection and try again.";
      } else if (error.response?.status === 404) {
        errorMessage = "API endpoint not found. Please contact support.";
      } else if (error.response?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error.response?.status === 400) {
        errorMessage =
          "Invalid OTP or mobile number. Please check and try again.";
      } else if (error.response?.status === 429) {
        errorMessage =
          "Too many attempts. Please wait a moment before trying again.";
      }
      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async (phone) => {
    return await sendOtp(phone);
  };

  return {
    sendOtp,
    verifyOtp,
    resendOtp,
    isLoading,
  };
};
