import React from "react";
import Input from "./Input";
import { Search } from "lucide-react";

const SearchBar = ({
  placeholder = "Search...",
  value = "",
  onChange = () => {},
  className = "",
  onClear = null,
  ...props
}) => {
  return (
    <div className={`search_input_wrapper ${className}`}>
      <Input
        size="large"
        type="text"
        placeholder={placeholder}
        className="search_input"
        icon={<Search size={20} />}
        iconPosition="left"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    </div>
  );
};

export default SearchBar;
