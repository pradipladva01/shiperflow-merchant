import React, { useRef, useState, useCallback, useEffect } from "react";
import { toast } from "react-toastify";
import { Download } from "lucide-react";
import RippleButton from "./RippleButton";

const FileUpload = ({
  label = "",
  required = false,
  error = false,
  errorMessage = "",
  className = "",
  size = "medium",
  variant = "default",
  disabled = false,
  multiple = false,
  accept = "*",
  maxSize = 5, // in MB
  onFileSelect = () => {},
  onFileRemove = () => {},
  files = [],
  showPreview = true,
  showFileSize = true,
  showFileType = true,
  downloadButton = null,
  onUploadClick = null, // Custom click handler that can override default behavior
  ...props
}) => {
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileSelect = useCallback(
    (selectedFiles) => {
      if (disabled) return;

      const fileArray = Array.from(selectedFiles);
      const validFiles = [];
      const errors = [];

      fileArray.forEach((file) => {
        // if (accept !== "*") {
        const acceptedTypes = accept.split(",").map((type) => type.trim());
        const fileExtension = "." + file.name.split(".").pop().toLowerCase();
        const mimeType = file.type;

        // Special handling for image/* accept type
        if (accept === "image/*") {
          const imageTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/gif",
            "image/bmp",
            "image/webp",
          ];
          const imageExtensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".gif",
            ".bmp",
            ".webp",
          ];

          const isImageType =
            imageTypes.includes(mimeType) ||
            imageExtensions.includes(fileExtension);
          if (!isImageType) {
            errors.push(
              `${file.name} must be an image file (JPEG, PNG, JPG, WEBP).`
            );
            return;
          }
        } else {
          const isAccepted = acceptedTypes.some(
            (type) =>
              type === mimeType ||
              type === fileExtension ||
              (type.startsWith(".") && fileExtension === type) ||
              (type.includes("/") && mimeType.startsWith(type.split("/")[0]))
          );

          // if (!isAccepted) {
          //   errors.push(`${file.name} is not an accepted file type.`);
          //   return;
          // }
        }
        // }
        if (file.size > maxSize * 1024 * 1024) {
          errors.push(
            `${file.name} is too large. Maximum size is ${maxSize}MB.`
          );
          return;
        }

        validFiles.push(file);
      });

      if (validFiles.length > 0) {
        onFileSelect(
          multiple
            ? [...files.filter((f) => !(f instanceof File)), ...validFiles]
            : validFiles
        );
      }

      if (errors.length > 0) {
        errors.forEach((error) => toast.error(error));
      }
    },
    [disabled, maxSize, accept, multiple, files, onFileSelect]
  );

  const handleDragOver = useCallback(
    (e) => {
      e.preventDefault();
      if (!disabled) setIsDragOver(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;
      const droppedFiles = e.dataTransfer.files;
      if (droppedFiles.length > 0) {
        handleFileSelect(droppedFiles);
      }
    },
    [disabled, handleFileSelect]
  );

  const handleClick = useCallback(
    (e) => {
      if (disabled) return;

      // If custom onClick handler is provided, use it instead
      if (onUploadClick) {
        const shouldContinue = onUploadClick(e);
        // If handler returns false, prevent default behavior
        if (shouldContinue === false) {
          return;
        }
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
        fileInputRef.current.click();
      }
    },
    [disabled, onUploadClick]
  );

  const handleFileInputChange = useCallback(
    (e) => {
      const selectedFiles = e.target.files;
      if (selectedFiles && selectedFiles.length > 0) {
        handleFileSelect(selectedFiles);
      }
      e.target.value = null;
    },
    [handleFileSelect]
  );

  const handleRemoveFile = useCallback(
    (index) => {
      if (disabled) return;
      const updatedFiles = files.filter((_, i) => i !== index);
      onFileRemove(updatedFiles);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [disabled, files, onFileRemove]
  );

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileTypeFromExtension = (filename) => {
    if (!filename || typeof filename !== "string")
      return "application/octet-stream";

    const extension = filename.split(".").pop().toLowerCase();
    const mimeTypes = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      txt: "text/plain",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      bmp: "image/bmp",
      tiff: "image/tiff",
      ico: "image/x-icon",
      webp: "image/webp",
      mp4: "video/mp4",
      avi: "video/x-msvideo",
      mov: "video/quicktime",
      mp3: "audio/mpeg",
      wav: "audio/wav",
      zip: "application/zip",
      rar: "application/x-rar-compressed",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };

    return mimeTypes[extension] || "application/octet-stream";
  };

  const isImageFile = (fileType = "", filename = "") => {
  const imageExtensions = new Set([
    "jpg", "jpeg", "png", "gif", "bmp", "tiff", "ico", "webp"
  ]);

  if (typeof fileType === "string" && fileType.startsWith("image/")) {
    return true;
  }

  if (typeof filename !== "string") {
    return false;
  }

  const cleanName = filename.split("?")[0].split("#")[0];

  const extension = cleanName
    .split(".")
    .pop()
    ?.toLowerCase();

  if (!extension || extension === cleanName.toLowerCase()) {
    return false;
  }

  return imageExtensions.has(extension);
};


  const getFileIcon = (fileType) => {
    return fileType.startsWith("image/") ? "🖼️" : "📎";
  };

  useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file instanceof File) {
          URL.revokeObjectURL(file);
        }
      });
    };
  }, [files]);

  const uploadClasses = [
    "file-upload",
    `file-upload--${size}`,
    `file-upload--${variant}`,
    error && "file-upload--error",
    disabled && "file-upload--disabled",
    isDragOver && "file-upload--drag-over",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="file-upload-wrapper">
      {label && (
        <label className="file-upload-label">
          {label}
          {required && <span className="file-upload-required">*</span>}
        </label>
      )}
      <div className="file-upload-container">
        <div
          className={uploadClasses}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          {...props}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple={multiple}
            accept={accept}
            onChange={handleFileInputChange}
            style={{ display: "none" }}
            disabled={disabled}
          />
          <div className="file-upload-content">
            <div className="file-upload-icon">+</div>
          </div>
        </div>
        {files && files.length > 0 && showPreview && (
          <div className="file-upload-preview">
            {files.map((file, index) => {
              const isFileObject = file instanceof File;
              const fileName = isFileObject
                ? file.name
                : file.name ||
                  (typeof file.url === "string"
                    ? file.url.split("/").pop()
                    : "Unknown file");
              const fileType = isFileObject
                ? file.type
                : getFileTypeFromExtension(file.name || file.url || "");
              const fileSize = isFileObject ? file.size : file.size || 0;
              const isImage = isImageFile(fileType, fileName);

              return (
                <div key={index} className="file-preview-item">
                  <div className="file-preview-info">
                    {isImage ? (
                      <img
                        src={
                          isFileObject ? URL.createObjectURL(file) : file.url
                        }
                        alt={fileName}
                        className="file-preview-image"
                        onError={(e) => {
                          e.target.src = "/images/placeholder.jpg";
                        }}
                      />
                    ) : (
                      <span className="file-preview-icon">
                        {getFileIcon(fileType)}
                      </span>
                    )}
                    <div className="file-preview-details">
                      <p className="file-preview-name">{fileName}</p>
                      {/* {showFileSize && isFileObject && (
                        <p className="file-preview-size">{formatFileSize(fileSize)}</p>
                      )}
                      {showFileType && <p className="file-preview-type">{fileType}</p>} */}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="file-preview-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFile(index);
                    }}
                    disabled={disabled}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {error && errorMessage && (
          <div className="file-upload-error-message">{errorMessage}</div>
        )}
      </div>
      {downloadButton && downloadButton.onClick && (
        <RippleButton
          className="file-upload-download-btn"
          onClick={downloadButton.onClick}
          title={downloadButton.title || "Download Template"}
          disabled={disabled}
        >
          <Download size={16} />
          {downloadButton.label || "Download Template"}
        </RippleButton>
      )}
    </div>
  );
};

export default FileUpload;
