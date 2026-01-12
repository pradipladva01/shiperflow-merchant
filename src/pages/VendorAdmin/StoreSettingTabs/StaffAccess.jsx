import React, { useState } from "react";
import RippleButton from "../../../components/RippleButton";
import { Pencil, Trash2, Plus, Users } from "lucide-react";
import AddStaffModal from "../../../components/AddStaffModal";

const StaffAccess = () => {
  const [staffList, setStaffList] = useState([
    {
      id: 1,
      name: "Pradip Ladva",
      email: "pradip@gmail.com",
      role: { value: "manager", label: "Manager" },
      permissions: ["View Orders", "Manage Orders"],
      isActive: true,
    },
    {
      id: 2,
      name: "Ravi Kumar",
      email: "ravi@gmail.com",
      role: { value: "operator", label: "Operator" },
      permissions: ["View Orders", "Create Shipments"],
      isActive: true,
    },
    {
      id: 3,
      name: "Neha Shah",
      email: "neha@gmail.com",
      role: { value: "viewer", label: "Viewer" },
      permissions: ["View Orders", "View Reports"],
      isActive: false,
    },
  ]);

  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const handleAddStaff = () => {
    setEditingStaff(null); // means Add
    setStaffModalOpen(true);
  };

  const handleEditStaff = (staff) => {
    setEditingStaff(staff); // pass staff object
    setStaffModalOpen(true);
  };

  const handleSaveStaff = (data) => {
    if (editingStaff) {
      // Edit existing staff
      setStaffList((prevList) =>
        prevList.map((staff) =>
          staff.id === editingStaff.id ? { ...staff, ...data } : staff
        )
      );
    } else {
      // Add new staff
      const newStaff = {
        ...data,
        id: Date.now(), // simple unique ID
        isActive: true,
      };
      setStaffList((prev) => [...prev, newStaff]);
    }

    setStaffModalOpen(false);
    setEditingStaff(null);
  };
  return (
    <>
      <div className="staff_access">
        <div className="settings_content">
          {/* Header Section */}
          <div className="staff_header">
            <RippleButton className="add_staff_btn" onClick={handleAddStaff}>
              <Plus size={18} />
              Add Staff Member
            </RippleButton>
          </div>

          {/* Staff List */}
          <div className="staff_list_main">
            <div className="staff_list">
              {staffList.map((staff) => (
                <div className="staff_card" key={staff.id}>
                  <div className="staff_info">
                    <h6>
                      {staff.name}
                      <span className="default_tag">
                        {staff.isActive ? "Active" : "Inactive"}
                      </span>
                    </h6>
                    <p>{staff.email}</p>
                    <span className="manager_tag">{staff.role?.label}</span>
                    <h5>Permissions:</h5>
                    <div className="permission_tags">
                      {staff.permissions.map((perm, i) => (
                        <div className="permission_tag" key={i}>
                          {perm}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="staff_actions">
                    <div className="switch">
                      <input
                        type="checkbox"
                        checked={staff.isActive}
                        onChange={(e) =>
                          setStaffList((prev) =>
                            prev.map((s) =>
                              s.id === staff.id
                                ? { ...s, isActive: !s.isActive }
                                : s
                            )
                          )
                        }
                      />
                      <span className="slider"></span>
                    </div>

                    <RippleButton
                      className="edit_btn"
                      type="button"
                      onClick={() => handleEditStaff(staff)}
                    >
                      <Pencil size={16} />
                    </RippleButton>

                    <RippleButton
                      className="delete_btn"
                      type="button"
                      onClick={() =>
                        setStaffList((prev) =>
                          prev.filter((s) => s.id !== staff.id)
                        )
                      }
                    >
                      <Trash2 size={16} />
                    </RippleButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <AddStaffModal
        isOpen={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        onSave={handleSaveStaff}
        initialData={editingStaff}
      />
    </>
  );
};

export default StaffAccess;
