import React, { useRef, useEffect } from "react";
import { CalendarDays } from "lucide-react";

const Input = ({
  type = "text",
  placeholder = "",
  value = "",
  onChange = () => {},
  onBlur = () => {},
  onFocus = () => {},
  disabled = false,
  required = false,
  error = false,
  errorMessage = "",
  label = "",
  labelRightElement = null,
  className = "",
  size = "medium",
  variant = "default",
  icon = null,
  iconPosition = "left",
  rightElement = null,
  allowNegative = false,
  autoComplete = "off",
  ...props
}) => {
  const inputRef = useRef(null);
  const cursorPositionRef = useRef(null);

  const displayIcon =
    icon || (type === "date" ? <CalendarDays size={20} /> : null);
  const displayIconPosition = type === "date" && !icon ? "right" : iconPosition;

  const inputClasses = [
    "input",
    `input--${size}`,
    `input--${variant}`,
    error && "input--error",
    disabled && "input--disabled",
    displayIcon && `input--with-icon input--icon-${displayIconPosition}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // Restore cursor position after value changes
  useEffect(() => {
    if (cursorPositionRef.current !== null && inputRef.current) {
      const position = cursorPositionRef.current;
      cursorPositionRef.current = null;
      // Use requestAnimationFrame to ensure DOM is updated
      requestAnimationFrame(() => {
        if (inputRef.current) {
          try {
            inputRef.current.setSelectionRange(position, position);
          } catch (error) {
            // Silently fail if setSelectionRange is not supported
            console.warn("setSelectionRange not supported for this input type");
          }
        }
      });
    }
  }, [value]);

  // Handle input change with negative value prevention and leading space removal
  const handleInputChange = (e) => {
    const input = e.target;
    const inputValue = input.value;
    const cursorPosition = input.selectionStart;

    // Get the part of the string before cursor
    const beforeCursor = inputValue.substring(0, cursorPosition);

    // Remove only leading spaces (spaces at the beginning), allow spaces after text
    let cleanValue = inputValue.replace(/^\s+/, "");

    // If type is number, handle special characters and cursor position
    if (type === "number") {
      // Remove all non-numeric characters except decimal point
      let finalValue = cleanValue.replace(/[^0-9.]/g, "");

      // Ensure only one decimal point
      const parts = finalValue.split(".");
      if (parts.length > 2) {
        finalValue = parts[0] + "." + parts.slice(1).join("");
      }

      // Apply same transformations to the before-cursor part to calculate removed chars
      let cleanBeforeCursor = beforeCursor.replace(/^\s+/, "");
      cleanBeforeCursor = cleanBeforeCursor.replace(/[^0-9.]/g, "");

      // Ensure only one decimal point in beforeCursor part
      const beforeParts = cleanBeforeCursor.split(".");
      if (beforeParts.length > 2) {
        cleanBeforeCursor =
          beforeParts[0] + "." + beforeParts.slice(1).join("");
      }

      if (!allowNegative) {
        // Remove minus sign if present (though it should already be removed by regex above)
        finalValue = finalValue.replace(/^-/, "");
      }

      // Calculate how many characters were removed before cursor
      const removedBeforeCursor =
        beforeCursor.length - cleanBeforeCursor.length;
      const newCursorPosition = Math.max(
        0,
        cursorPosition - removedBeforeCursor
      );

      // Update the value in the event
      e.target.value = finalValue;

      // Store cursor position to restore after React update
      cursorPositionRef.current = newCursorPosition;
    } else {
      // For non-number inputs, handle leading spaces and cursor position
      const cleanBeforeCursor = beforeCursor.replace(/^\s+/, "");
      const removedBeforeCursor =
        beforeCursor.length - cleanBeforeCursor.length;
      const newCursorPosition = Math.max(
        0,
        cursorPosition - removedBeforeCursor
      );

      e.target.value = cleanValue;

      // Store cursor position to restore after React update
      cursorPositionRef.current = newCursorPosition;
    }

    onChange(e);
  };

  // Handle key down to prevent minus key press and leading blank space
  const handleKeyDown = (e) => {
    const cursorAtStart = e.target.selectionStart === 0;
    const hasSelection = e.target.selectionStart !== e.target.selectionEnd;
    const isInputEmpty = e.target.value.length === 0;

    // Prevent blank space, plus or minus at the start of input
    if (cursorAtStart || (isInputEmpty && !hasSelection)) {
      if (
        e.key === " " ||
        e.key === "Spacebar" ||
        e.key === "+" ||
        e.key === "-" ||
        e.key === "*" ||
        e.key === "/" ||
        e.key === "^"
      ) {
        e.preventDefault();
      }
    }

    // Additional number input specific validations
    if (type === "number") {
      // Allow: numbers, decimal point, backspace, delete, arrow keys, etc.
      const isNumber = /^[0-9]$/.test(e.key);
      const isDecimal = e.key === "." && !e.target.value.includes(".");
      const isControlKey = [
        "Backspace",
        "Delete",
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Tab",
        "Enter",
        "Home",
        "End",
      ].includes(e.key);
      const isMetaKey = e.metaKey || e.ctrlKey || e.altKey;

      // Allow only numbers, one decimal point, and control keys
      if (!isNumber && !isDecimal && !isControlKey && !isMetaKey) {
        e.preventDefault();
      }

      // Prevent minus and plus signs
      if ((!allowNegative && e.key === "-") || e.key === "+") {
        e.preventDefault();
      }
    }
  };

  return (
    <div className="input-wrapper">
      {label && (
        <label
          className={[
            "input-label",
            labelRightElement && "input-label--with-action",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span className="input-label-text">
            {label}
            {required && <span className="input-required">*</span>}
          </span>
          {labelRightElement && (
            <span className="input-label-action">{labelRightElement}</span>
          )}
        </label>
      )}

      <div className="input-container">
        {displayIcon && displayIconPosition === "left" && (
          <div className={`input-icon input-icon--${displayIconPosition}`}>
            {displayIcon}
          </div>
        )}
        <input
          ref={inputRef}
          type={type === "number" ? "text" : type}
          inputMode={type === "number" ? "numeric" : undefined}
          pattern={type === "number" ? "[0-9]*\\.?[0-9]*" : undefined}
          placeholder={placeholder}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={onBlur}
          onFocus={onFocus}
          onClick={(e) =>
            type === "date" && e.target.showPicker && e.target.showPicker()
          }
          disabled={disabled}
          autoComplete={autoComplete}
          // required={required}
          className={inputClasses}
          {...props}
        />
        {displayIcon && displayIconPosition === "right" && (
          <div
            className={`input-icon input-icon--${displayIconPosition}`}
            onClick={(e) => {
              if (type === "date") {
                const input =
                  e.currentTarget.parentElement.querySelector("input");
                if (input && input.showPicker) {
                  input.showPicker();
                }
              }
            }}
            style={{ cursor: type === "date" ? "pointer" : "default" }}
          >
            {displayIcon}
          </div>
        )}
        {rightElement && (
          <div className="input-right-element">{rightElement}</div>
        )}
      </div>

      {error && errorMessage && (
        <div className="input-error-message">{errorMessage}</div>
      )}
    </div>
  );
};

export default Input;
