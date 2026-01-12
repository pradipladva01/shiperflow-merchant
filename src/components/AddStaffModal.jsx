import React from "react";
import Select from "react-select";
import { useFormik } from "formik";
import * as Yup from "yup";
import RippleButton from "./RippleButton";
import CustomModal from "./CustomModal";
import { UserPlus } from "lucide-react";

const permissionList = [
  "View Orders",
  "Manage Orders",
  "View Shipments",
  "Create Shipments",
  "View Reports",
  "View Settings",
  "Edit Settings",
];

const roleOptions = [
  { value: "admin", label: "Admin" },
  { value: "manager", label: "Manager" },
  { value: "operator", label: "Operator" },
  { value: "viewer", label: "Viewer" },
];

const AddStaffModal = ({ isOpen, onClose, onSave, initialData }) => {
  const formik = useFormik({
    initialValues: {
      name: initialData?.name || "",
      email: initialData?.email || "",
      role: initialData?.role || null,
      permissions: initialData?.permissions || [],
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Name is required"),
      email: Yup.string()
        .email("Invalid email format")
        .required("Email is required"),
      role: Yup.object()
        .shape({
          value: Yup.string().required(),
          label: Yup.string().required(),
        })
        .nullable()
        .required("Role is required"),
      permissions: Yup.array()
        .min(1, "At least one permission is required")
        .of(Yup.string().required()),
    }),
    onSubmit: (values, { resetForm }) => {
      onSave(values);
      resetForm(); // ✅ Clear the form after submit
      onClose(); // ✅ Close modal
    },

    enableReinitialize: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    await formik.validateForm();
    formik.setTouched({
      name: true,
      email: true,
      role: true,
      permissions: true,
    });

    // Don't use formik.isValid here — instead check returned errors
    const errors = await formik.validateForm();
    if (Object.keys(errors).length === 0) {
      formik.handleSubmit();
    }
  };

  const handlePermissionChange = (permission) => {
    const current = formik.values.permissions;
    if (current.includes(permission)) {
      formik.setFieldValue(
        "permissions",
        current.filter((p) => p !== permission)
      );
    } else {
      formik.setFieldValue("permissions", [...current, permission]);
    }
  };

  const allPermissions = [
    "View Orders",
    "Manage Orders",
    "View Shipments",
    "Create Shipments",
    "View Reports",
    "View Settings",
    "Edit Settings",
  ];

  const modalActions = [
    {
      variant: "outline",
      size: "medium",
      onClick: onClose,
      children: "Cancel",
      className: "cancel_button",
    },
    {
      variant: "primary",
      size: "medium",
      onClick: handleSubmit,
      children: "Save",
      className: "save_button",
      type: "submit",
    },
  ];

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Staff Member" : "Add Staff Member"}
      size="large"
      actions={modalActions}
      showFooter={true}
    >
      <form className="staff_modal_form" onSubmit={handleSubmit}>
        {/* Name */}
        <div className="input_main">
          <label>
            Name <span>*</span>
          </label>
          <input
            type="text"
            name="name"
            placeholder="Enter name"
            {...formik.getFieldProps("name")}
            onBlur={formik.handleBlur}
          />
          {formik.touched.name && formik.errors.name && (
            <div className="input-error-message">{formik.errors.name}</div>
          )}
        </div>

        {/* Email */}
        <div className="input_main">
          <label>
            Email <span>*</span>
          </label>
          <input
            type="email"
            name="email"
            placeholder="Enter email"
            {...formik.getFieldProps("email")}
            onBlur={formik.handleBlur}
          />
          {formik.touched.email && formik.errors.email && (
            <div className="input-error-message">{formik.errors.email}</div>
          )}
        </div>

        {/* Role */}
        <div className="input_main">
          <label>
            Role <span>*</span>
          </label>
          <Select
            name="role"
            options={roleOptions}
            value={formik.values.role}
            className="option_select"
            onChange={(selectedOption) => {
              formik.setFieldValue("role", selectedOption);

              let permissions = [];

              switch (selectedOption?.value) {
                case "admin":
                  permissions = [...allPermissions];
                  break;

                case "manager":
                  permissions = allPermissions.filter(
                    (p) => p !== "Edit Settings"
                  );
                  break;

                case "operator":
                  permissions = allPermissions.filter(
                    (p) =>
                      ![
                        "View Reports",
                        "View Settings",
                        "Edit Settings",
                      ].includes(p)
                  );
                  break;

                case "viewer":
                  permissions = allPermissions.filter(
                    (p) =>
                      ![
                        "Manage Orders",
                        "Create Shipments",
                        "Edit Settings",
                      ].includes(p)
                  );
                  break;

                default:
                  permissions = [];
              }

              formik.setFieldValue("permissions", permissions);
            }}
            placeholder="Select role"
          />

          {formik.touched.role && formik.errors.role && (
            <div className="input-error-message">{formik.errors.role}</div>
          )}
        </div>

        <div className="input_main">
          <label>
            Permissions <span>*</span>
          </label>
          <div className="permissions_checkbox_list">
            {permissionList.map((perm, idx) => {
              return (
                <RippleButton
                  key={idx}
                  className="checkbox_wrapper"
                  onClick={() => handlePermissionChange(perm)}
                >
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={formik.values.permissions.includes(perm)}
                    readOnly
                  />
                  <span className="permission_label">{perm}</span>
                </RippleButton>
              );
            })}
          </div>
          {formik.touched.permissions && formik.errors.permissions && (
            <div className="input-error-message">{formik.errors.permissions}</div>
          )}
        </div>
      </form>
    </CustomModal>
  );
};

export default AddStaffModal;
