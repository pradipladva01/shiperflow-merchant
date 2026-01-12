import React, { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import DataTable from "../../components/DataTable";
import RippleButton from "../../components/RippleButton";
import { api } from "../../utils/axiosUtils";
import { toast } from "react-toastify";
import { Edit } from "lucide-react";

const MerchantChannelSetup = () => {
  const navigate = useNavigate();
  const [channels, setChannels] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationMeta, setPaginationMeta] = useState(null);

  const fetchChannels = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/channels", {
        params: {
          page: currentPage,
          per_page: rowsPerPage,
        },
      });

      const channelsData =
        response?.data?.data || response?.data?.channels || [];
      const pagination =
        response?.data?.pagination || response?.data?.meta || null;

      setChannels(Array.isArray(channelsData) ? channelsData : []);
      setPaginationMeta(pagination);
    } catch (error) {
      console.error("Error fetching channels:", error);
      toast.error(error?.response?.data?.message || "Failed to fetch channels");
      setChannels([]);
      setPaginationMeta(null);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, rowsPerPage]);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  const handleAddChannel = () => {
    navigate("/merchant/channel-setup/add");
  };

  const handleEditChannel = (channel) => {
    navigate(`/merchant/channel-setup/edit/${channel.id || channel.uid}`);
  };

  const handleToggleActive = async (channel) => {
    try {
      const response = await api.put(`/channels/${channel.id || channel.uid}`, {
        active: !channel.active,
      });

      if (response?.data) {
        toast.success("Channel status updated successfully");
        fetchChannels();
      }
    } catch (error) {
      console.error("Error updating channel:", error);
      toast.error(
        error?.response?.data?.message || "Failed to update channel status"
      );
    }
  };

  const channelColumns = [
    {
      label: "Name",
      accessor: "name",
      render: (val, row) => (
        <span className="channel_name" title={val || row.name}>
          {val || row.name || "N/A"}
        </span>
      ),
    },
    {
      label: "UID",
      accessor: "uid",
      render: (val, row) => (
        <span className="channel_uid" title={val || row.uid}>
          {val || row.uid || "N/A"}
        </span>
      ),
    },
    {
      label: "Logo",
      accessor: "logo",
      render: (val, row) => {
        const logoUrl = val || row.logo;
        return (
          <div className="channel_logo">
            {logoUrl ? (
              <img
                src={
                  logoUrl.startsWith("http")
                    ? logoUrl
                    : `${process.env.REACT_APP_API_BASE_URL}/storage/${logoUrl}`
                }
                alt="Channel Logo"
                className="channel_logo_image"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "block";
                }}
              />
            ) : null}
            <div
              className="channel_logo_placeholder"
              style={{ display: logoUrl ? "none" : "block" }}
            >
              <span>No Logo</span>
            </div>
          </div>
        );
      },
    },
    {
      label: "Status",
      accessor: "status",
      render: (val, row) => {
        const statusValue = val || row.status || "Not Connected";
        const statusKey = statusValue
          .toLowerCase()
          .replace(/\s+/g, "_")
          .replace(/[^a-z0-9_]/g, "");
        return (
          <span className={`status_badge status_badge--${statusKey}`}>
            {statusValue}
          </span>
        );
      },
    },
    {
      label: "Active",
      accessor: "active",
      render: (val, row) => {
        const isActive = val !== undefined ? val : row.active;
        return (
          <div className="active_checkbox_wrapper">
            <input
              type="checkbox"
              className="form-check-input"
              checked={isActive}
              onChange={() => handleToggleActive(row)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        );
      },
    },
    {
      label: "Actions",
      accessor: "actions",
      render: (val, row) => (
        <div className="action_cell">
          <RippleButton
            className="edit_button"
            onClick={() => handleEditChannel(row)}
            icon={<Edit size={16} />}
            iconPosition="left"
          >
            Edit
          </RippleButton>
        </div>
      ),
    },
  ];

  return (
    <>
      <Helmet>
        <title>Channel Setup | BuildMart</title>
      </Helmet>
      <div className="shipment_section">
        <div className="page_header">
          <h1>Channel Setup</h1>
          <RippleButton onClick={handleAddChannel} variant="primary">
            Add Channel
          </RippleButton>
        </div>
        <div className="products_container">
          <DataTable
            columns={channelColumns}
            data={channels.map((channel, index) => ({
              ...channel,
              id: channel.id || channel.uid || `channel-${index}`,
            }))}
            isLoading={isLoading}
            loadingText="Loading channels..."
            noDataMessage="No channels found. Click 'Add Channel' to create one."
            totalCount={
              paginationMeta?.total ||
              paginationMeta?.total_count ||
              channels.length
            }
            pagination={{
              rowsPerPage,
              totalRows:
                paginationMeta?.total ||
                paginationMeta?.total_count ||
                channels.length ||
                0,
              currentPage,
              onPageChange: setCurrentPage,
              onRowsPerPageChange: (val) => {
                setRowsPerPage(Number(val));
                setCurrentPage(1);
              },
              rowsPerPageOptions: [10, 20, 50, 100],
            }}
          />
        </div>
      </div>
    </>
  );
};

export default MerchantChannelSetup;
