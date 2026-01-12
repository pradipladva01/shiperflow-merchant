import React, { useState, useEffect } from "react";
import { X, Mail, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import RippleButton from "./RippleButton";
import useForgotPasswordOtp from "../utils/hooks/auth/useForgotPasswordOtp";
import CustomModal from "./CustomModal";

const ForgotPasswordOtpModal = ({
  isOpen,
  onClose,
  email,
  registrationKey,
  onVerifySuccess,
}) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const { verifyOtp, resendOtp, isLoading } = useForgotPasswordOtp();
  const navigate = useNavigate();

  // Reset OTP when modal opens
  useEffect(() => {
    if (isOpen) {
      setOtp(["", "", "", "", "", ""]);
      setError("");
    }
  }, [isOpen]);

  const handleChange = (value, index) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      setError(""); // Clear error when user types

      // Auto focus next box
      if (value && index < otp.length - 1) {
        document.getElementById(`forgot-otp-input-${index + 1}`).focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    // Handle backspace to go to previous input
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`forgot-otp-input-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, ""); // Remove non-digits

    if (pastedData.length === 6) {
      const newOtp = pastedData.split("").slice(0, 6);
      setOtp(newOtp);
      setError(""); // Clear error when user pastes

      // Focus the last input after paste
      setTimeout(() => {
        document.getElementById(`forgot-otp-input-5`).focus();
      }, 0);
    } else if (pastedData.length > 0) {
      // If pasted data is less than 6 digits, fill what we can
      const newOtp = [...otp];
      for (let i = 0; i < Math.min(pastedData.length, 6); i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);
      setError(""); // Clear error when user pastes

      // Focus the next empty input or the last filled input
      const nextIndex = Math.min(pastedData.length, 5);
      setTimeout(() => {
        document.getElementById(`forgot-otp-input-${nextIndex}`).focus();
      }, 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (otp.some((digit) => digit === "")) {
      setError("Please enter all 6 digits");
      return;
    }

    setError("");

    try {
      const otpCode = otp.join("");
      const result = await verifyOtp(email, otpCode, registrationKey);

      if (result.success) {
        toast.success("OTP verified successfully!");
        navigate("/vendor/update-password", {
          state: { email, otp: otpCode, registrationKey },
        });
        onClose();
        if (onVerifySuccess) {
          onVerifySuccess(otpCode);
        }
      } else {
        const errorMessage = result.message || "Invalid OTP. Please try again.";
        toast.error(errorMessage);
        setError(errorMessage);
      }
    } catch (err) {
      const errorMessage =
        err?.message || "Verification failed. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleResendOtp = async () => {
    setError("");

    try {
      const result = await resendOtp(email);

      if (result.success) {
        setOtp(["", "", "", "", "", ""]);
        toast.success("OTP resent successfully!");
      } else {
        toast.error(
          result.message || "Failed to resend OTP. Please try again.",
          { variant: "success" }
        );
        setError(result.message || "Failed to resend OTP. Please try again.");
      }
    } catch (err) {
      setError("Failed to resend OTP. Please try again.");
    }
  };

  if (!isOpen) return null;

  // Check if email is a phone number (10 digits) or email address
  const isPhoneNumber = /^[0-9]{10}$/.test(email);
  const displayValue = isPhoneNumber ? `+91 ${email}` : email;
  const titleText = isPhoneNumber ? "Verify Phone OTP" : "Verify Email OTP";

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={titleText}
      size="small"
      className="otp_modal"
    >
      <p className="otp_description">
        A verification code has been sent to <br />
        <span className="email_address">{displayValue}</span>
      </p>
      <p className="whatsapp_info">Please check your WhatsApp for OTP</p>

      <form onSubmit={handleSubmit} className="otp_form">
        <div className="otp_inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`forgot-otp-input-${index}`}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              className="otp_input"
              disabled={isLoading}
            />
          ))}
        </div>

        <RippleButton
          type="submit"
          variant="primary"
          size="medium"
          className="verify_btn"
          disabled={isLoading || otp.some((digit) => digit === "")}
          loading={isLoading}
        >
          Verify OTP
        </RippleButton>
      </form>

      <div className="resend_section">
        <p className="resend_text">Didn't receive the code?</p>
        <RippleButton
          variant="primary"
          size="medium"
          className="resend_btn"
          disabled={isLoading}
          loading={isLoading}
          onClick={handleResendOtp}
        >
          Resend OTP
        </RippleButton>
      </div>
    </CustomModal>
  );
};

export default ForgotPasswordOtpModal;
