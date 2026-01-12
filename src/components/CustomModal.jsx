import React, { useEffect } from "react";
import { X } from "lucide-react";
import RippleButton from "./RippleButton";

const CustomModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  size = "medium", // small, medium, large, xlarge
  showCloseButton = true,
  closeOnOverlayClick = false,
  className = "",
  headerClassName = "",
  contentClassName = "",
  footerClassName = "",
  actions = null, // Array of action buttons
  showFooter = false,
  loading = false,
  ...props
}) => {
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case "small":
        return "modal-small";
      case "large":
        return "modal-large";
      case "xlarge":
        return "modal-xlarge";
      default:
        return "modal-medium";
    }
  };

  return (
    <div className="modal_overlay" onClick={handleOverlayClick} {...props}>
      <div
        className={`modal_box custom_modal ${getSizeClass()} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        {(title || icon || showCloseButton) && (
          <div
            className={`modal_header ${headerClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            {(title || icon) && (
              <div className="modal_title">
                {icon && <div className="modal_icon">{icon}</div>}
                <div className="modal_title_text">
                  {title && <h4>{title}</h4>}
                  {subtitle && <p className="modal_subtitle">{subtitle}</p>}
                </div>
              </div>
            )}
            {showCloseButton && (
              <button
                className="close_btn"
                onClick={onClose}
                disabled={loading}
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}

        {/* Modal Content */}
        <div
          className={`modal_content ${contentClassName}`}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
        {(showFooter || actions) && (
          <div
            className={`modal_footer ${footerClassName}`}
            onClick={(e) => e.stopPropagation()}
          >
            {actions && (
              <div className="modal_actions">
                {actions.map((action, index) => (
                  <RippleButton
                    key={index}
                    {...action}
                    disabled={loading || action.disabled}
                    loading={loading && action.loading}
                  >
                    {action.children}
                  </RippleButton>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Pre-built modal variants for common use cases
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message,
  confirmText = "",
  cancelText = "",
  confirmVariant = "primary",
  cancelVariant = "outline",
  icon,
  loading = false,
  ...props
}) => {
  const actions = [];

  if (cancelText) {
    actions.push({
      variant: cancelVariant,
      size: "medium",
      onClick: onClose,
      children: cancelText,
      className: "cancel_button",
    });
  }

  if (confirmText) {
    actions.push({
      variant: confirmVariant,
      size: "medium",
      onClick: onConfirm,
      children: confirmText,
      className: "confirm_button",
      loading,
    });
  }

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={icon}
      actions={actions}
      showFooter={true}
      size="small"
      {...props}
    >
      <div className="modal_message">{message}</div>
    </CustomModal>
  );
};

export const AlertModal = ({
  isOpen,
  onClose,
  title = "Alert",
  message,
  buttonText = "OK",
  buttonVariant = "primary",
  icon,
  ...props
}) => {
  const actions = [
    {
      variant: buttonVariant,
      size: "medium",
      onClick: onClose,
      children: buttonText,
      className: "alert_button",
    },
  ];

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      icon={icon}
      actions={actions}
      showFooter={true}
      size="small"
      {...props}
    >
      <div className="modal_message">{message}</div>
    </CustomModal>
  );
};

export const InfoModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = "medium",
  showCloseButton = true,
  ...props
}) => {
  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      size={size}
      showCloseButton={showCloseButton}
      {...props}
    >
      {children}
    </CustomModal>
  );
};

export default CustomModal;
