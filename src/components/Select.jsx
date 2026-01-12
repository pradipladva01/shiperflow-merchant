import React from "react";

const Select = ({ children, onValueChange, ...props }) => {
  return (
    <div className="select-wrapper" {...props}>
      {children}
    </div>
  );
};

const SelectTrigger = ({ children, className = "", ...props }) => {
  const triggerClasses = ["select-trigger", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={triggerClasses} {...props}>
      {children}
    </button>
  );
};

const SelectValue = ({ placeholder = "Select...", ...props }) => {
  return (
    <span className="select-value" {...props}>
      {placeholder}
    </span>
  );
};

const SelectContent = ({ children, className = "", ...props }) => {
  const contentClasses = ["select-content", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={contentClasses} {...props}>
      {children}
    </div>
  );
};

const SelectItem = ({
  children,
  value,
  onSelect,
  className = "",
  ...props
}) => {
  const itemClasses = ["select-item", className].filter(Boolean).join(" ");

  const handleClick = () => {
    if (onSelect) {
      onSelect(value);
    }
  };

  return (
    <div className={itemClasses} onClick={handleClick} {...props}>
      {children}
    </div>
  );
};

Select.Trigger = SelectTrigger;
Select.Value = SelectValue;
Select.Content = SelectContent;
Select.Item = SelectItem;

export default Select;
