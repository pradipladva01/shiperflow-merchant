import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle } from "lucide-react";
import CustomModal from "./CustomModal";

const KycPopupModal = ({
  isOpen,
  onClose,
  kycMessage,
  kycMessage2,
  isPendingApproval = false,
  isApproved = false,
}) => {
  const navigate = useNavigate();

  const handleRedirectToKyc = () => {
    navigate("/vendor/kyc");
    onClose();
  };

  const getActions = () => {
    if (isApproved) {
      return [
        {
          variant: "primary",
          size: "medium",
          onClick: onClose,
          children: "Get Started",
          className: "kyc-popup-btn-primary",
        },
      ];
    }

    return [
      {
        variant: "primary",
        size: "medium",
        onClick: handleRedirectToKyc,
        children: isPendingApproval ? "View KYC Status" : "Complete KYC Now",
        className: "kyc-popup-btn-primary",
      },
    ];
  };

  const getTitle = () => {
    if (isApproved) {
      return "Welcome to BuildMart";
    }
    if (isPendingApproval) {
      return "KYC Pending Approval";
    }
    return "Complete Your KYC";
  };

  const getIcon = () => {
    if (isApproved) {
      return <CheckCircle size={24} color="#22c55e" />;
    }
    return <AlertCircle size={24} color="#f59e0b" />;
  };

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={getTitle()}
      icon={getIcon()}
      actions={getActions()}
      showFooter={true}
      size="medium"
      className="kyc-popup-modal"
      closeOnOverlayClick={isApproved}
      style={{ zIndex: 9999 }}
    >
      <div className="kyc-popup-content">
        <p>{kycMessage}</p>
        {kycMessage2 && <p>{kycMessage2}</p>}
      </div>
    </CustomModal>
  );
};

export default KycPopupModal;
