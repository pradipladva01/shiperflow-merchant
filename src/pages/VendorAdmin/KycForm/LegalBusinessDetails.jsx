import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { State } from "country-state-city";
import Input from "../../../components/Input";
import RippleButton from "../../../components/RippleButton";
import {
  business_entity_typeOptions,
  business_categoryOptions,
} from "./constants/initialValues";
import { api } from "../../../utils/axiosUtils";
import useSettingUpdate from "../../../utils/hooks/useSettingUpdate";

const LegalBusinessDetails = ({ formik, isReadOnly = false }) => {
  const { settingData } = useSettingUpdate();
  const userData = settingData?.data?.user;
  const [verifying, setVerifying] = useState(false);
  const [isGstVerified, setIsGstVerified] = useState(false);
  const gstValue = (formik.values.gstin || "").trim().toUpperCase();
  const is15Chars = gstValue.length === 15;

  // Load GST verification status from localStorage on component mount
  // Only verify if saved GST matches current GST from formik
  useEffect(() => {
    const currentGst = (formik.values.gstin || "").trim().toUpperCase();

    // If formik already has gstVerified as true (from API), respect that
    if (formik.values.gstVerified && currentGst) {
      setIsGstVerified(true);
      return;
    }

    const savedGstData = localStorage.getItem("gstVerificationData");

    if (savedGstData) {
      try {
        const parsedData = JSON.parse(savedGstData);
        const savedGst = (parsedData.gstin || "").trim().toUpperCase();

        // Only auto-verify if saved GST matches current GST AND verification is true
        if (
          parsedData.gstVerified &&
          parsedData.gstin &&
          currentGst &&
          savedGst === currentGst
        ) {
          // Set local state first
          setIsGstVerified(true);
          setTimeout(() => {
            // Restore verification status
            formik.setFieldValue("gstVerified", true);
            formik.setFieldValue("gstData", parsedData.gstData);

            // Restore other fields if they exist and formik values are empty
            if (
              parsedData.company_legal_name &&
              !formik.values.company_legal_name
            ) {
              formik.setFieldValue(
                "company_legal_name",
                parsedData.company_legal_name
              );
            }
            // if (parsedData.taxpayer_type && !formik.values.taxpayer_type) {
            //   formik.setFieldValue("taxpayer_type", parsedData.taxpayer_type);
            // }
            if (parsedData.trade_name && !formik.values.trade_name) {
              formik.setFieldValue("trade_name", parsedData.trade_name);
            }
            if (
              parsedData.business_entity_type &&
              !formik.values.business_entity_type
            ) {
              formik.setFieldValue(
                "business_entity_type",
                parsedData.business_entity_type
              );
            }
            if (
              parsedData.year_of_establishment &&
              !formik.values.year_of_establishment
            ) {
              formik.setFieldValue(
                "year_of_establishment",
                parsedData.year_of_establishment
              );
            }
            if (
              parsedData.date_of_incorporation &&
              !formik.values.date_of_incorporation
            ) {
              formik.setFieldValue(
                "date_of_incorporation",
                parsedData.date_of_incorporation
              );
            }
            if (
              parsedData.business_category &&
              !formik.values.business_category
            ) {
              formik.setFieldValue(
                "business_category",
                parsedData.business_category
              );
            }
            if (parsedData.pan_number && !formik.values.pan_number) {
              formik.setFieldValue("pan_number", parsedData.pan_number);
            }
          });
        } else if (currentGst && savedGst !== currentGst) {
          // GST number changed - clear old verification data
          localStorage.removeItem("gstVerificationData");
          setIsGstVerified(false);
          formik.setFieldValue("gstVerified", false);
        } else if (!currentGst) {
          // No GST entered yet - don't auto-verify
          setIsGstVerified(false);
          formik.setFieldValue("gstVerified", false);
        }
      } catch (error) {
        localStorage.removeItem("gstVerificationData");
        setIsGstVerified(false);
        formik.setFieldValue("gstVerified", false);
      }
    } else {
      // No saved data - check if formik has gstVerified set
      if (formik.values.gstVerified && currentGst) {
        setIsGstVerified(true);
      } else {
        setIsGstVerified(false);
        if (!formik.values.gstVerified) {
          formik.setFieldValue("gstVerified", false);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.gstin, formik.values.gstVerified]); // Run when GST value or gstVerified changes or on mount

  // Indian state codes mapping
  const indianStateCodes = {
    AN: 35,
    AP: 37,
    AR: 12,
    AS: 18,
    BR: 10,
    CH: 4,
    CT: 22,
    DN: 26,
    DD: 25,
    DH: 26, // Dadra and Nagar Haveli and Daman and Diu
    DL: 7,
    GA: 30,
    GJ: 24,
    HR: 6,
    HP: 2,
    JK: 1,
    JH: 20,
    KA: 29,
    KL: 32,
    LA: 31,
    LD: 26,
    MP: 23,
    MH: 27,
    MN: 14,
    ML: 17,
    MZ: 15,
    NL: 13,
    OR: 21,
    PY: 34,
    PB: 3,
    RJ: 8,
    SK: 11,
    TN: 33,
    TG: 36,
    TR: 16,
    UP: 9,
    UT: 5,
    WB: 19,
  };

  const getStateId = (isoCode) => {
    return indianStateCodes[isoCode] || 0;
  };

  const handleGstVerify = async () => {
    if (verifying) return;

    // Prevent verification if GST is already verified
    if (isGstVerified) {
      toast.info("GST Number is already verified", { variant: "info" });
      return;
    }

    if (!is15Chars) {
      formik.setFieldTouched("gstin", true);
      formik.setFieldError(
        "gstin",
        "GST Number must be exactly 15 characters."
      );
      return;
    }

    // Additional GST format validation
    const gstPattern =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;
    if (!gstPattern.test(gstValue)) {
      formik.setFieldTouched("gstin", true);
      formik.setFieldError(
        "gstin",
        "Invalid GST Number format. Please enter a valid GST number."
      );
      toast.error(
        "Invalid GST Number format. Please enter a valid GST number.",
        { variant: "error" }
      );
      return;
    }
    setVerifying(true);
    try {
      const gst = (formik.values.gstin || "").trim().toUpperCase();

      // Inline GST verification API call
      const response = await api.post("/vendor/search/gstin", {
        gstin: gst,
      });

      // Handle axios response structure
      const res = response.data;

      // More comprehensive error checking
      const isError =
        res?.errorCode ||
        res?.flag === false ||
        res?.data?.flag === false ||
        res?.success === false ||
        res?.status === "error" ||
        res?.error ||
        (res?.data && !res.data.data && !res.data.lgnm);

      if (isError) {
        let errorMessage = "GST Number verification failed";

        if (res?.errorCode) {
          switch (res.errorCode) {
            case "INVALID_GSTIN":
              errorMessage = "Invalid GST Number format";
              break;
            case "GSTNUMBER_NOT_FOUND":
            case "GSTIN_NOT_FOUND":
              errorMessage = "GST Number not found in records";
              break;
            case "GSTIN_INACTIVE":
              errorMessage = "GST Number is inactive or cancelled";
              break;
            case "API_ERROR":
              errorMessage = "Unable to verify GST Number. Please try later";
              break;
            default:
              errorMessage = "GST Number verification failed";
          }
        } else if (res?.data?.message) {
          errorMessage = res.data.message;
        } else if (res?.message) {
          errorMessage = res.message;
        } else if (res?.error) {
          errorMessage = res.error;
        } else {
          errorMessage = "Invalid GST Number. Please enter a valid GST number.";
        }

        // Update local state
        setIsGstVerified(false);

        // Update formik values
        formik.setFieldValue("gstVerified", false);
        formik.setFieldTouched("gstin", true);
        formik.setFieldError("gstin", errorMessage);
        toast.error(errorMessage, { variant: "error" });
        return;
      }

      // Success shapes - more strict validation
      const gstData = res?.data?.data || res?.data || res;
      const details = gstData?.data || gstData;

      // Additional validation for successful response
      const hasValidData =
        details &&
        (details.lgnm ||
          details.legalName ||
          details.legal_name ||
          details.gstin ||
          details.tradeNam ||
          details.trade_name);

      if (hasValidData) {
        // Block cancelled GST numbers from being verified/auto-filled
        const gstStatus = String(
          details.sts || details.status || ""
        ).toLowerCase();
        if (gstStatus === "cancelled") {
          const cancelledMsg =
            "This GST number is cancelled. Please provide an active GST number.";
          setIsGstVerified(false);
          formik.setFieldValue("gstVerified", false);
          formik.setFieldTouched("gstin", true);
          formik.setFieldError("gstin", cancelledMsg);
          localStorage.removeItem("gstVerificationData");
          toast.error(cancelledMsg, { variant: "error" });
          return;
        }

        // Update local state
        setIsGstVerified(true);

        // Update formik values
        formik.setFieldValue("gstVerified", true);
        formik.setFieldTouched("gstVerified", true);
        formik.setFieldValue("gstData", details);
        toast.success("GSTIN verified successfully");

        //Auto-Fill Fields
        formik.setFieldValue("company_legal_name", details.lgnm || "");
        // formik.setFieldValue("taxpayer_type", details.dty || "");
        formik.setFieldValue("trade_name", details.tradeNam || "");
        formik.setFieldValue("gstin", details.gstin || gst);
        formik.setFieldValue("gstStatus", details.sts || "");

        // Save GST verification data to localStorage
        const gstVerificationData = {
          gstin: details.gstin || gst,
          gstVerified: true,
          gstData: details,
          company_legal_name: details.lgnm || "",
          // taxpayer_type: details.dty || "",
          trade_name: details.tradeNam || "",
          timestamp: new Date().toISOString(),
        };
        localStorage.setItem(
          "gstVerificationData",
          JSON.stringify(gstVerificationData)
        );

        // Populate fields when available
        const legalName =
          details.lgnm || details.legalName || details.legal_name;
        if (legalName) {
          if (!formik.values.company_legal_name) {
            formik.setFieldValue("company_legal_name", legalName);
          }
          if (!formik.values.businessName) {
            formik.setFieldValue("businessName", legalName);
          }
        }

        const apiGstin = details.gstin || gst;
        if (apiGstin) {
          const pan = apiGstin.substring(2, 12);
          if (pan && pan.length === 10) {
            formik.setFieldValue("pan_number", pan.toUpperCase());
          }
        }

        // Trade name
        const trade_name =
          details.tradeNam || details.trade_name || details.trade_name;
        if (trade_name) {
          formik.setFieldValue("trade_name", trade_name);
        }

        // Business Entity Type mapping from `ctb`
        if (details.ctb) {
          const ctb = String(details.ctb).toLowerCase();
          const findEntityOption = (label) =>
            (business_entity_typeOptions || []).find((opt) =>
              String(opt.label).toLowerCase().includes(label)
            );
          let matched = null;
          if (ctb.includes("private limited"))
            matched = findEntityOption("private");
          else if (ctb.includes("llp")) matched = findEntityOption("llp");
          else if (ctb.includes("partnership"))
            matched = findEntityOption("partnership");
          else if (ctb.includes("proprietor") || ctb.includes("proprietorship"))
            matched = findEntityOption("proprietor");
          else if (ctb.includes("public limited"))
            matched = findEntityOption("public");
          if (matched) {
            formik.setFieldValue("business_entity_type", matched);
          }
        }

        // Business Category mapping from `nba` array
        if (Array.isArray(details.nba)) {
          const nba = details.nba.map((s) => String(s).toLowerCase()).join(" ");
          const findCatOption = (label) =>
            (business_categoryOptions || []).find((opt) =>
              String(opt.label).toLowerCase().includes(label)
            );
          let matchedCat = null;
          if (nba.includes("manufacturing"))
            matchedCat = findCatOption("manufacturing");
          else if (
            nba.includes("wholesale") ||
            nba.includes("retail") ||
            nba.includes("trading")
          )
            matchedCat = findCatOption("trading");
          else if (nba.includes("service"))
            matchedCat = findCatOption("services");
          if (matchedCat) {
            formik.setFieldValue("business_category", matchedCat);
          }
        }

        if (details.rgdt) {
          const parts = String(details.rgdt).split("/");
          if (parts.length === 3) {
            const d = parts.map((p) => parseInt(p, 10));
            const [day, month, year] = d;
            if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
              const formattedDate = `${year}-${String(month).padStart(
                2,
                "0"
              )}-${String(day).padStart(2, "0")}`;
              formik.setFieldValue("year_of_establishment", formattedDate);
            }
          }
        }

        const pradr = details.pradr;
        const addr = pradr?.addr || {};
        const fullAddress = pradr?.adr;

        if (!formik.values.country) {
          formik.setFieldValue("country", {
            value: "IN",
            label: "India",
            isoCode: "IN",
            numericId: 149,
          });
        }

        // State mapping - convert state code to proper state object
        if (addr.stcd) {
          const indianStates = State.getStatesOfCountry("IN");
          const matchedState = indianStates.find(
            (state) =>
              state.isoCode === addr.stcd ||
              state.name.toLowerCase().includes(addr.stcd.toLowerCase()) ||
              addr.stcd.toLowerCase().includes(state.name.toLowerCase())
          );

          if (matchedState) {
            formik.setFieldValue("state", {
              value: matchedState.isoCode,
              label: matchedState.name,
              isoCode: matchedState.isoCode,
              countryCode: matchedState.countryCode,
              numericId: getStateId(matchedState.isoCode),
            });
          } else {
            // Fallback: create state object with available data
            formik.setFieldValue("state", {
              value: addr.stcd,
              label: addr.stcd,
              isoCode: addr.stcd,
              countryCode: "IN",
              numericId: 0,
            });
          }
        }

        // City mapping - create proper city object
        if (addr.loc) {
          formik.setFieldValue("city", {
            value: addr.loc,
            label: addr.loc,
            numericId: 0,
          });
        }

        // Pincode
        if (addr.pncd) {
          formik.setFieldValue("pincode", String(addr.pncd));
        }

        // Address lines
        if (fullAddress) {
          formik.setFieldValue("address", fullAddress);
        }
        const completeAddress = [addr.bnm, addr.st, addr.loc]
          .filter(Boolean)
          .join(", ");
        if (completeAddress) {
          formik.setFieldValue("factory_address", completeAddress);
        }
        setTimeout(() => {
          const updatedGstVerificationData = {
            gstin: details.gstin || gst,
            gstVerified: true,
            gstData: details,
            company_legal_name: formik.values.company_legal_name,
            // taxpayer_type: formik.values.taxpayer_type,
            trade_name: formik.values.trade_name,
            business_entity_type: formik.values.business_entity_type,
            year_of_establishment: formik.values.year_of_establishment,
            date_of_incorporation: formik.values.date_of_incorporation,
            business_category: formik.values.business_category,
            pan_number: formik.values.pan_number,
            timestamp: new Date().toISOString(),
          };
          localStorage.setItem(
            "gstVerificationData",
            JSON.stringify(updatedGstVerificationData)
          );
        });
      } else {
        formik.setFieldValue("gstVerified", false);
        formik.setFieldTouched("gstin", true);
        formik.setFieldError(
          "gstin",
          "Invalid GST Number. Please enter a valid GST number."
        );
        toast.error("Invalid GST Number. Please enter a valid GST number.", {
          variant: "error",
        });
      }
    } catch (error) {
      // Update local state
      setIsGstVerified(false);

      // Update formik values
      formik.setFieldValue("gstVerified", false);
      let errorMessage = "Failed to verify GST Number";

      // Enhanced error handling
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      formik.setFieldTouched("gstin", true);
      formik.setFieldError("gstin", errorMessage);
      toast.error(errorMessage, { variant: "error" });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="form_main">
      <div className="input_form_main">
        <input
          type="hidden"
          name="vendor_id"
          value={formik.values.vendor_id || ""}
          onChange={() => {}}
        />
        <div className="input_main">
          <label className="form-label">
            GST<span>*</span>
          </label>
          <Input
            type="text"
            variant="large"
            name="gstin"
            className="form-control"
            placeholder="Enter GST number"
            maxLength={15}
            onChange={(e) => {
              const upper = (e.target.value || "").toUpperCase();
              formik.setFieldValue("gstin", upper);
            }}
            onBlur={formik.handleBlur}
            value={formik.values.gstin}
            disabled={isGstVerified || isReadOnly || userData?.is_kyc === 1}
            // error={formik.touched.gstin && formik.errors.gstin}
            // errorMessage={formik.touched.gstin && formik.errors.gstin}
            // isDisabled={isGstVerified || isReadOnly}
            rightElement={
              isGstVerified || userData?.is_kyc === 1 ? (
                <span
                  className="verified-label"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "#16a34a",
                    background: "#ecfdf5",
                    border: "1px solid #86efac",
                    borderRadius: "9999px",
                    padding: "4px 10px",
                    fontSize: "13px",
                    fontWeight: 600,
                    marginLeft: "8px",
                    lineHeight: 1,
                  }}
                >
                  <span aria-hidden>✔</span>
                  Verified
                </span>
              ) : (
                !isReadOnly && (
                  <RippleButton
                    type="button"
                    onClick={handleGstVerify}
                    disabled={!is15Chars || verifying}
                    variant="outline"
                    size="small"
                    className="verify-btn"
                    loading={verifying}
                    title={
                      is15Chars
                        ? "Verify GST"
                        : "Enter complete 15-character GST to verify"
                    }
                  >
                    Verify GST
                  </RippleButton>
                )
              )
            }
          />
          {!isGstVerified &&
            formik.touched.gstVerified &&
            formik.errors.gstVerified && (
              <div className="input-error-message">
                {formik.errors.gstVerified}
              </div>
            )}
        </div>
        {/* <div className="input_main">
          <label className="form-label">Taxpayer Type</label>
          <Input
            type="text"
            variant="large"
            name="taxpayer_type"
            className="form-control"
            placeholder="Enter taxpayer type"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.taxpayer_type}
            disabled={true}
            error={formik.touched.taxpayer_type && formik.errors.taxpayer_type}
            errorMessage={
              formik.touched.taxpayer_type && formik.errors.taxpayer_type
            }
          />
        </div> */}
        <div className="input_main">
          <label className="form-label">Legal Name of Business</label>
          <Input
            type="text"
            variant="large"
            name="company_legal_name"
            className="form-control"
            placeholder="Enter legal business name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.company_legal_name}
            disabled={true}
            error={
              formik.touched.company_legal_name &&
              formik.errors.company_legal_name
            }
            errorMessage={
              formik.touched.company_legal_name &&
              formik.errors.company_legal_name
            }
          />
        </div>
        <div className="input_main">
          <label className="form-label">
            Trade Name <span>*</span>
          </label>
          <Input
            type="text"
            variant="large"
            name="trade_name"
            className="form-control"
            placeholder="Enter trade name"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.trade_name}
            disabled={isReadOnly}
            error={formik.touched.trade_name && !formik.values.trade_name}
            errorMessage={
              formik.touched.trade_name && !formik.values.trade_name
                ? "Trade name is required"
                : null
            }
          />
        </div>

        <div className="input_main" style={{ zIndex: 4 }}>
          <label className="form-label">Type of Business Entity</label>
          <Select
            variant="large"
            name="business_entity_type"
            options={business_entity_typeOptions}
            value={formik.values.business_entity_type}
            onChange={(option) => {
              const newValue = option || null;
              formik.setFieldValue("business_entity_type", newValue, false);
              formik.setFieldTouched("business_entity_type", true);
              // Clear error immediately if value is valid
              if (newValue && newValue.value !== undefined) {
                formik.setFieldError("business_entity_type", undefined);
              }
              // Then validate
              setTimeout(() => {
                formik.validateField("business_entity_type");
              }, 0);
            }}
            onBlur={() => formik.setFieldTouched("business_entity_type", true)}
            className="option_select"
            placeholder="Select business entity type"
            isDisabled={true}
            isClearable
          />
          {formik.touched.business_entity_type &&
            formik.errors.business_entity_type && (
              <div className="input-error-message">
                {formik.errors.business_entity_type}
              </div>
            )}
        </div>

        <div className="input_main">
          <label className="form-label">Date of Registration</label>
          <Input
            type="date"
            variant="large"
            name="year_of_establishment"
            className="form-control"
            placeholder="Enter"
            min="1900"
            // max={new Date().getFullYear()}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.year_of_establishment}
            disabled={true}
            error={
              formik.touched.year_of_establishment &&
              formik.errors.year_of_establishment
            }
            errorMessage={
              formik.touched.year_of_establishment &&
              formik.errors.year_of_establishment
            }
          />
        </div>

        <div className="input_main" style={{ zIndex: 3 }}>
          <label className="form-label">Business Category</label>
          <Select
            variant="large"
            name="business_category"
            options={business_categoryOptions}
            value={formik.values.business_category}
            onChange={(option) => {
              const newValue = option || null;
              formik.setFieldValue("business_category", newValue, false);
              formik.setFieldTouched("business_category", true);
              // Clear error immediately if value is valid
              if (newValue && newValue.value !== undefined) {
                formik.setFieldError("business_category", undefined);
              }
              // Then validate
              setTimeout(() => {
                formik.validateField("business_category");
              }, 0);
            }}
            onBlur={() => formik.setFieldTouched("business_category", true)}
            className="option_select"
            placeholder="Select business category"
            isDisabled={true}
            error={
              formik.touched.business_category &&
              formik.errors.business_category
            }
            errorMessage={
              formik.touched.business_category &&
              formik.errors.business_category
            }
            isClearable
          />
          {formik.touched.business_category &&
            formik.errors.business_category && (
              <div className="input-error-message">
                {formik.errors.business_category}
              </div>
            )}
        </div>
        <div className="input_main">
          <label className="form-label">PAN Number</label>
          <Input
            type="text"
            variant="large"
            name="pan_number"
            className="form-control"
            placeholder="Enter PAN number"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.pan_number}
            disabled={true}
            error={formik.touched.pan_number && formik.errors.pan_number}
            errorMessage={formik.touched.pan_number && formik.errors.pan_number}
          />
        </div>

        {(formik.values.business_entity_type?.value === "private_limited" ||
          formik.values.business_entity_type?.value === "public_limited") && (
          <div className="input_main">
            <label className="form-label">
              CIN (Corporate Identification Number) <span>*</span>
            </label>
            <Input
              type="text"
              variant="large"
              name="cin"
              className="form-control"
              placeholder="Enter CIN"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.cin}
              disabled={isReadOnly}
              error={formik.touched.cin && formik.errors.cin}
              errorMessage={formik.touched.cin && formik.errors.cin}
            />
          </div>
        )}
        {formik.values.business_category?.value === "import_export" && (
          <div className="input_main">
            <label className="form-label">
              IEC Code <span>*</span>
            </label>
            <Input
              type="text"
              variant="large"
              name="iec_code"
              className="form-control"
              placeholder="Enter IEC Code"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.iec_code}
              disabled={isReadOnly}
              error={formik.touched.iec_code && formik.errors.iec_code}
              errorMessage={formik.touched.iec_code && formik.errors.iec_code}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LegalBusinessDetails;
