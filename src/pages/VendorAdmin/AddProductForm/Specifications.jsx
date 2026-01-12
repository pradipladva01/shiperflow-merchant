import React, { useState, useEffect } from "react";
import Input from "../../../components/Input";
import CustomModal from "../../../components/CustomModal";
import RippleButton from "../../../components/RippleButton";
import { Plus, Trash2, Edit3 } from "lucide-react";
import { toast } from "react-toastify";

const Specifications = ({ formik }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLabel, setModalLabel] = useState("");
  const [specifications, setSpecifications] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [editingFieldId, setEditingFieldId] = useState(null);

  useEffect(() => {
    if (
      formik?.values?.specifications &&
      Array.isArray(formik.values.specifications)
    ) {
      const formikSpecs = formik.values.specifications;
      const currentSpecs = specifications;

      if (
        formikSpecs.length !== currentSpecs.length ||
        JSON.stringify(formikSpecs) !== JSON.stringify(currentSpecs)
      ) {
        setSpecifications(formikSpecs);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik?.values?.specifications]);

  useEffect(() => {
    if (formik) {
      formik.setFieldValue("specifications", specifications);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specifications]);

  // Show errors on individual fields when formik validation fails
  useEffect(() => {
    if (formik?.errors?.specifications && formik?.touched?.specifications) {
      const errors = {};
      // Mark all empty fields with errors
      specifications.forEach((spec) => {
        if (!spec.value || spec.value.trim() === "") {
          errors[spec.id] = `Please enter a value for ${spec.label}`;
        }
      });
      setFieldErrors(errors);
    } else {
      // Clear errors if validation passes
      setFieldErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formik?.errors?.specifications,
    formik?.touched?.specifications,
    specifications,
  ]);

  // Capitalize first letter of label
  const capitalizeLabel = (label) => {
    if (!label || label.trim() === "") return label;
    const trimmed = label.trim();
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  };

  const resetModalState = () => {
    setIsModalOpen(false);
    setModalLabel("");
    setEditingFieldId(null);
  };

  const openAddFieldModal = () => {
    setModalLabel("");
    setEditingFieldId(null);
    setIsModalOpen(true);
  };

  const handleSaveField = () => {
    if (!modalLabel.trim()) {
      return;
    }

    const trimmedLabel = modalLabel.trim();
    const capitalizedLabel = capitalizeLabel(trimmedLabel);

    const labelExists = specifications.some(
      (spec) =>
        spec.label.toLowerCase() === capitalizedLabel.toLowerCase() &&
        spec.id !== editingFieldId
    );

    if (labelExists) {
      toast.error("A specification field with this label already exists");
      return;
    }

    if (editingFieldId) {
      setSpecifications((prev) =>
        prev.map((spec) =>
          spec.id === editingFieldId
            ? { ...spec, label: capitalizedLabel }
            : spec
        )
      );
    } else {
      const newField = {
        id: Date.now().toString(),
        label: capitalizedLabel,
      };
      setSpecifications((prev) => [...prev, newField]);
    }

    resetModalState();
  };

  const handleEditField = (field) => {
    setModalLabel(field.label);
    setEditingFieldId(field.id);
    setIsModalOpen(true);
  };

  const handleRemoveField = (fieldId) => {
    setSpecifications((prev) => prev.filter((field) => field.id !== fieldId));
  };

  const handleFieldValueChange = (fieldId, value) => {
    setSpecifications((prev) =>
      prev.map((field) => (field.id === fieldId ? { ...field, value } : field))
    );
    // Clear error when user starts typing
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  const handleCloseModal = () => {
    resetModalState();
  };

  const isEditingField = !!editingFieldId;

  const modalActions = [
    {
      variant: "outline",
      size: "medium",
      onClick: handleCloseModal,
      children: "Cancel",
      className: "cancel_button",
    },
    {
      variant: "primary",
      size: "medium",
      onClick: handleSaveField,
      children: isEditingField ? "Update Field" : "Add Field",
      className: isEditingField ? "update_field_button" : "add_field_button",
      disabled: !modalLabel.trim(),
    },
  ];

  return (
    <>
      <div className="form_main">
        <RippleButton
          variant="primary"
          onClick={openAddFieldModal}
          className="add_specification_btn"
          type="button"
        >
          <Plus size={16} />
          Add Specification Field
        </RippleButton>
        <div className="input_form_main">
          {specifications.map((field) => {
            return (
              <div key={field.id} className="input_main">
                <div className="specification_field_wrapper">
                  <Input
                    label={field.label}
                    labelRightElement={
                      <button
                        onClick={() => handleEditField(field)}
                        className="edit_field_btn"
                        type="button"
                      >
                        <Edit3 size={14} />
                      </button>
                    }
                    type="text"
                    variant="large"
                    className="form-control"
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    value={field.value || ""}
                    onChange={(e) =>
                      handleFieldValueChange(field.id, e.target.value)
                    }
                    error={!!fieldErrors[field.id]}
                    errorMessage={fieldErrors[field.id]}
                    required
                    rightElement={
                      <div className="spec_field_actions">
                        <RippleButton
                          variant="danger"
                          onClick={() => handleRemoveField(field.id)}
                          className="remove_field_btn"
                          type="button"
                        >
                          <Trash2 size={16} />
                        </RippleButton>
                      </div>
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
        {specifications.length === 0 && (
          <div className="no_fields_message">
            <p>
              No specification fields added yet. Click "Add Specification Field"
              to get started.
            </p>
          </div>
        )}

        <CustomModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={
            isEditingField
              ? "Edit Specification Field"
              : "Add Specification Field"
          }
          showFooter={true}
          actions={modalActions}
          size="medium"
        >
          <div className="add_specification_modal_content">
            <div className="input_main">
              <Input
                label="Label"
                type="text"
                variant="large"
                className="form-control"
                placeholder="Enter label"
                value={modalLabel}
                onChange={(e) => setModalLabel(e.target.value)}
                required
              />
            </div>
          </div>
        </CustomModal>
      </div>
    </>
  );
};

export default Specifications;
