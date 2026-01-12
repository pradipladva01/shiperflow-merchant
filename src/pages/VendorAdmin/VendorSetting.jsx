import React from "react";
import { useNavigate } from "react-router-dom";
import { User, FileText } from "lucide-react";
import RippleButton from "../../components/RippleButton";
import { Helmet } from "react-helmet-async";

const VendorSetting = () => {
  const navigate = useNavigate();

  const settingsCards = [
    // {
    //   id: "account",
    //   icon: <User size={24} />,
    //   title: "Account Settings",
    //   description:
    //     "Manage your account information, display details, and personal settings",
    //   onClick: () => navigate("/vendor/store-settings"),
    // },
    {
      id: "kyc",
      icon: <FileText size={24} />,
      title: "KYC Verification",
      description: "Complete your Know Your Customer verification process",
      onClick: () => navigate("/vendor/kyc"),
    },
  ];

  return (
    <>
      <Helmet>
        <title>Settings | BuildMart</title>
      </Helmet>
      <div className="vendor-settings">
        <div className="page_header">
          <h1>Settings</h1>
        </div>
        <div className="vendor-settings__content">
          <div className="settings-cards">
            {settingsCards.map((card) => (
              <div
                key={card.id}
                className="settings-card"
                onClick={card.onClick}
              >
                <div className="settings-card__icon">{card.icon}</div>
                <div className="settings-card__content">
                  <h3 className="settings-card__title">{card.title}</h3>
                  <p className="settings-card__description">
                    {card.description}
                  </p>
                </div>
                <RippleButton className="settings-card__button">
                  View
                </RippleButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorSetting;
