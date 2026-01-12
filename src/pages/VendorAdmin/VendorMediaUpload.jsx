import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  memo,
} from "react";
import { Helmet } from "react-helmet-async";
import { Upload, Copy, Check, X, Trash2 } from "lucide-react";
import RippleButton from "../../components/RippleButton";
import SearchBar from "../../components/SearchBar";
import CustomModal from "../../components/CustomModal";
import { toast } from "react-toastify";
import { api, handleError } from "../../utils/axiosUtils";
import PageLoader from "../../components/PageLoader";

// Memoized Image Grid Item Component to prevent unnecessary re-renders
const ImageGridItem = memo(
  ({
    image,
    isSelected,
    isLoaded,
    onImageClick,
    onDeleteClick,
    onImageLoad,
    onImageError,
  }) => {
    return (
      <div
        className={`media_grid_item ${isSelected ? "selected" : ""}`}
        onClick={() => onImageClick(image)}
      >
        <div className={`image_skeleton ${isLoaded ? "skeleton_hidden" : ""}`}>
          <div className="skeleton_shimmer"></div>
        </div>
        <img
          src={image.url}
          alt={image.name}
          className={isLoaded ? "image_loaded" : "image_loading"}
          loading="lazy"
          decoding="async"
          onLoad={() => onImageLoad(image.id)}
          onError={() => onImageError(image.id)}
        />
        <button
          type="button"
          className="media_delete_btn"
          onClick={(e) => onDeleteClick(e, image)}
          title="Delete image"
        >
          <Trash2 size={16} />
        </button>
      </div>
    );
  }
);

ImageGridItem.displayName = "ImageGridItem";

