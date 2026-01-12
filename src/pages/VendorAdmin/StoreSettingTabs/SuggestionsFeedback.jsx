import React from "react";
import Input from "../../../components/Input";
import Select from "react-select";
import RippleButton from "../../../components/RippleButton";
import FileUpload from "../../../components/FileUpload";

const SuggestionsFeedback = ({ formik }) => {
  const feedbackTypeOptions = [
    { value: "bug_report", label: "Bug Report" },
    { value: "feature_request", label: "Feature Request" },
    { value: "ui_improvement", label: "UI Improvement" },
    { value: "performance", label: "Performance Issue" },
    { value: "general_feedback", label: "General Feedback" },
  ];

  // Debug: Log current formik values

  const handleSubmitFeedback = () => {
    // Submit feedback logic
  };

  return (
    <div className="suggestions_feedback">
      <div className="settings_content">

        <div className="feedback_form">
          <Select
            label="Feedback Type"
            name="feedbackType"
            value={formik.values.feedbackType}
            onChange={(option) => {
              formik.setFieldValue("feedbackType", option);
            }}
            onBlur={formik.handleBlur}
            placeholder="Select feedback type"
            options={feedbackTypeOptions}
            required
            className="option_select mb-3"
            error={formik.touched.feedbackType && formik.errors.feedbackType}
            isSearchable={true}
          />

          <div className="form_group">
            <Input
              label="Title"
              size="large"
              name="feedbackTitle"
              value={formik.values.feedbackTitle}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Brief title for your feedback"
              required
              error={
                formik.touched.feedbackTitle && formik.errors.feedbackTitle
              }
            />
          </div>

          <div className="form_group">
            <label className="form_label">Description</label>
            <textarea
              name="feedbackDescription"
              value={formik.values.feedbackDescription}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Provide detailed information about your suggestion or feedback..."
              className={`form_textarea ${formik.touched.feedbackDescription &&
                formik.errors.feedbackDescription
                ? "input-error-message"
                : ""
                }`}
              size="large"
              rows={4}
              maxLength={500}
              required
            />
            <div className="character_count">
              {500 - (formik.values.feedbackDescription?.length || 0)}{" "}
              characters remaining
            </div>
            {formik.touched.feedbackDescription &&
              formik.errors.feedbackDescription && (
                <div className="input-error-message">
                  {formik.errors.feedbackDescription}
                </div>
              )}
          </div>

          <div className="form_group">
            <div className="screenshot_upload">
              <FileUpload
                required
                label="Screenshot (Optional)"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) =>
                  formik.setFieldValue("feedbackScreenshot", files)
                }
                onFileRemove={(files) =>
                  formik.setFieldValue("feedbackScreenshot", files)
                }
                files={
                  Array.isArray(formik.values.feedbackScreenshot)
                    ? formik.values.feedbackScreenshot
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={true}
                error={
                  formik.touched.feedbackScreenshot &&
                  formik.errors.feedbackScreenshot
                }
                errorMessage={
                  formik.touched.feedbackScreenshot &&
                  formik.errors.feedbackScreenshot
                }
              />
            </div>
          </div>

          <div className="feedback_actions">
            <RippleButton
              type="button"
              variant="primary"
              onClick={handleSubmitFeedback}
              className="submit_feedback_btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Submit Feedback
            </RippleButton>
          </div>
        </div>

        <div className="feedback_tips">
          <h4>Tips for Great Feedback</h4>
          <div className="tips_grid">
            <div className="tips_section do_section">
              <h5>Do:</h5>
              <ul className="tips_list do_list">
                <li>Be specific about the issue or suggestion</li>
                <li>Include steps to reproduce bugs</li>
                <li>Attach screenshots when relevant</li>
              </ul>
            </div>
            <div className="tips_section avoid_section">
              <h5>Avoid:</h5>
              <ul className="tips_list avoid_list">
                <li>Vague descriptions like "it doesn't work"</li>
                <li>Multiple unrelated issues in one feedback</li>
                <li>Personal information in screenshots</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuggestionsFeedback;
