import React, { useEffect } from "react";
import { X, RefreshCw, Plus } from "lucide-react";
import Input from "./Input";
import RippleButton from "./RippleButton";
import { api } from "../utils/axiosUtils";

const SideBarDrawer = ({
  isOpen,
  onClose,
  title = "Edit Order",
  orderData = null,
  onSave = () => {},
}) => {
  const [formData, setFormData] = React.useState({
    // Shipping Information
    customerName: "",
    customerMobile: "",
    customerEmail: "",
    address: "",
    address2: "",
    pincode: "",
    country: "",
    state: "",
    city: "",
    billingAddressSame: true,
    // Packaging Information
    deadWeight: "",
    length: "",
    breadth: "",
    height: "",
    volumetricWeight: "",
    // Warehouse Information
    warehouseId: null,
  });

  const [warehouses, setWarehouses] = React.useState([]);
  const [isLoadingWarehouses, setIsLoadingWarehouses] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  // Initialize form data when orderData changes
  useEffect(() => {
    if (orderData) {
      setFormData({
        customerName: orderData.customer_name || "",
        customerMobile: orderData.customer_mobile || "",
        customerEmail: orderData.customer_emailid || "",
        address: orderData.customer_address || "",
        address2: orderData.customer_address2 || "",
        pincode: orderData.customer_pincode || orderData.zip_code || "",
        country: orderData.customer_country || "India",
        state: orderData.customer_state || "",
        city: orderData.customer_city || "",
        billingAddressSame: true,
        deadWeight: orderData.shipment_weight || orderData.weight || "",
        length: orderData.shipment_length || orderData.length || "",
        breadth: orderData.shipment_width || orderData.width || "",
        height: orderData.shipment_height || orderData.height || "",
        volumetricWeight:
          orderData.volumetric_weight || orderData.vol_weight || "",
        warehouseId: orderData.warehouse_id || null,
      });
    }
  }, [orderData]);

  // Fetch warehouses when drawer opens
  useEffect(() => {
    if (isOpen) {
      fetchWarehouses();
    }
  }, [isOpen]);

  const fetchWarehouses = async () => {
    try {
      setIsLoadingWarehouses(true);
      const response = await api.get("/vendor/settings/pickup-warehouse");
      const list = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      const mappedWarehouses = list.map((w) => ({
        id: w.id,
        name: w.warehouse_name || w.name || "",
        addressLine1: w.address_line_1 || "",
        addressLine2: w.address_line_2 || "",
        country: w.country || "",
        state: w.state || "",
        city: w.city || "",
        pincode: w.pincode || "",
      }));

      setWarehouses(mappedWarehouses);
    } catch (error) {
      console.error("Error fetching warehouses:", error);
      setWarehouses([]);
    } finally {
      setIsLoadingWarehouses(false);
    }
  };

  const formatWarehouseAddress = (warehouse) => {
    const parts = [
      warehouse.addressLine1,
      warehouse.addressLine2,
      warehouse.city,
      warehouse.state,
      warehouse.country,
      warehouse.pincode,
    ].filter(Boolean);

    return parts.join(", ");
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // TODO: Replace with actual API endpoint
      // await api.put(`/orders/${orderData.id}`, formData);
      await onSave(formData, orderData);
      onClose();
    } catch (error) {
      console.error("Error saving order:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefreshWarehouses = () => {
    fetchWarehouses();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="sidebar-drawer-overlay" onClick={onClose}></div>
      <div className="sidebar-drawer">
        <div className="sidebar-drawer-header">
          <h2 className="sidebar-drawer-title">{title}</h2>
          <button
            className="sidebar-drawer-close-btn"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-drawer-content">
          {/* Shipping Information Section */}
          <div className="edit-order-section">
            <h3 className="edit-order-section-title">Shipping Information</h3>
            <div className="edit-order-form">
              <div className="form-row">
                <div className="form-group">
                  <Input
                    label="Customer Name:"
                    value={formData.customerName}
                    onChange={(e) =>
                      handleInputChange("customerName", e.target.value)
                    }
                    placeholder="Enter customer name"
                    size="large"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Mobile Number"
                    value={formData.customerMobile}
                    onChange={(e) =>
                      handleInputChange("customerMobile", e.target.value)
                    }
                    placeholder="Enter mobile number"
                    size="large"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <Input
                    label="Customer Email"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) =>
                      handleInputChange("customerEmail", e.target.value)
                    }
                    placeholder="Enter customer email"
                    size="large"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Address"
                    value={formData.address}
                    onChange={(e) =>
                      handleInputChange("address", e.target.value)
                    }
                    placeholder="Enter address"
                    required
                    size="large"
                  />
                </div>
              </div>
              <div className="form-group">
                <Input
                  label="Address 2 (optional)"
                  value={formData.address2}
                  onChange={(e) =>
                    handleInputChange("address2", e.target.value)
                  }
                  placeholder="Enter address line 2"
                  size="large"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <Input
                    label="Pincode"
                    value={formData.pincode}
                    onChange={(e) =>
                      handleInputChange("pincode", e.target.value)
                    }
                    placeholder="Enter pincode"
                    size="large"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Country"
                    value={formData.country}
                    onChange={(e) =>
                      handleInputChange("country", e.target.value)
                    }
                    placeholder="Enter country"
                    size="large"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <Input
                    label="State"
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    placeholder="Enter state"
                    size="large"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="City"
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    placeholder="Enter city"
                    size="large"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.billingAddressSame}
                    onChange={(e) =>
                      handleInputChange("billingAddressSame", e.target.checked)
                    }
                  />
                  <span>Billing Address same as Shipping Address</span>
                </label>
              </div>
            </div>
          </div>

          {/* Packaging Information Section */}
          <div className="edit-order-section">
            <h3 className="edit-order-section-title">Packaging Information</h3>
            <div className="edit-order-form">
              <div className="form-row">
                <div className="form-group">
                  <Input
                    label="Dead Weight (kg)"
                    type="number"
                    value={formData.deadWeight}
                    onChange={(e) =>
                      handleInputChange("deadWeight", e.target.value)
                    }
                    placeholder="0.0"
                    size="large"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Length (cm)"
                    type="number"
                    value={formData.length}
                    onChange={(e) =>
                      handleInputChange("length", e.target.value)
                    }
                    placeholder="0.00"
                    size="large"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <Input
                    label="Breadth (cm)"
                    type="number"
                    value={formData.breadth}
                    onChange={(e) =>
                      handleInputChange("breadth", e.target.value)
                    }
                    placeholder="0.00"
                    size="large"
                  />
                </div>
                <div className="form-group">
                  <Input
                    label="Height (cm)"
                    type="number"
                    value={formData.height}
                    onChange={(e) =>
                      handleInputChange("height", e.target.value)
                    }
                    placeholder="0.00"
                    size="large"
                  />
                </div>
              </div>
              <div className="form-group">
                <Input
                  label="Volumetric Weight"
                  type="number"
                  value={formData.volumetricWeight}
                  onChange={(e) =>
                    handleInputChange("volumetricWeight", e.target.value)
                  }
                  placeholder="0.0"
                  size="large"
                />
              </div>
            </div>
          </div>

          {/* Warehouse Information Section */}
          <div className="edit-order-section">
            <h3 className="edit-order-section-title">Warehouse Information</h3>
            <div className="edit-order-form">
              <div className="form-group">
                <div className="warehouse-header">
                  <label className="input-label">
                    <span className="input-label-text">Select Warehouse</span>
                  </label>
                  <div className="warehouse-actions">
                    <RippleButton
                      aria-label="Add warehouse"
                      size="small"
                      variant="outline"
                      className="warehouse_add"
                    >
                      <Plus size={16} />
                    </RippleButton>
                    <RippleButton
                      onClick={handleRefreshWarehouses}
                      aria-label="Refresh warehouses"
                      className="warehouse_refresh"
                      size="small"
                    >
                      <RefreshCw size={16} />
                    </RippleButton>
                  </div>
                </div>

                {isLoadingWarehouses ? (
                  <p className="no-warehouses-text">Loading warehouses...</p>
                ) : warehouses.length === 0 ? (
                  <p className="no-warehouses-text">No warehouses available</p>
                ) : (
                  <div className="warehouse-cards">
                    {warehouses.map((warehouse) => {
                      const isSelected = formData.warehouseId === warehouse.id;
                      return (
                        <div
                          key={warehouse.id}
                          className={`warehouse-card ${
                            isSelected ? "warehouse-card--selected" : ""
                          }`}
                          onClick={() =>
                            handleInputChange("warehouseId", warehouse.id)
                          }
                        >
                          <div className="warehouse-radio">
                            <input
                              type="radio"
                              name="warehouse"
                              checked={isSelected}
                              onChange={() =>
                                handleInputChange("warehouseId", warehouse.id)
                              }
                              className="warehouse-radio-input"
                            />
                            <span
                              className={`warehouse-radio-custom ${
                                isSelected
                                  ? "warehouse-radio-custom--checked"
                                  : ""
                              }`}
                            ></span>
                          </div>
                          <div className="warehouse-address">
                            {formatWarehouseAddress(warehouse)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar-drawer-footer">
          <RippleButton
            variant="outline"
            size="medium"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </RippleButton>
          <RippleButton
            variant="primary"
            size="medium"
            onClick={handleSave}
            loading={isSaving}
            disabled={isSaving}
          >
            Save
          </RippleButton>
        </div>
      </div>
    </>
  );
};

export default SideBarDrawer;
