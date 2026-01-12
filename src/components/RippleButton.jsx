import React, { useState, useRef, forwardRef } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "./Loader";

const RippleButton = forwardRef(
  (
    {
      children,
      onClick,
      type = "button",
      className = "",
      to,
      variant = "primary",
      size = "medium",
      disabled = false,
      loading = false,
      icon,
      iconPosition = "left",
      iconOnly = false,
      ...props
    },
    ref
  ) => {
    const [ripples, setRipples] = useState([]);
    const buttonRef = useRef(null);
    const navigate = useNavigate();

    const handleClick = (event) => {
      if (disabled || loading) {
        event.preventDefault();
        return;
      }

      const button = buttonRef.current || ref?.current;
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const size = button.offsetWidth;

      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;

      const newRipple = {
        x,
        y,
        size,
        key: Date.now(),
      };

      setRipples((prev) => [...prev, newRipple]);

      setTimeout(() => {
        setRipples((prev) => prev.slice(1));
      }, 600);

      if (to) {
        navigate(to);
        return;
      }

      if (onClick) {
        onClick(event);
      }

      if (type === "submit" && !onClick) {
        return;
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        if (type === "submit") {
          handleClick(event);
        } else {
          event.preventDefault();
          handleClick(event);
        }
      }
    };

    const buttonClasses = [
      "ripple-button",
      `ripple-button--${variant}`,
      `ripple-button--${size}`,
      iconOnly && "ripple-button--icon-only",
      disabled && "ripple-button--disabled",
      loading && "ripple-button--loading",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const renderIcon = () => {
      if (!icon) return null;

      const iconElement =
        typeof icon === "string" ? (
          <span className="ripple-button__icon ripple-button__icon--text">
            {icon}
          </span>
        ) : (
          <span className="ripple-button__icon">{icon}</span>
        );

      return iconElement;
    };

    const renderContent = () => {
      if (iconOnly) {
        return loading ? <Loader /> : renderIcon();
      }

      if (icon && iconPosition === "left") {
        return (
          <>
            {loading ? <Loader /> : renderIcon()}
            <span className="ripple-button__text">{children}</span>
          </>
        );
      }

      if (icon && iconPosition === "right") {
        return (
          <>
            <span className="ripple-button__text">{children}</span>
            {loading ? <Loader /> : renderIcon()}
          </>
        );
      }

      return (
        <>
          <span className="ripple-button__text">{children}</span>
          {loading && <Loader />}
        </>
      );
    };

    return (
      <button
        {...props}
        ref={ref || buttonRef}
        className={buttonClasses}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        type={type}
        disabled={disabled || loading}
      >
        {ripples.map((ripple) => (
          <span
            key={ripple.key}
            className="ripple"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}
        {renderContent()}
      </button>
    );
  }
);

RippleButton.displayName = "RippleButton";

export default RippleButton;
