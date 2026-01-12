// CustomSelect.js
import { ChevronDown } from "lucide-react";
import React, { useState, useRef, useEffect, useCallback } from "react";

const CustomSelect = ({
  options,
  value,
  onChange,
  direction: manualDirection,
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const [autoDirection, setAutoDirection] = useState("down");
  const selectRef = useRef(null);
  const optionsRef = useRef(null);

  // Auto-detect direction based on available space
  const detectDirection = useCallback(() => {
    if (manualDirection) {
      return manualDirection; // Use manual direction if provided
    }

    if (!selectRef.current) return "down";

    const rect = selectRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Estimate dropdown height (approximately 40px per option, max 200px)
    const estimatedDropdownHeight = Math.min(options.length * 40, 200);

    // If not enough space below but enough space above, open upward
    if (
      spaceBelow < estimatedDropdownHeight &&
      spaceAbove > estimatedDropdownHeight
    ) {
      return "up";
    }

    return "down";
  }, [manualDirection, options.length]);

  const handleToggle = () => {
    if (!open) {
      // Before opening, detect the direction
      const detectedDirection = detectDirection();
      setAutoDirection(detectedDirection);
    }
    setOpen(!open);
  };

  const handleClickOutside = (e) => {
    if (selectRef.current && !selectRef.current.contains(e.target)) {
      setOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Recalculate direction on scroll or resize when open
  useEffect(() => {
    if (!open) return;

    const recalculateDirection = () => {
      const detectedDirection = detectDirection();
      setAutoDirection(detectedDirection);
    };

    window.addEventListener("scroll", recalculateDirection, true);
    window.addEventListener("resize", recalculateDirection);

    return () => {
      window.removeEventListener("scroll", recalculateDirection, true);
      window.removeEventListener("resize", recalculateDirection);
    };
  }, [open, detectDirection]);

  const direction = manualDirection || autoDirection;

  return (
    <div className="custom-select" ref={selectRef}>
      <div
        className={`selected-value ${className} ${open ? "select-open" : ""} ${
          direction === "up" ? "open-up" : ""
        }`}
        onClick={handleToggle}
      >
        {value}{" "}
        <span className="arrow">
          <ChevronDown />
        </span>
      </div>
      {open && (
        <ul
          ref={optionsRef}
          className={`select-options ${direction === "up" ? "drop-up" : ""}`}
        >
          {options.map((option) => (
            <li
              key={option}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
              className={option === value ? "active" : ""}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomSelect;
