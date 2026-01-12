import { toast } from "react-toastify";
import FileUpload from "../../../components/FileUpload";

const MIN_WIDTH = 800;
const MIN_HEIGHT = 800;

const validateImageDimensions = (file) => {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img.width >= MIN_WIDTH && img.height >= MIN_HEIGHT);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(false);
    };

    img.src = objectUrl;
  });
};

const MediaImages = ({ formik }) => {
  const handleFileSelect = async (files) => {
    const existingFiles = formik.values.productImages || [];
    const existingFileInstances = existingFiles.filter(
      (f) => f instanceof File
    );

    const validImages = [];
    const nonFileImages = [];

    for (const file of files) {
      if (file instanceof File) {
        const isValid = await validateImageDimensions(file);
        if (isValid) {
          validImages.push(file);
        }
      } else {
        nonFileImages.push(
          typeof file === "object" && file.url ? file : { url: file }
        );
      }
    }

    if (validImages.length === 0) {
      toast.error("All images must be at least 800×800 pixels.");
      return;
    }

    formik.setFieldError("productImages", undefined);

    const updatedFiles = [
      ...existingFileInstances,
      ...nonFileImages,
      ...validImages,
    ];

    formik.setFieldValue("productImages", updatedFiles);
  };

  const handleFileRemove = (updatedFiles) => {
    formik.setFieldValue("productImages", updatedFiles || []);
  };

  return (
    <div className="media-images-section">
      <div className="form-section">
        <FileUpload
          label="Product Image"
          required
          multiple={false}
          accept="image/jpeg,image/jpg,image/png,image/webp"
          maxSize={5}
          files={formik.values.productImages || []}
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          placeholder="Click to upload product image (Min 800×800)"
          showPreview
          showFileSize
          showFileType
        />
        <p className="image-note">
          NOTE : Image must be at least <strong>800 × 800 pixels</strong>.
        </p>
      </div>
    </div>
  );
};

export default MediaImages;
