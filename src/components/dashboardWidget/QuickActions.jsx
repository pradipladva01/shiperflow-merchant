import React from "react";
import RippleButton from "../RippleButton";

const QuickActions = ({
  actions = [],
  className = "",
  onActionClick = () => { },
}) => {
  // Default actions if none provided
  const defaultActions = [
    {
      id: "add-product",
      label: "Add Product",
      icon: "icon-plus",
      variant: "primary",
      onClick: () => onActionClick("add-product"),
    },
    {
      id: "bulk-upload",
      label: "Bulk Upload",
      icon: "icon-upload",
      variant: "success",
      onClick: () => onActionClick("bulk-upload"),
    },
    {
      id: "manage-buyers",
      label: "Manage Buyers",
      icon: "icon-users",
      variant: "warning",
      onClick: () => onActionClick("manage-buyers"),
    },
    {
      id: "create-offer",
      label: "Create Offer",
      icon: "icon-star",
      variant: "info",
      onClick: () => onActionClick("create-offer"),
    },
  ];

  const actionsToRender = actions.length > 0 ? actions : defaultActions;

  return (
    <div className={`quick_actions_section ${className}`}>
      <h3>Quick Actions</h3>
      <div className="quick_actions_main">
        <div className="quick_actions_grid">
          {actionsToRender.map((action) => (
            <RippleButton
              key={action.id}
              className={`action_btn ${action.variant || "primary"}`}
              onClick={action.onClick}
              title={action.tooltip || action.label}
            >
              <i className={action.icon}></i>
              {action.label}
            </RippleButton>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuickActions;
