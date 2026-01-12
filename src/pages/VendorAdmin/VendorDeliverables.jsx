import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Search,
  PlusCircle,
  FileText,
  CheckCircle,
  Eye,
  Download,
  FileIcon,
  User,
  Calendar,
  HardDrive,
} from "lucide-react";
import Select from "react-select";
import RippleButton from "../../components/RippleButton";
import Badge from "../../components/Badge";
import CustomModal from "../../components/CustomModal";
import Input from "../../components/Input";
import FileUpload from "../../components/FileUpload";

const VendorDeliverables = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    fileName: "",
    description: "",
    associatedSession: null,
    files: [],
  });

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "uploaded", label: "Uploaded" },
    { value: "under-review", label: "Under Review" },
    { value: "approved", label: "Approved" },
    { value: "revision-requested", label: "Revision Requested" },
  ];

  const typeOptions = [
    { value: "all", label: "All Types" },
    { value: "pdf", label: "PDF Documents" },
    { value: "word", label: "Word Documents" },
    { value: "excel", label: "Excel Files" },
    { value: "images", label: "Images" },
  ];

  // Sample sessions for upload modal
  const sessionOptions = [
    { value: "procurement", label: "Procurement Strategy Consultation" },
    { value: "quality", label: "Quality Control Review" },
    { value: "cost", label: "Cost Estimation Analysis" },
    { value: "structural", label: "Structural Design Review" },
    { value: "vendor", label: "Vendor Management Session" },
  ];

  // Sample deliverables data
  const deliverables = [
    {
      id: 1,
      fileName: "Procurement Analysis Report.pdf",
      fileType: "pdf",
      description:
        "Comprehensive procurement strategy analysis with cost optimization recommendations",
      uploadedBy: "Priya Sharma",
      uploadedByName: "P",
      uploadDate: "20 Jan 2024, 12:00",
      fileSize: "2.3 MB",
      downloads: 3,
      sessionName: "Procurement Strategy Consultation",
      version: "Version: 2",
      assignedTo: "Priya Sharma",
      assignedToInitial: "P",
      status: "approved",
    },
    {
      id: 2,
      fileName: "Quality Control Checklist.xlsx",
      fileType: "excel",
      description:
        "Detailed quality control checklist for construction materials",
      uploadedBy: "Amit Kumar",
      uploadedByName: "A",
      uploadDate: "19 Jan 2024, 16:30",
      fileSize: "1.8 MB",
      downloads: 1,
      sessionName: "Quality Control Review",
      version: "Version: 1",
      assignedTo: "Amit Kumar",
      assignedToInitial: "A",
      status: "under-review",
    },
    {
      id: 3,
      fileName: "Cost Estimation Breakdown.pdf",
      fileType: "pdf",
      description: "Material cost breakdown with vendor recommendations",
      uploadedBy: "Sunita Patel",
      uploadedByName: "S",
      uploadDate: "18 Jan 2024, 14:45",
      fileSize: "3.1 MB",
      downloads: 0,
      sessionName: "Cost Estimation Analysis",
      version: "Version: 1",
      assignedTo: "Sunita Patel",
      assignedToInitial: "S",
      status: "uploaded",
    },
    {
      id: 4,
      fileName: "Structural Design Recommendations.doc",
      fileType: "word",
      description: "Structural modifications and load optimization suggestions",
      uploadedBy: "Rajesh Kumar",
      uploadedByName: "R",
      uploadDate: "17 Jan 2024, 11:20",
      fileSize: "1.2 MB",
      downloads: 5,
      sessionName: "Structural Design Review",
      version: "Version: 3",
      assignedTo: "Rajesh Kumar",
      assignedToInitial: "R",
      status: "revision-requested",
    },
  ];

  // Calculate summary statistics
  const totalFiles = deliverables.length;
  const approvedFiles = deliverables.filter(
    (d) => d.status === "approved"
  ).length;
  const underReviewFiles = deliverables.filter(
    (d) => d.status === "under-review"
  ).length;
  const totalDownloads = deliverables.reduce((sum, d) => sum + d.downloads, 0);

  // Filter deliverables based on search and filters
  const filteredDeliverables = deliverables.filter((deliverable) => {
    const matchesSearch =
      searchQuery === "" ||
      deliverable.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deliverable.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      !selectedStatus ||
      selectedStatus.value === "all" ||
      deliverable.status === selectedStatus.value;

    const matchesType =
      !selectedType ||
      selectedType.value === "all" ||
      deliverable.fileType === selectedType.value;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case "pdf":
        return <FileIcon size={24} className="file_icon" />;
      case "word":
        return <FileText size={24} className="file_icon" />;
      case "excel":
        return <FileText size={24} className="file_icon" />;
      case "images":
        return <FileIcon size={24} className="file_icon" />;
      default:
        return <FileIcon size={24} className="file_icon" />;
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "under-review":
        return "warning";
      case "uploaded":
        return "info";
      case "revision-requested":
        return "danger";
      default:
        return "default";
    }
  };

  const formatStatus = (status) => {
    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handlePreview = (deliverable) => {
  };

  const handleDownload = (deliverable) => {
  };

  const handleUpdate = (deliverable) => {
  };

  const handleUploadDeliverable = () => {
    // Handle upload logic here
    // Reset form
    setUploadForm({
      fileName: "",
      description: "",
      associatedSession: null,
      files: [],
    });
    setShowUploadModal(false);
  };

  const handleUploadCancel = () => {
    setUploadForm({
      fileName: "",
      description: "",
      associatedSession: null,
      files: [],
    });
    setShowUploadModal(false);
  };

  const handleFormChange = (field, value) => {
    setUploadForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFileSelect = (files) => {
    setUploadForm((prev) => ({
      ...prev,
      files: files,
    }));
  };

  return (
    <>
      <Helmet>
        <title>Deliverables | BuildMart</title>
      </Helmet>
      <div className="vendor_deliverables_card">
        <div className="page_header">
          <h1>Deliverables</h1>
          <RippleButton
            className="upload_deliverable_btn"
            onClick={() => setShowUploadModal(true)}
          >
            <PlusCircle size={18} />
            Upload Deliverable
          </RippleButton>
        </div>

        {/* Summary Cards */}
        <div className="deliverables_summary_cards">
          <div className="summary_card">
            <div className="summary_icon file_icon">
              <FileText size={24} />
            </div>
            <div className="summary_content">
              <p className="summary_label">Total Files</p>
              <h3 className="summary_value">{totalFiles}</h3>
            </div>
          </div>
          <div className="summary_card">
            <div className="summary_icon approved_icon">
              <CheckCircle size={24} />
            </div>
            <div className="summary_content">
              <p className="summary_label">Approved</p>
              <h3 className="summary_value">{approvedFiles}</h3>
            </div>
          </div>
          <div className="summary_card">
            <div className="summary_icon review_icon">
              <Eye size={24} />
            </div>
            <div className="summary_content">
              <p className="summary_label">Under Review</p>
              <h3 className="summary_value">{underReviewFiles}</h3>
            </div>
          </div>
          <div className="summary_card">
            <div className="summary_icon download_icon">
              <Download size={24} />
            </div>
            <div className="summary_content">
              <p className="summary_label">Total Downloads</p>
              <h3 className="summary_value">{totalDownloads}</h3>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="filters_section">
          <div className="search_container">
            <Search size={18} className="search_icon" />
            <input
              type="text"
              className="search_input"
              placeholder="Search deliverables by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filter_dropdowns">
            <Select
              className="option_select"
              options={statusOptions}
              placeholder="All Status"
              value={selectedStatus}
              onChange={setSelectedStatus}
              isClearable
            />
            <Select
              className="option_select"
              options={typeOptions}
              placeholder="All Types"
              value={selectedType}
              onChange={setSelectedType}
              isClearable
            />
          </div>
        </div>

        {/* Deliverables List */}
        <div className="deliverables_list">
          {filteredDeliverables.length === 0 ? (
            <div className="no_deliverables_state">
              <FileText size={64} />
              <h3>No Deliverables Found</h3>
              <p>
                There are no deliverables matching your current filters. Try
                adjusting your search criteria.
              </p>
            </div>
          ) : (
            filteredDeliverables.map((deliverable) => (
              <div key={deliverable.id} className="deliverable_card">
                <div className="deliverable_header">
                  <div className="deliverable_file_info">
                    <div className="file_type_icon">
                      {getFileIcon(deliverable.fileType)}
                    </div>
                    <div className="file_details">
                      <h4 className="file_name">{deliverable.fileName}</h4>
                      <p className="file_description">
                        {deliverable.description}
                      </p>
                    </div>
                  </div>
                  <div className="deliverable_status">
                    <Badge variant={getStatusVariant(deliverable.status)}>
                      {formatStatus(deliverable.status)}
                    </Badge>
                  </div>
                </div>

                <div className="deliverable_metadata">
                  <div className="metadata_item">
                    <User size={16} />
                    <span>Uploaded by {deliverable.uploadedBy}</span>
                  </div>
                  <div className="metadata_item">
                    <Calendar size={16} />
                    <span>{deliverable.uploadDate}</span>
                  </div>
                  <div className="metadata_item">
                    <HardDrive size={16} />
                    <span>{deliverable.fileSize}</span>
                  </div>
                  <div className="metadata_item">
                    <Download size={16} />
                    <span>{deliverable.downloads} downloads</span>
                  </div>
                </div>

                <div className="deliverable_footer">
                  <div className="deliverable_session_info">
                    <div className="session_info_item">
                      <p className="session_name">{deliverable.sessionName}</p>
                    </div>
                    <div className="session_info_item">
                      <span className="version_text">
                        {deliverable.version}
                      </span>
                    </div>
                    <div className="assigned_to_badge">
                      <span className="assigned_to_initials">
                        {deliverable.assignedToInitial}
                      </span>
                      <span className="assigned_to_name">
                        for {deliverable.assignedTo}
                      </span>
                    </div>
                  </div>

                  <div className="deliverable_actions">
                    <button
                      className="action_btn"
                      onClick={() => handlePreview(deliverable)}
                    >
                      <Eye size={16} />
                      Preview
                    </button>
                    <button
                      className="action_btn"
                      onClick={() => handleDownload(deliverable)}
                    >
                      <Download size={16} />
                      Download
                    </button>
                    {deliverable.status === "revision-requested" && (
                      <button
                        className="action_btn update_btn"
                        onClick={() => handleUpdate(deliverable)}
                      >
                        Update
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Upload Deliverable Modal */}
      <CustomModal
        isOpen={showUploadModal}
        onClose={handleUploadCancel}
        title="Upload New Deliverable"
        size="medium"
        actions={[
          {
            variant: "outline",
            size: "medium",
            onClick: handleUploadCancel,
            children: "Cancel",
          },
          {
            variant: "primary",
            size: "medium",
            onClick: handleUploadDeliverable,
            children: "Upload",
          },
        ]}
        showFooter={true}
        className="upload_deliverable_modal"
      >
        <div className="upload_deliverable_form">
          <Input
            label="File Name"
            placeholder="Enter file name..."
            value={uploadForm.fileName}
            onChange={(e) => handleFormChange("fileName", e.target.value)}
            required
            className="form_input"
            size="large"
          />

          <div className="form_group">
            <label className="input-label">Description</label>
            <textarea
              className="textarea_input"
              placeholder="Describe the deliverable..."
              value={uploadForm.description}
              onChange={(e) => handleFormChange("description", e.target.value)}
              rows={4}
            />
          </div>

          <div className="form_group">
            <label className="input-label">Associated Session</label>
            <Select
              className="option_select"
              options={sessionOptions}
              placeholder="Select session"
              value={uploadForm.associatedSession}
              onChange={(selected) =>
                handleFormChange("associatedSession", selected)
              }
              isClearable
            />
          </div>

          <div className="form_group">
            <label className="input-label">File</label>
            <FileUpload
              label=""
              onFileSelect={handleFileSelect}
              files={uploadForm.files}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              maxSize={10}
              multiple={false}
              showPreview={true}
            />
          </div>
        </div>
      </CustomModal>
    </>
  );
};

export default VendorDeliverables;
