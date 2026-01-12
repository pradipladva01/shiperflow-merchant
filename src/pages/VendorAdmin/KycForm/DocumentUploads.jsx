import React, { useState } from "react";
import { toast } from "react-toastify";
import { Download } from "lucide-react";
import FileUpload from "../../../components/FileUpload";
import CustomModal from "../../../components/CustomModal";

const DocumentUploads = ({ formik, isReadOnly = false }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // 'terms' or 'nda'
  const [downloadedTypes, setDownloadedTypes] = useState(new Set()); // Track which types have been downloaded
  const handleDownloadTermsAndConditions = async () => {
    try {
      // Fetch the actual PDF from public folder
      const response = await fetch("/Terms_and_Conditions.pdf");
      if (!response.ok) {
        throw new Error("Failed to fetch PDF");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Terms_and_Conditions.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      // Mark as downloaded
      setDownloadedTypes((prev) => new Set([...prev, "terms"]));
      toast.success("Terms and Conditions downloaded successfully!");
    } catch (error) {
      console.error("Error downloading Terms and Conditions:", error);
      toast.error("Failed to download Terms and Conditions. Please try again.");
    }
  };

  const handleDownloadNDA = async () => {
    try {
      // Fetch the actual PDF from public folder
      const response = await fetch("/Mutual_NDA.pdf");
      if (!response.ok) {
        throw new Error("Failed to fetch PDF");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Mutual_NDA.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      // Mark as downloaded
      setDownloadedTypes((prev) => new Set([...prev, "nda"]));
      toast.success("Non Disclosure Agreement downloaded successfully!");
    } catch (error) {
      console.error("Error downloading Non Disclosure Agreement:", error);
      toast.error(
        "Failed to download Non Disclosure Agreement. Please try again."
      );
    }
  };

  const handleUploadAreaClick = (type) => {
    if (isReadOnly) return;

    // Check if file is already uploaded
    const files =
      type === "terms"
        ? formik.values.terms_and_conditions
        : formik.values.non_disclosure_agreement;

    const hasFiles = Array.isArray(files) && files.length > 0;
    const isDownloaded = downloadedTypes.has(type);

    // Show modal only if no file is uploaded AND not downloaded yet
    if (!hasFiles && !isDownloaded) {
      setModalType(type);
      setModalOpen(true);
    }
    // If file exists or already downloaded, let the normal FileUpload behavior handle it
  };

  const handleModalDownload = () => {
    if (modalType === "terms") {
      handleDownloadTermsAndConditions();
    } else if (modalType === "nda") {
      handleDownloadNDA();
    }
    handleModalClose();
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setModalType(null);
  };

  const handleDownloadButtonClick = (type) => {
    if (downloadedTypes.has(type)) {
      setModalType(type);
      setModalOpen(true);
    } else {
      if (type === "terms") {
        handleDownloadTermsAndConditions();
      } else if (type === "nda") {
        handleDownloadNDA();
      }
    }
  };

  return (
    <>
      <div className="form_main">
        <div className="input_form_main">
          <div className="input_main" data-upload-type="terms">
            <FileUpload
              required
              label="Terms and Conditions"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) => {
                formik.setFieldValue("terms_and_conditions", files);
              }}
              onFileRemove={(files) => {
                formik.setFieldValue("terms_and_conditions", files);
              }}
              files={
                Array.isArray(formik.values.terms_and_conditions)
                  ? formik.values.terms_and_conditions
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.terms_and_conditions &&
                formik.errors.terms_and_conditions
              }
              errorMessage={
                formik.touched.terms_and_conditions &&
                formik.errors.terms_and_conditions
              }
              downloadButton={{
                onClick: () => handleDownloadButtonClick("terms"),
                label: downloadedTypes.has("terms")
                  ? "View Instructions"
                  : "Terms and Conditions",
                title: downloadedTypes.has("terms")
                  ? "View Instructions"
                  : "Terms and Conditions",
              }}
              disabled={isReadOnly}
              onUploadClick={(e) => {
                const files = Array.isArray(formik.values.terms_and_conditions)
                  ? formik.values.terms_and_conditions
                  : [];
                const hasFiles = files.length > 0;
                const isDownloaded = downloadedTypes.has("terms");

                // Show modal only if no file is uploaded AND not downloaded yet
                if (!hasFiles && !isDownloaded && !isReadOnly) {
                  handleUploadAreaClick("terms");
                  return false; // Prevent default file picker
                }
                return true; // Allow default behavior (direct upload)
              }}
            />
          </div>
          <div className="input_main" data-upload-type="nda">
            <FileUpload
              required
              label="Non Disclosure Agreement"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("non_disclosure_agreement", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("non_disclosure_agreement", files)
              }
              files={
                Array.isArray(formik.values.non_disclosure_agreement)
                  ? formik.values.non_disclosure_agreement
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.non_disclosure_agreement &&
                formik.errors.non_disclosure_agreement
              }
              errorMessage={
                formik.touched.non_disclosure_agreement &&
                formik.errors.non_disclosure_agreement
              }
              downloadButton={{
                onClick: () => handleDownloadButtonClick("nda"),
                label: downloadedTypes.has("nda")
                  ? "View Instructions"
                  : "Non Disclosure Agreement",
                title: downloadedTypes.has("nda")
                  ? "View Instructions"
                  : "Non Disclosure Agreement",
              }}
              disabled={isReadOnly}
              onUploadClick={(e) => {
                const files = Array.isArray(
                  formik.values.non_disclosure_agreement
                )
                  ? formik.values.non_disclosure_agreement
                  : [];
                const hasFiles = files.length > 0;
                const isDownloaded = downloadedTypes.has("nda");

                // Show modal only if no file is uploaded AND not downloaded yet
                if (!hasFiles && !isDownloaded && !isReadOnly) {
                  handleUploadAreaClick("nda");
                  return false; // Prevent default file picker
                }
                return true; // Allow default behavior (direct upload)
              }}
            />
          </div>
          <div className="input_main">
            <FileUpload
              required
              label="Photograph Holding GST Certificate"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue(
                  "photograph_holding_gst_certificate",
                  files
                )
              }
              onFileRemove={(files) =>
                formik.setFieldValue(
                  "photograph_holding_gst_certificate",
                  files
                )
              }
              files={
                Array.isArray(formik.values.photograph_holding_gst_certificate)
                  ? formik.values.photograph_holding_gst_certificate
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.photograph_holding_gst_certificate &&
                formik.errors.photograph_holding_gst_certificate
              }
              errorMessage={
                formik.touched.photograph_holding_gst_certificate &&
                formik.errors.photograph_holding_gst_certificate
              }
              disabled={isReadOnly}
            />
          </div>
          {formik.values.business_entity_type?.value === "proprietorship" && (
            <div className="input_main">
              <FileUpload
                required
                label="MSME Registration Certificate"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) =>
                  formik.setFieldValue("msme_registration", files)
                }
                onFileRemove={(files) =>
                  formik.setFieldValue("msme_registration", files)
                }
                files={
                  Array.isArray(formik.values.msme_registration)
                    ? formik.values.msme_registration
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={false}
                error={
                  formik.touched.msme_registration &&
                  formik.errors.msme_registration
                }
                errorMessage={
                  formik.touched.msme_registration &&
                  formik.errors.msme_registration
                }
                disabled={isReadOnly}
              />
            </div>
          )}
          {(formik.values.business_category?.value === "manufacturing" ||
            formik.values.business_category?.value === "import_export") && (
            <div className="input_main">
              <FileUpload
                required
                label="ISO Certification"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) =>
                  formik.setFieldValue("iso_certification", files)
                }
                onFileRemove={(files) =>
                  formik.setFieldValue("iso_certification", files)
                }
                files={
                  Array.isArray(formik.values.iso_certification)
                    ? formik.values.iso_certification
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={false}
                error={
                  formik.touched.iso_certification &&
                  formik.errors.iso_certification
                }
                errorMessage={
                  formik.touched.iso_certification &&
                  formik.errors.iso_certification
                }
                disabled={isReadOnly}
              />
            </div>
          )}
          {formik.values.business_entity_type?.value === "llp" && (
            <div className="input_main">
              <FileUpload
                required
                label="CIN Certificate"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) =>
                  formik.setFieldValue("cin_certificate", files)
                }
                onFileRemove={(files) =>
                  formik.setFieldValue("cin_certificate", files)
                }
                files={
                  Array.isArray(formik.values.cin_certificate)
                    ? formik.values.cin_certificate
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={false}
                error={
                  formik.touched.cin_certificate &&
                  formik.errors.cin_certificate
                }
                errorMessage={
                  formik.touched.cin_certificate &&
                  formik.errors.cin_certificate
                }
                disabled={isReadOnly}
              />
            </div>
          )}
          {/* {formik.values.business_entity_type?.value === "partnership" && (
            <div className="input_main">
              <FileUpload
                required
                label="Form G"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) => formik.setFieldValue("form_g", files)}
                onFileRemove={(files) => formik.setFieldValue("form_g", files)}
                files={
                  Array.isArray(formik.values.form_g)
                    ? formik.values.form_g
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={false}
                error={formik.touched.form_g && formik.errors.form_g}
                errorMessage={formik.touched.form_g && formik.errors.form_g}
              />
            </div>
          )} */}
          {formik.values.business_entity_type?.value === "partnership" && (
            <div className="input_main">
              <FileUpload
                required
                label="Registrar of Firms / Partnership deed"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) =>
                  formik.setFieldValue("register_of_firms", files)
                }
                onFileRemove={(files) =>
                  formik.setFieldValue("register_of_firms", files)
                }
                files={
                  Array.isArray(formik.values.register_of_firms)
                    ? formik.values.register_of_firms
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={false}
                error={
                  formik.touched.register_of_firms &&
                  formik.errors.register_of_firms
                }
                errorMessage={
                  formik.touched.register_of_firms &&
                  formik.errors.register_of_firms
                }
                disabled={isReadOnly}
              />
            </div>
          )}
          <div className="input_main">
            <FileUpload
              required
              label="GST Certificate"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("gst_certificate", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("gst_certificate", files)
              }
              files={
                Array.isArray(formik.values.gst_certificate)
                  ? formik.values.gst_certificate
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.gst_certificate && formik.errors.gst_certificate
              }
              errorMessage={
                formik.touched.gst_certificate && formik.errors.gst_certificate
              }
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              required
              label="PAN Card"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) => formik.setFieldValue("pan_card", files)}
              onFileRemove={(files) => formik.setFieldValue("pan_card", files)}
              files={
                Array.isArray(formik.values.pan_card)
                  ? formik.values.pan_card
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={formik.touched.pan_card && formik.errors.pan_card}
              errorMessage={formik.touched.pan_card && formik.errors.pan_card}
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              required
              label="Company Registration Certificate"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("company_registration", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("company_registration", files)
              }
              files={
                Array.isArray(formik.values.company_registration)
                  ? formik.values.company_registration
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.company_registration &&
                formik.errors.company_registration
              }
              errorMessage={
                formik.touched.company_registration &&
                formik.errors.company_registration
              }
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              required
              label="Cancelled Cheque"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("cancelled_cheque", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("cancelled_cheque", files)
              }
              files={
                Array.isArray(formik.values.cancelled_cheque)
                  ? formik.values.cancelled_cheque
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.cancelled_cheque &&
                formik.errors.cancelled_cheque
              }
              errorMessage={
                formik.touched.cancelled_cheque &&
                formik.errors.cancelled_cheque
              }
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              required
              label="Address Proof"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("address_proof", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("address_proof", files)
              }
              files={
                Array.isArray(formik.values.address_proof)
                  ? formik.values.address_proof
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.address_proof && formik.errors.address_proof
              }
              errorMessage={
                formik.touched.address_proof && formik.errors.address_proof
              }
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              required
              label="Product Catalogs"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("product_catalogs", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("product_catalogs", files)
              }
              files={
                Array.isArray(formik.values.product_catalogs)
                  ? formik.values.product_catalogs
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={
                formik.touched.product_catalogs &&
                formik.errors.product_catalogs
              }
              errorMessage={
                formik.touched.product_catalogs &&
                formik.errors.product_catalogs
              }
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            <FileUpload
              label="Price Lists"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
              placeholder="Click to select documents"
              onFileSelect={(files) =>
                formik.setFieldValue("price_lists", files)
              }
              onFileRemove={(files) =>
                formik.setFieldValue("price_lists", files)
              }
              files={
                Array.isArray(formik.values.price_lists)
                  ? formik.values.price_lists
                  : []
              }
              maxSize={15}
              variant="outlined"
              multiple={false}
              error={formik.touched.price_lists && formik.errors.price_lists}
              errorMessage={
                formik.touched.price_lists && formik.errors.price_lists
              }
              disabled={isReadOnly}
            />
          </div>
          <div className="input_main">
            {(formik.values.business_category?.value === "manufacturing" ||
              formik.values.business_category?.value === "import_export") && (
              <FileUpload
                required
                label="Quality Certificates"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.tiff,.ico,.webp"
                placeholder="Click to select documents"
                onFileSelect={(files) =>
                  formik.setFieldValue("quality_certificates", files)
                }
                onFileRemove={(files) =>
                  formik.setFieldValue("quality_certificates", files)
                }
                files={
                  Array.isArray(formik.values.quality_certificates)
                    ? formik.values.quality_certificates
                    : []
                }
                maxSize={15}
                variant="outlined"
                multiple={false}
                error={
                  formik.touched.quality_certificates &&
                  formik.errors.quality_certificates
                }
                errorMessage={
                  formik.touched.quality_certificates &&
                  formik.errors.quality_certificates
                }
                disabled={isReadOnly}
              />
            )}
          </div>
        </div>
      </div>

      {/* Instruction Modal */}
      <CustomModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        title={
          modalType === "terms"
            ? "Terms and Conditions"
            : "Non Disclosure Agreement"
        }
        size="medium"
        showFooter={true}
        actions={[
          {
            variant: "outline",
            onClick: handleModalClose,
            children: "Close",
            className: "cancel_button",
          },
          ...(modalType && !downloadedTypes.has(modalType)
            ? [
                {
                  variant: "primary",
                  onClick: handleModalDownload,
                  children: (
                    <>
                      <Download size={16} style={{ marginRight: "8px" }} />
                      {modalType === "terms"
                        ? " Terms and Conditions"
                        : " Non Disclosure Agreement"}
                    </>
                  ),
                  className: "download_button",
                },
              ]
            : []),
        ]}
      >
        <div
          style={{
            marginBottom: "10px",
            padding: "15px",
            backgroundColor: "#f0f7ff",
            borderRadius: "8px",
            border: "1px solid #b3d9ff",
          }}
        >
          <h4 style={{ marginTop: "0", marginBottom: "15px", color: "#333" }}>
            Instructions:
          </h4>
          <ol style={{ margin: "0", paddingLeft: "20px", lineHeight: "1.8" }}>
            <li style={{ marginBottom: "12px", color: "#333" }}>
              Download the{" "}
              {modalType === "terms"
                ? "Terms and Conditions"
                : "Non Disclosure Agreement"}{" "}
            </li>
            <li style={{ marginBottom: "12px", color: "#333" }}>
              Review the document, sign it, and save the signed copy
            </li>
            <li style={{ marginBottom: "0", color: "#333" }}>
              Upload the signed document
            </li>
          </ol>
        </div>
        {modalType && !downloadedTypes.has(modalType) && (
          <p style={{ margin: "10px 0 0 0", color: "#666", fontSize: "14px" }}>
            Click the "{modalType === "terms"
              ? "Terms and Conditions"
              : "Non Disclosure Agreement"}" button below to download the document.
          </p>
        )}
      </CustomModal>
    </>
  );
};

export default DocumentUploads;
