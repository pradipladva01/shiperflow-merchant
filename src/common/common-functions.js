export const retry = (fn, retriesLeft = 3, interval = 1000) =>
  new Promise((resolve, reject) => {
    fn()
      .then(resolve)
      .catch((error) => {
        if (retriesLeft === 1) {
          reject(error);
          return;
        }
        setTimeout(() => {
          retry(fn, retriesLeft - 1, interval).then(resolve, reject);
        }, interval);
      });
  });

export const handleUnauthorizedAccess = () => {
  // Clear stored authentication data
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("user");

  // Redirect to login page
  // window.location.href = "/admin/login";

  // Optional: Show a message to user
  console.warn("Session expired. Please login again.");
};

/**
 * Convert a File object to base64 string
 * @param {File} file - The file to convert
 * @returns {Promise<string>} - Base64 string without data URL prefix
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file provided"));
      return;
    }

    // Check if it's a File object or File-like object
    const isFileObject =
      file instanceof File ||
      (file &&
        typeof file === "object" &&
        file.type &&
        file.size !== undefined &&
        file.name);

    if (!isFileObject) {
      reject(new Error("Invalid file object - not a File instance"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = reader.result;

        if (typeof result === "string") {
          let base64 = "";

          if (result.includes(",")) {
            // Standard data URL format: "data:image/jpeg;base64,/9j/4AAQ..."
            base64 = result.split(",")[1];
          } else if (
            result.startsWith("/9j/") ||
            result.startsWith("iVBORw0KGgo")
          ) {
            // Direct base64 string without data URL prefix
            base64 = result;
          } else {
            // Try to extract base64 from any format
            const base64Match = result.match(/[A-Za-z0-9+/=]+$/);
            if (base64Match) {
              base64 = base64Match[0];
            } else {
              base64 = result;
            }
          }

          // Ensure we have a valid base64 string
          if (base64 && base64.length > 0) {
            const cleanedBase64 = cleanBase64String(base64);
            resolve(cleanedBase64);
          } else {
            reject(new Error("Empty base64 string"));
          }
        } else {
          reject(new Error("Invalid file data format"));
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => {
      reject(new Error("Failed to read file"));
    };

    try {
      reader.readAsDataURL(file);
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Clean base64 string by removing any data URL prefix
 * @param {string} base64String - The base64 string to clean
 * @returns {string} - Clean base64 string
 */
const cleanBase64String = (base64String) => {
  if (typeof base64String !== "string") {
    return "";
  }

  // If it's a data URL, extract the base64 part
  if (base64String.includes(",")) {
    const cleaned = base64String.split(",")[1];
    return cleaned;
  }

  // If it starts with /9j/ (JPEG) or iVBORw0KGgo (PNG), it's already base64
  if (
    base64String.startsWith("/9j/") ||
    base64String.startsWith("iVBORw0KGgo")
  ) {
    return base64String;
  }

  // Try to extract base64 from any format using regex
  const base64Match = base64String.match(/[A-Za-z0-9+/=]+$/);
  if (base64Match) {
    const cleaned = base64Match[0];
    return cleaned;
  }

  // If it's already a clean base64 string, return as is
  return base64String;
};

/**
 * Convert an array of files to base64 strings
 * @param {File[]} files - Array of files to convert
 * @returns {Promise<string[]>} - Array of base64 strings
 */
export const filesToBase64 = async (files) => {
  if (!Array.isArray(files) || files.length === 0) {
    return [];
  }

  const base64Promises = files.map((file, index) => {
    // Check if it's a File object or File-like object
    const isFileObject =
      file instanceof File ||
      (file &&
        typeof file === "object" &&
        file.type &&
        file.size !== undefined &&
        file.name);

    if (isFileObject) {
      return fileToBase64(file);
    } else if (typeof file === "string" || typeof file === "number") {
      // Return as-is if already a string or number
      return Promise.resolve(String(file));
    } else {
      // Return empty string for invalid file types
      return Promise.resolve("");
    }
  });

  try {
    const result = await Promise.all(base64Promises);

    // Clean all base64 strings to ensure they don't have data URL prefixes
    const cleanedResult = result.map((base64Str, index) => {
      const cleaned = cleanBase64String(base64Str);
      return cleaned;
    });

    return cleanedResult;
  } catch (error) {
    throw error;
  }
};

// Sanitize Indian mobile number input to digits only, capped at 10
export const sanitizeIndianPhone = (value) => {
  try {
    if (typeof value !== "string") return "";
    const digits = value.replace(/\D/g, "");
    return digits.slice(0, 10);
  } catch (e) {
    return "";
  }
};

/**
 * Parse currency string to number (removes ₹, commas, and other formatting)
 * Example: "₹4,031,042.00" -> 4031042.00
 * @param {number|string} value - The currency string or number to parse
 * @returns {number} - Parsed number
 */
export const parseCurrencyToNumber = (value) => {
  try {
    if (typeof value === "number") return value;
    if (typeof value !== "string") return 0;

    // Remove ₹ symbol, commas, and any whitespace
    const cleaned = value.replace(/[₹,\s]/g, "");
    return parseFloat(cleaned) || 0;
  } catch (e) {
    return 0;
  }
};

/**
 * Format number in Indian numbering system with 2 decimal places
 * Example: 1962902.6 -> "19,62,902.00", 1962902.00 -> "19,62,902", 1962902.87 -> "19,62,902.87"
 * @param {number|string} value - The number to format
 * @returns {string} - Formatted number string (decimal part shown only if not .00)
 */
export const formatIndianCurrency = (value) => {
  try {
    const numValue = parseFloat(value) || 0;

    // Split into integer and decimal parts
    const parts = numValue.toFixed(2).split(".");
    const integerPart = parts[0];
    const decimalPart = parts[1] || "00";

    let formattedInteger = "";
    const reversed = integerPart.split("").reverse();

    for (let i = 0; i < reversed.length; i++) {
      if (i === 3) {
        formattedInteger = "," + formattedInteger;
      } else if (i > 3 && (i - 3) % 2 === 0) {
        formattedInteger = "," + formattedInteger;
      }
      formattedInteger = reversed[i] + formattedInteger;
    }

    // Only show decimal part if it's not .00
    // if (decimalPart === "00") {
    //   return formattedInteger;
    // }
    return `${formattedInteger}.${decimalPart}`;
  } catch (e) {
    return "0.00";
  }
};

export const isValidSearchTerm = (term) => {
  if (!term) return true;

  const invalidChars = /[%()&!@<>?/,.]/;
  const hasAlphaNumeric = /[a-zA-Z0-9]/.test(term);

  return !invalidChars.test(term) && hasAlphaNumeric;
};

