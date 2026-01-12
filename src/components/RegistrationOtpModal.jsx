import React, { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import RippleButton from "./RippleButton";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/axiosUtils";
import CustomModal from "./CustomModal";

const RegistrationOtpModal = ({
  isOpen,
  onClose,
  phoneNumber,
  registrationData,
  registrationKey,
  onRegistrationSuccess,
}) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const navigate = useNavigate();

  // Reset OTP when modal opens
  useEffect(() => {
    if (isOpen) {
      setOtp(["", "", "", "", "", ""]);
    }
  }, [isOpen]);

  const handleChange = (value, index) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto focus next box
      if (value && index < otp.length - 1) {
        document.getElementById(`reg-otp-input-${index + 1}`).focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`reg-otp-input-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, ""); // Remove non-digits

    if (pastedData.length === 6) {
      const newOtp = pastedData.split("").slice(0, 6);
      setOtp(newOtp);

      // Focus the last input after paste
      setTimeout(() => {
        document.getElementById(`reg-otp-input-5`).focus();
      }, 0);
    } else if (pastedData.length > 0) {
      // If pasted data is less than 6 digits, fill what we can
      const newOtp = [...otp];
      for (let i = 0; i < Math.min(pastedData.length, 6); i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);

      // Focus the next empty input or the last filled input
      const nextIndex = Math.min(pastedData.length, 5);
      setTimeout(() => {
        document.getElementById(`reg-otp-input-${nextIndex}`).focus();
      }, 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (otp.some((digit) => digit === "")) {
      toast.error("Please enter all 6 digits of the OTP");
      return;
    }

    setIsVerifying(true);
    const otpCode = otp.join("");

    try {
      // Verify the OTP and complete registration
      const otpResult = await verifyOtpForRegistration(phoneNumber, otpCode);

      if (otpResult.success) {
        toast.success("Registration completed successfully!");
        onRegistrationSuccess?.();
        onClose();
        if (registrationData?.email && registrationData?.password) {
          sessionStorage.setItem("registrationEmail", registrationData.email);
          sessionStorage.setItem(
            "registrationPassword",
            registrationData.password
          );
        }
        navigate("/admin/login");
      }
    } catch (error) {
    } finally {
      setIsVerifying(false);
    }
  };

  const verifyOtpForRegistration = async (phone, otp) => {
    try {
      if (!phone || !otp) {
        toast.error("Please enter both mobile number and verification OTP");
        return { success: false, message: "Missing required fields" };
      }

      const formattedPhone = phone.replace(/\D/g, "");
      const requestPayload = {
        phone: formattedPhone,
        otp: otp.trim(),
        otp_type: "email",
        registration_key: registrationKey,
      };

      const response = await api.post(
        "/auth/complete-registration",
        requestPayload
      );

      if (response.data) {
        toast.success("OTP verified successfully!");
        return { success: true, data: response.data };
      } else {
        toast.error("Invalid OTP. Please try again.");
        return { success: false, message: "Invalid OTP" };
      }
    } catch (error) {
      let errorMessage = "Failed to verify OTP. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message === "Network Error") {
        errorMessage = "Network error. Please check your connection.";
      }

      toast.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    try {
      // Resend OTP by calling the register API again
      const registerPayload = {
        type: registrationData.type || "email",
        registration_key:
          registrationKey || registrationData.registration_key || "",
      };

      const response = await api.post("/auth/resend-otp", registerPayload);

      if (response.data) {
        setOtp(["", "", "", "", "", ""]);
        toast.success("OTP resent successfully!");
      }
    } catch (error) {
      let errorMessage = "Failed to resend OTP. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0];
        errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
      }

      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Verify OTP for Registration"
      showCloseButton={true}
      size="small"
      className="otp_modal"
      closeOnOverlayClick={false}
      contentClassName="otp_modal_content"
    >
      <p className="otp_description">
        A verification code has been sent to <br />
        <span className="phone_number">
          +91 {phoneNumber} <br /> {registrationData?.email}
        </span>
      </p>
      <p className="whatsapp_info">Please check your WhatsApp for OTP</p>
      <form onSubmit={handleSubmit} className="otp_form">
        <div className="otp_inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`reg-otp-input-${index}`}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              className="otp_input"
              disabled={isVerifying}
            />
          ))}
        </div>

        <RippleButton
          type="submit"
          variant="primary"
          size="medium"
          className="verify_btn"
          disabled={isVerifying || otp.some((digit) => digit === "")}
          loading={isVerifying}
        >
          {isVerifying ? "Verifying..." : "Verify"}
        </RippleButton>
      </form>

      <div className="resend_section">
        <p className="resend_text">Didn't receive the code?</p>
        <button
          className="resend_btn"
          onClick={handleResendOtp}
          disabled={isResending}
        >
          <RefreshCw size={16} className={isResending ? "spinning" : ""} />
          {isResending ? "Sending..." : "Resend OTP"}
        </button>
      </div>
    </CustomModal>
  );
};

export default RegistrationOtpModal;