const VendorMediaUpload = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedImages, setSelectedImages] = useState(new Set());
  const [images, setImages] = useState([]);
  const [copied, setCopied] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [tempImages, setTempImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadedImages, setLoadedImages] = useState(new Set());
  const modalFileInputRef = useRef(null);
  const loadedImagesBatchRef = useRef(new Set());
  const batchTimeoutRef = useRef(null);

  // Fetch media list from API
  const fetchMediaList = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/vendor/media/list");

      const mediaData = response?.data?.data || response?.data || [];

      const mappedImages = Array.isArray(mediaData)
        ? mediaData.map((item, index) => ({
            id: item.id || item.media_id || Date.now() + index,
            name:
              item.name ||
              item.file_name ||
              item.original_name ||
              item.filename ||
              `Image-${index + 1}`,
            url:
              item.url ||
              item.path ||
              item.image_url ||
              item.media_url ||
              item.file_path ||
              "",
            uploadedAt:
              item.uploaded_at ||
              item.created_at ||
              item.createdAt ||
              new Date().toISOString(),
            modifiedAt:
              item.updated_at ||
              item.modified_at ||
              item.updatedAt ||
              item.uploaded_at ||
              item.created_at ||
              new Date().toISOString(),
          }))
        : [];

      setImages(mappedImages);
      // Reset loaded images when fetching new list
      setLoadedImages(new Set());
      loadedImagesBatchRef.current.clear();
    } catch (error) {
      const parsed = handleError(error);
      toast.error(parsed?.message || "Failed to load media list");
      setImages([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Batch image load updates to prevent excessive re-renders
  const handleImageLoad = useCallback((imageId) => {
    loadedImagesBatchRef.current.add(imageId);

    // Clear existing timeout
    if (batchTimeoutRef.current) {
      clearTimeout(batchTimeoutRef.current);
    }

    // Batch updates every 100ms
    batchTimeoutRef.current = setTimeout(() => {
      setLoadedImages((prev) => {
        const newSet = new Set(prev);
        loadedImagesBatchRef.current.forEach((id) => newSet.add(id));
        loadedImagesBatchRef.current.clear();
        return newSet;
      });
    }, 100);
  }, []);

  // Handle image error
  const handleImageError = useCallback((imageId) => {
    loadedImagesBatchRef.current.add(imageId);

    // Clear existing timeout
    if (batchTimeoutRef.current) {
      clearTimeout(batchTimeoutRef.current);
    }

    // Batch updates every 100ms
    batchTimeoutRef.current = setTimeout(() => {
      setLoadedImages((prev) => {
        const newSet = new Set(prev);
        loadedImagesBatchRef.current.forEach((id) => newSet.add(id));
        loadedImagesBatchRef.current.clear();
        return newSet;
      });
    }, 100);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (batchTimeoutRef.current) {
        clearTimeout(batchTimeoutRef.current);
      }
    };
  }, []);

  // Fetch media list on component mount
  useEffect(() => {
    fetchMediaList();
  }, []);

  // Handle upload button click - open modal
  const handleUploadClick = useCallback(() => {
    setIsUploadModalOpen(true);
    setTempImages([]);
  }, []);

  // Validate image dimensions (minimum 800x800)
  const validateImageDimensions = (file) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const minWidth = 800;
        const minHeight = 800;

        if (img.width >= minWidth && img.height >= minHeight) {
          resolve({ valid: true, width: img.width, height: img.height });
        } else {
          resolve({
            valid: false,
            width: img.width,
            height: img.height,
            message: `${file.name}: Image dimensions (${img.width}x${img.height}) are less than minimum required (800x800 pixels)`,
          });
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(`Failed to load image: ${file.name}`));
      };

      img.src = objectUrl;
    });
  };

  // Process image files (shared logic for file input and drag-drop)
  const processImageFiles = useCallback(async (files) => {
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));

    if (imageFiles.length === 0) {
      toast.error("Please select image files only");
      return;
    }

    // Validate all images
    const validationResults = await Promise.allSettled(
      imageFiles.map((file) => validateImageDimensions(file))
    );

    const validImages = [];
    const invalidImages = [];

    validationResults.forEach((result, index) => {
      if (result.status === "fulfilled" && result.value.valid) {
        validImages.push(imageFiles[index]);
      } else {
        if (result.status === "fulfilled" && !result.value.valid) {
          invalidImages.push(result.value.message);
        } else {
          invalidImages.push(
            `${imageFiles[index].name}: Failed to validate image`
          );
        }
      }
    });

    if (validImages.length === 0) {
      toast.error(
        "No valid images found. All images must be at least 800x800 pixels."
      );
      return;
    }

    // Check if adding these files would exceed max limit
    setTempImages((prev) => {
      const totalImages = prev.length + validImages.length;
      if (totalImages > 10) {
        toast.error(
          `Maximum 10 images allowed. You can add ${
            10 - prev.length
          } more image(s).`
        );
        return prev;
      }

      const newImages = validImages.map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        url: URL.createObjectURL(file),
        file: file,
      }));

      toast.success(`${validImages.length} image(s) selected`);
      return [...prev, ...newImages];
    });
  }, []);

  // Handle file upload in modal
  const handleModalFileUpload = useCallback(
    (e) => {
      const files = Array.from(e.target.files);
      processImageFiles(files);

      // Reset file input
      if (modalFileInputRef.current) {
        modalFileInputRef.current.value = "";
      }
    },
    [processImageFiles]
  );

  // Handle remove image from temp images
  const handleRemoveTempImage = (imageId) => {
    setTempImages((prev) => {
      const updated = prev.filter((img) => img.id !== imageId);
      // Revoke object URL for removed image
      const removedImage = prev.find((img) => img.id === imageId);
      if (removedImage && removedImage.url) {
        URL.revokeObjectURL(removedImage.url);
      }
      return updated;
    });
  };

  // Handle confirm upload
  const handleConfirmUpload = async () => {
    if (tempImages.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      tempImages.forEach((img) => {
        if (img.file instanceof File) {
          // API expects "images" field
          formData.append("images[]", img.file);
        }
      });

      const response = await api.upload("/vendor/media/upload", formData);
      const uploadedPayload = response?.data?.data;

      const uploadedImages =
        Array.isArray(uploadedPayload) && uploadedPayload.length > 0
          ? uploadedPayload.map((item, index) => ({
              id: item.id || item.media_id || Date.now() + index,
              name:
                item.name ||
                item.file_name ||
                item.original_name ||
                `Image-${index + 1}`,
              url:
                item.url || item.path || item.image_url || item.media_url || "",
              uploadedAt:
                item.uploaded_at || item.created_at || new Date().toISOString(),
              modifiedAt:
                item.updated_at ||
                item.modified_at ||
                item.uploaded_at ||
                new Date().toISOString(),
            }))
          : tempImages.map((img) => ({
              ...img,
              uploadedAt: new Date().toISOString(),
              modifiedAt: new Date().toISOString(),
            }));

      // Revoke all temp image object URLs before clearing
      tempImages.forEach((img) => {
        if (img.url && img.url.startsWith("blob:")) {
          URL.revokeObjectURL(img.url);
        }
      });

      setImages((prev) => [...prev, ...uploadedImages]);
      toast.success(
        response?.data?.message ||
          `${uploadedImages.length} image(s) uploaded successfully`
      );
      setIsUploadModalOpen(false);
      setTempImages([]);
      await fetchMediaList();
    } catch (error) {
      const parsed = handleError(error);
      toast.error(parsed?.message || "Failed to upload images");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle cancel upload
  const handleCancelUpload = useCallback(() => {
    if (isUploading) return;
    // Revoke all object URLs
    tempImages.forEach((img) => {
      if (img.url && img.url.startsWith("blob:")) {
        URL.revokeObjectURL(img.url);
      }
    });
    setTempImages([]);
    setIsUploadModalOpen(false);
  }, [isUploading, tempImages]);

  // Handle modal file input click
  const handleModalUploadClick = useCallback(() => {
    modalFileInputRef.current?.click();
  }, []);

  // Drag and drop handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.classList.add("drag_over");
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag_over");
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.currentTarget.classList.remove("drag_over");
      const files = Array.from(e.dataTransfer.files);
      processImageFiles(files);
    },
    [processImageFiles]
  );

  // Memoize filtered images to prevent unnecessary recalculations
  const filteredImages = useMemo(() => {
    if (!searchTerm.trim()) return images;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return images.filter((image) =>
      image.name.toLowerCase().includes(lowerSearchTerm)
    );
  }, [images, searchTerm]);

  // Handle image click - toggle selection
  const handleImageClick = useCallback((image) => {
    setSelectedImages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(image.id)) {
        newSet.delete(image.id);
      } else {
        newSet.add(image.id);
      }
      return newSet;
    });
    setCopied(false);
  }, []);

  // Handle select all
  const handleSelectAll = useCallback(() => {
    if (filteredImages.length === 0) return;

    setSelectedImages((prev) => {
      const allSelected = filteredImages.every((img) => prev.has(img.id));

      if (allSelected) {
        // Deselect all filtered images
        const newSet = new Set(prev);
        filteredImages.forEach((img) => newSet.delete(img.id));
        return newSet;
      } else {
        // Select all filtered images
        const newSet = new Set(prev);
        filteredImages.forEach((img) => newSet.add(img.id));
        return newSet;
      }
    });
    setCopied(false);
  }, [filteredImages]);

  // Handle delete icon click
  const handleDeleteClick = useCallback((e, image) => {
    e.stopPropagation(); // Prevent triggering image selection
    setImageToDelete(image);
    setIsDeleteModalOpen(true);
  }, []);

  // Handle confirm delete
  const handleConfirmDelete = async () => {
    if (!imageToDelete) return;

    setIsDeleting(true);
    try {
      const imageId = imageToDelete.id;
      const response = await api.delete(`/vendor/media/delete/${imageId}`);

      toast.success(response?.data?.message || "Image deleted successfully");

      // Remove deleted image from selection
      setSelectedImages((prev) => {
        const newSet = new Set(prev);
        newSet.delete(imageId);
        return newSet;
      });

      // Refresh media list
      await fetchMediaList();
      setIsDeleteModalOpen(false);
      setImageToDelete(null);
    } catch (error) {
      const parsed = handleError(error);
      toast.error(parsed?.message || "Failed to delete image");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle cancel delete
  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setImageToDelete(null);
  };

  // Get selected images array
  const selectedImagesArray = useMemo(() => {
    return images.filter((img) => selectedImages.has(img.id));
  }, [images, selectedImages]);

  // Handle copy URLs
  const handleCopyUrls = useCallback(async () => {
    if (selectedImagesArray.length === 0) return;

    try {
      const urls = selectedImagesArray.map((img) => img.url).join("\n");
      await navigator.clipboard.writeText(urls);
      setCopied(true);
      toast.success(
        `${selectedImagesArray.length} image URL(s) copied to clipboard!`
      );
    } catch (err) {
      toast.error("Failed to copy URLs");
    }
  }, [selectedImagesArray]);

  return (
    <>
      <Helmet>
        <title>Media Upload | BuildMart</title>
      </Helmet>
      <div className="vendor_media_upload">
        <div
          className={`media_upload_content ${
            selectedImagesArray.length > 0 ? "with_sidebar" : ""
          }`}
        >
          {/* Image Grid */}
          <div className="media_grid_container">
            <div className="media_upload_header">
              <div className="header_left">
                {/* {filteredImages.length > 0 && (
                  <RippleButton
                    variant="outline"
                    size="medium"
                    onClick={handleSelectAll}
                    style={{ marginLeft: "12px" }}
                  >
                    {filteredImages.every((img) => selectedImages.has(img.id))
                      ? "Deselect All"
                      : "Select All"}
                  </RippleButton>
                )} */}
              </div>
              <div className="header_right">
                <RippleButton
                  variant="primary"
                  size="medium"
                  icon={<Upload size={18} />}
                  onClick={handleUploadClick}
                >
                  Upload
                </RippleButton>
              </div>
            </div>
            {isLoading ? (
              <div className="table_loading_wrapper">
                <div className="loading_container">
                  <PageLoader />
                  <div className="loading_text">Loading images...</div>
                </div>
              </div>
            ) : filteredImages.length === 0 ? (
              <div className="table_loading_wrapper">
                <div className="loading_container">
                  <div className="loading_text">
                    No images found. Click Upload to add images.
                  </div>
                </div>
              </div>
            ) : (
              <div className="media_grid">
                {filteredImages.map((image) => (
                  <ImageGridItem
                    key={image.id}
                    image={image}
                    isSelected={selectedImages.has(image.id)}
                    isLoaded={loadedImages.has(image.id)}
                    onImageClick={handleImageClick}
                    onDeleteClick={handleDeleteClick}
                    onImageLoad={handleImageLoad}
                    onImageError={handleImageError}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          {selectedImagesArray.length > 0 && (
            <div className="media_sidebar">
              <div className="sidebar_header">
                <h3>
                  {selectedImagesArray.length} Image
                  {selectedImagesArray.length > 1 ? "s" : ""} Selected
                </h3>
                <button
                  type="button"
                  className="clear_selection_btn"
                  onClick={() => {
                    setSelectedImages(new Set());
                    setCopied(false);
                  }}
                  title="Clear selection"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="sidebar_image_preview_grid">
                {selectedImagesArray.map((image) => (
                  <div key={image.id} className="sidebar_preview_item">
                    <img src={image.url} alt={image.name} />
                    <button
                      type="button"
                      className="sidebar_remove_btn"
                      onClick={() => handleImageClick(image)}
                      title="Remove from selection"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="sidebar_details">
                <div className="detail_item">
                  <label>
                    {selectedImagesArray.length > 1 ? "All URLs" : "Full URL"}
                  </label>
                  <div className="url_container">
                    <textarea
                      value={selectedImagesArray
                        .map((img) => img.url)
                        .join("\n")}
                      readOnly
                      className="url_textarea"
                      rows={selectedImagesArray.length > 1 ? 6 : 3}
                    />
                    <RippleButton
                      className={`copy_button ${copied ? "copied" : ""}`}
                      onClick={handleCopyUrls}
                      title="Copy URLs"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </RippleButton>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <CustomModal
        isOpen={isUploadModalOpen}
        onClose={handleCancelUpload}
        title="Upload Images"
        size="large"
        showFooter={true}
        actions={[
          {
            variant: "outline",
            size: "medium",
            onClick: handleCancelUpload,
            children: "Cancel",
            className: "cancel_button",
            disabled: isUploading,
          },
          {
            variant: "primary",
            size: "medium",
            onClick: handleConfirmUpload,
            children: isUploading ? "Uploading..." : "Upload",
            className: "confirm_button",
            disabled: tempImages.length === 0 || isUploading,
          },
        ]}
      >
        <div className="upload_modal_content">
          <div
            className="modal_upload_area"
            onClick={handleModalUploadClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload size={40} />
            <p className="upload_text">
              Click to upload or drag and drop images here
            </p>
            <p className="upload_hint">Minimum image size: 800x800 pixels</p>
            <input
              ref={modalFileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
              multiple
              onChange={handleModalFileUpload}
              style={{ display: "none" }}
            />
          </div>

          {tempImages.length > 0 && (
            <div className="modal_image_preview_grid">
              {tempImages.map((image) => (
                <div key={image.id} className="modal_preview_item">
                  <div className="preview_image_wrapper">
                    <img src={image.url} alt={image.name} />
                    <button
                      type="button"
                      className="preview_remove_btn"
                      onClick={() => handleRemoveTempImage(image.id)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <p className="preview_image_name" title={image.name}>
                    {image.name.length > 20
                      ? `${image.name.substring(0, 20)}...`
                      : image.name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </CustomModal>

      {/* Delete Confirmation Modal */}
      <CustomModal
        isOpen={isDeleteModalOpen}
        onClose={handleCancelDelete}
        title="Delete Image"
        size="small"
        showFooter={true}
        actions={[
          {
            variant: "outline",
            size: "medium",
            onClick: handleCancelDelete,
            children: "Cancel",
            className: "cancel_button",
            disabled: isDeleting,
          },
          {
            variant: "primary",
            size: "medium",
            onClick: handleConfirmDelete,
            children: isDeleting ? "Deleting..." : "Delete",
            className: "confirm_button",
            disabled: isDeleting,
          },
        ]}
      >
        <div className="delete_modal_content">
          <p>Are you sure you want to proceed with deleting this image?</p>
        </div>
      </CustomModal>
    </>
  );
};

export default VendorMediaUpload;
