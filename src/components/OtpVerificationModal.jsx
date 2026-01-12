import React, { useState, useEffect } from "react";
import { X, Phone, RefreshCw } from "lucide-react";
import RippleButton from "./RippleButton";
import { usePhoneLogin } from "../utils/hooks/auth/usePhoneLogin";
import CustomModal from "./CustomModal";

const OtpVerificationModal = ({ isOpen, onClose, phoneNumber }) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isResending, setIsResending] = useState(false);
  const { verifyOtp, resendOtp, isLoading } = usePhoneLogin();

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
        document.getElementById(`otp-input-${index + 1}`).focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    // Handle backspace to go to previous input
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`).focus();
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
        document.getElementById(`otp-input-5`).focus();
      }, 0);
    } else if (pastedData.length > 0) {
      // If pasted data is less than 6 digits, fill what we can
      const newOtp = [...otp];
      for (let i = 0; i < Math.min(pastedData.length, 6); i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);

      const nextIndex = Math.min(pastedData.length, 5);
      setTimeout(() => {
        document.getElementById(`otp-input-${nextIndex}`).focus();
      }, 0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (otp.some((digit) => digit === "")) {
      return;
    }

    const otpCode = otp.join("");
    const result = await verifyOtp(phoneNumber, otpCode);

    if (result.success) {
      onClose();
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    const result = await resendOtp(phoneNumber);
    setIsResending(false);

    if (result.success) {
      setOtp(["", "", "", "", "", ""]);
    }
  };

  if (!isOpen) return null;

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Verify OTP"
      icon={<Phone size={24} />}
      size="small"
      className="otp_modal"
    >
      <p className="otp_description">
        A verification code has been sent to <br />
        <span className="phone_number">+91 {phoneNumber}</span>
      </p>
      <p className="whatsapp_info">Please check your WhatsApp for OTP</p>
      <form onSubmit={handleSubmit} className="otp_form">
        <div className="otp_inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-input-${index}`}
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

export default OtpVerificationModal;
