import React from "react";

const Notifications = ({ formik }) => {
  const notificationSections = [
    {
      title: "Order Notifications",
      description: "Get notified when you receive new orders",
      icon: "🔔",
      settings: [
        {
          name: "orderEmail",
          label: "Email notifications",
          enabled: formik.values.orderEmail,
        },
        {
          name: "orderSms",
          label: "SMS notifications",
          enabled: formik.values.orderSms,
        },
        {
          name: "orderPush",
          label: "Push notifications",
          enabled: formik.values.orderPush,
        },
      ],
    },
    {
      title: "Return Notifications",
      description: "Get notified about return requests and updates",
      icon: "🔔",
      settings: [
        {
          name: "returnEmail",
          label: "Email notifications",
          enabled: formik.values.returnEmail,
        },
        {
          name: "returnSms",
          label: "SMS notifications",
          enabled: formik.values.returnSms,
        },
      ],
    },
    {
      title: "Payment Settlement",
      description: "Get notified about payment settlements and payouts",
      icon: "🔔",
      settings: [
        {
          name: "paymentEmail",
          label: "Email notifications",
          enabled: formik.values.paymentEmail,
        },
        {
          name: "paymentSms",
          label: "SMS notifications",
          enabled: formik.values.paymentSms,
        },
      ],
    },
  ];

  const handleToggle = (settingName) => {
    formik.setFieldValue(settingName, !formik.values[settingName]);
  };

  return (
    <div className="notifications">
      <div className="settings_content">
        {notificationSections.map((section, index) => (
          <div key={index} className="notification_section">
            <div className="section_header">
              <div className="section_title">
                <span className="section_icon">{section.icon}</span>
                <h3>{section.title}</h3>
              </div>
              <p className="section_description">{section.description}</p>
            </div>

            <div className="notification_settings">
              {section.settings.map((setting, settingIndex) => (
                <div key={settingIndex} className="notification_setting">
                  <div className="setting_info">
                    <span className="setting_label">{setting.label}</span>
                  </div>
                  <div className="form_switch_container">
                    <label className="form_switch_label">
                      <div className="switch">
                        <input
                          type="checkbox"
                          checked={setting.enabled}
                          onChange={() => handleToggle(setting.name)}
                        />
                        <span className="slider"></span>
                      </div>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
