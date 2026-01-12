import React from "react";

const Loader = ({ size = 16, color = "currentColor", className = "" }) => {
  return (
    <div
      className={`loader ${className}`}
      style={{
        width: size,
        height: size,
        border: `2px solid transparent`,
        borderTop: `2px solid ${color}`,
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
        display: "inline-block",
        marginLeft: "8px",
      }}
    />     
  );
};

export default Loader;
