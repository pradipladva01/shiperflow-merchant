import React from "react";
import Input from "../../../components/Input";
import Select from "react-select";

export default function Dimensions({ formik }) {
  const PacktypeValues = [
    {
      label: "Packed",
      value: "packed",
    },
    {
      label: "Loose",
      value: "loose",
    },
  ];

  const MaterialFragileValues = [
    {
      label: "Yes",
      value: "yes",
    },
    {
      label: "No",
      value: "no",
    },
  ];

  return (
    <div className="form_main">
      <div className="input_form_main">
        <div className="input_main">
          <Input
            label="Item Height"
            type="number"
            variant="large"
            name="item_height"
            className="form-control"
            placeholder="Enter height (Ex: 1, 2, 3 )"
            onChange={(e) => {
              const value = e.target.value;
              const regex = /^\d*\.?\d{0,2}$/;
              if (regex.test(value)) {
                formik.setFieldValue("item_height", value);
              }
            }}
            onBlur={formik.handleBlur}
            value={formik.values.item_height || ""}
            error={formik.touched.item_height && formik.errors.item_height}
            errorMessage={formik.errors.item_height}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Height unit Of Measure"
            type="text"
            variant="large"
            name="item_height_unit_of_measure"
            className="form-control"
            placeholder="Enter unit (Ex: cm, m, in)"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.item_height_unit_of_measure || ""}
            error={
              formik.touched.item_height_unit_of_measure &&
              formik.errors.item_height_unit_of_measure
            }
            errorMessage={formik.errors.item_height_unit_of_measure}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Length"
            type="number"
            variant="large"
            name="item_length"
            className="form-control"
            placeholder="Enter length (Ex: 1, 2, 3 )"
            onChange={(e) => {
              const value = e.target.value;
              const regex = /^\d*\.?\d{0,2}$/;
              if (regex.test(value)) {
                formik.setFieldValue("item_length", value);
              }
            }}
            onBlur={formik.handleBlur}
            value={formik.values.item_length}
            error={formik.touched.item_length && formik.errors.item_length}
            errorMessage={formik.errors.item_length}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Length unit Of Measure"
            type="text"
            variant="large"
            name="item_length_unit_of_measure"
            className="form-control"
            placeholder="Enter unit (Ex: cm, m, in)"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.item_length_unit_of_measure}
            error={
              formik.touched.item_length_unit_of_measure &&
              formik.errors.item_length_unit_of_measure
            }
            errorMessage={formik.errors.item_length_unit_of_measure}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Width"
            type="number"
            variant="large"
            name="item_width"
            className="form-control"
            placeholder="Enter width (Ex: 1, 2, 3 )"
            onChange={(e) => {
              const value = e.target.value;
              const regex = /^\d*\.?\d{0,2}$/;
              if (regex.test(value)) {
                formik.setFieldValue("item_width", value);
              }
            }}
            onBlur={formik.handleBlur}
            value={formik.values.item_width}
            error={formik.touched.item_width && formik.errors.item_width}
            errorMessage={formik.errors.item_width}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Width unit Of Measure"
            type="text"
            variant="large"
            name="item_width_unit_of_measure"
            className="form-control"
            placeholder="Enter unit (Ex: cm, m, in)"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.item_width_unit_of_measure}
            error={
              formik.touched.item_width_unit_of_measure &&
              formik.errors.item_width_unit_of_measure
            }
            errorMessage={formik.errors.item_width_unit_of_measure}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Weight"
            type="number"
            variant="large"
            name="item_weight"
            className="form-control"
            placeholder="Enter weight (Ex: 1, 2, 3 kg)"
            onChange={(e) => {
              const value = e.target.value;
              const regex = /^\d*\.?\d{0,2}$/;
              if (regex.test(value)) {
                formik.setFieldValue("item_weight", value);
              }
            }}
            onBlur={formik.handleBlur}
            value={formik.values.item_weight}
            error={formik.touched.item_weight && formik.errors.item_weight}
            errorMessage={formik.errors.item_weight}
          />
        </div>
        <div className="input_main">
          <Input
            label="Item Weight unit Of Measure"
            type="text"
            variant="large"
            name="item_weight_unit_of_measure"
            className="form-control"
            placeholder="Enter unit (Ex: kg, g, lbs)"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.item_weight_unit_of_measure}
            error={
              formik.touched.item_weight_unit_of_measure &&
              formik.errors.item_weight_unit_of_measure
            }
            errorMessage={formik.errors.item_weight_unit_of_measure}
          />
        </div>
        <div className="input_main">
          <label className="form-label">Pack Type</label>
          <Select
            variant="large"
            name="pack_type"
            options={PacktypeValues.map((category) => ({
              value: category,
              label: category?.label || "Unnamed Category",
            })).filter((option) => option.value !== null)}
            value={formik.values.pack_type}
            onChange={(option) => {
              formik.setFieldValue("pack_type", option);
              formik.setFieldTouched("pack_type", true, false);
            }}
            onBlur={() => formik.setFieldTouched("pack_type", true)}
            className="option_select"
            placeholder="Select parent category"
            error={formik.touched.pack_type && formik.errors.pack_type}
            errorMessage={formik.touched.pack_type && formik.errors.pack_type}
          />
          {formik.touched.pack_type && formik.errors.pack_type && (
            <div className="input-error-message">{formik.errors.pack_type}</div>
          )}
        </div>
        <div className="input_main">
          <label className="form-label">Is Fragile</label>
          <Select
            variant="large"
            name="material_fragile"
            options={MaterialFragileValues.map((category) => ({
              value: category,
              label: category?.label || "Unnamed Category",
            })).filter((option) => option.value !== null)}
            value={formik.values.material_fragile}
            onChange={(option) => {
              formik.setFieldValue("material_fragile", option);
              formik.setFieldTouched("material_fragile", true, false);
            }}
            onBlur={() => formik.setFieldTouched("material_fragile", true)}
            className="option_select"
            placeholder="Select Yes or No"
            error={
              formik.touched.material_fragile && formik.errors.material_fragile
            }
            errorMessage={
              formik.touched.material_fragile && formik.errors.material_fragile
            }
          />
          {formik.touched.material_fragile &&
            formik.errors.material_fragile && (
              <div className="input-error-message">
                {formik.errors.material_fragile}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
