import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Calendar,
  Clock,
  Video,
  MessageCircle,
  Search,
  Download,
  FileText,
  Play,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";
import Select from "react-select";

const VendorMySessions = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const upcomingSessions = [
    {
      id: 1,
      clientName: "Priya Sharma",
      clientInitials: "PS",
      sessionType: "Procurement Strategy Consultation",
      date: "Mon, 22 Jan",
      time: "10:00",
      status: "upcoming",
      duration: "60 min",
      price: "₹2,500",
    },
  ];

  const liveSessions = [
    {
      id: 2,
      clientName: "Amit Kumar",
      clientInitials: "AK",
      sessionType: "Quality Control Review",
      date: "Mon, 22 Jan",
      time: "14:30",
      status: "in-progress",
      duration: "60 min",
      price: "₹3,000",
    },
  ];

  const completedSessions = [
    {
      id: 3,
      clientName: "Sunita Patel",
      clientInitials: "SP",
      sessionType: "Cost Estimation Analysis",
      date: "Sat, 20 Jan",
      time: "15:00",
      status: "Completed",
      duration: "90 min",
      price: "₹4,500",
      notes:
        "Discussed material costs for residential project. Provided detailed breakdown.",
    },
    {
      id: 4,
      clientName: "Rajesh Kumar",
      clientInitials: "RK",
      sessionType: "Procurement Strategy Consultation",
      date: "Sat, 20 Jan",
      time: "10:00",
      status: "Completed",
      duration: "60 min",
      price: "₹2,500",
      notes: "Strategies for efficient procurement and cost management.",
    },
  ];

  const getAllSessions = () => {
    return [...upcomingSessions, ...liveSessions, ...completedSessions];
  };

  const getSessionsForTab = (tab) => {
    switch (tab) {
      case "All":
        return getAllSessions();
      case "Upcoming":
        return upcomingSessions;
      case "Live":
        return liveSessions;
      case "Completed":
        return completedSessions;
      default:
        return [];
    }
  };

  const getSessionCount = (tab) => {
    if (tab === "All") {
      return getAllSessions().length;
    }
    return getSessionsForTab(tab).length;
  };

  const tabItems = [
    { label: "All", count: getSessionCount("All") },
    { label: "Upcoming", count: getSessionCount("Upcoming") },
    { label: "Live", count: getSessionCount("Live") },
    { label: "Completed", count: getSessionCount("Completed") },
  ];

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
  };

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "upcoming", label: "Upcoming" },
    { value: "in-progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "scheduled", label: "Scheduled" },
  ];

  const typeOptions = [
    { value: "all", label: "All Types" },
    { value: "video", label: "Video Call" },
    { value: "audio", label: "Audio Call" },
    { value: "onsite", label: "On-site Visit" },
  ];

  // Filter sessions based on selected filters
  const filterSessions = (sessions) => {
    return sessions.filter((session) => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesClient = session.clientName.toLowerCase().includes(query);
        const matchesService = session.sessionType
          .toLowerCase()
          .includes(query);
        if (!matchesClient && !matchesService) {
          return false;
        }
      }

      // Status filter
      if (selectedStatus && selectedStatus.value !== "all") {
        if (session.status.toLowerCase() !== selectedStatus.value) {
          return false;
        }
      }

      // Type filter
      if (selectedType && selectedType.value !== "all") {
      }

      return true;
    });
  };

  // Get filtered sessions for each tab
  const getFilteredSessions = (tab) => {
    const sessions = getSessionsForTab(tab);
    return filterSessions(sessions);
  };

  const renderSessionCard = (session) => (
    <div key={session.id} className="session_card">
      <div className="session_header_section">
        <div className="client_info">
          <div className="client_avatar">
            <div className="avatar_initials">{session.clientInitials}</div>
          </div>
          <div className="client_details">
            <h3 className="client_name">{session.clientName}</h3>
            <p className="session_type">{session.sessionType}</p>
          </div>
        </div>
        <div className="session_price_section">
          <div
            className={`status_badge status_badge--${session.status.toLowerCase()}`}
          >
            {session.status}
          </div>
          <div className="session_price">{session.price}</div>
        </div>
      </div>

      <div className="session_details_row">
        <div className="detail_item">
          <Calendar size={16} />
          <span>{session.date}</span>
        </div>
        <div className="detail_item">
          <Clock size={16} />
          <span>{session.time}</span>
        </div>
        <div className="detail_item">
          <Video size={16} />
          <span>{session.duration}</span>
        </div>
      </div>

      {session.notes && (
        <div className="session_notes_section">
          <div className="session_notes_header">
            <FileText size={14} />
            <strong>Session Notes:</strong>
          </div>
          <p className="notes_text">{session.notes}</p>
        </div>
      )}

      <div className="session_actions">
        {session.status === "upcoming" && (
          <RippleButton className="join_button" variant="primary">
            <Video size={16} />
            Join Session
          </RippleButton>
        )}
        {session.status === "in-progress" && (
          <RippleButton className="join_button" variant="primary">
            <Play size={16} />
            Join Now
          </RippleButton>
        )}
        {session.status === "Completed" && (
          <RippleButton className="download_button" variant="outline">
            <Download size={16} />
            Download Recording
          </RippleButton>
        )}
        <RippleButton className="message_button" variant="outline">
          <MessageCircle size={16} />
          Message
        </RippleButton>
        {session.status === "Completed" && (
          <RippleButton className="notes_button" variant="outline">
            <FileText size={16} />
            View Notes
          </RippleButton>
        )}
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>My Sessions | BuildMart</title>
      </Helmet>
      <div className="vendor_my_sessions_card">
        <div className="page_header">
          <h1>My Sessions</h1>
        </div>

        {/* Filters Section */}
        <div className="filters_section">
          <div className="search_container">
            <Search size={18} className="search_icon" />
            <input
              type="text"
              className="search_input"
              placeholder="Search sessions by client or service..."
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

        <div className="session_tabs">
          <div className="setting_scroll">
            <ul className="nav nav-pills mb-3" role="tablist">
              {tabItems.map(({ label, count }) => {
                const id = label.toLowerCase();
                return (
                  <li className="nav-item" role="presentation" key={label}>
                    <RippleButton
                      className={`nav-link ${
                        activeTab === label ? "active" : ""
                      }`}
                      onClick={() => handleTabChange(label)}
                      id={`pills-${id}-tab`}
                      data-bs-toggle="pill"
                      data-bs-target={`#pills-${id}`}
                      type="button"
                      role="tab"
                      aria-controls={`pills-${id}`}
                      aria-selected={activeTab === label}
                    >
                      {label}
                      <span className="tab_count">{count}</span>
                    </RippleButton>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="tab_content" id="pills-tabContent">
            {/* All Tab */}
            <div
              className={`tab-pane fade ${
                activeTab === "All" ? "show active" : ""
              }`}
              id="pills-all"
              role="tabpanel"
              aria-labelledby="pills-all-tab"
            >
              {getFilteredSessions("All").length > 0 ? (
                <div className="session_cards_container">
                  {getFilteredSessions("All").map((session) =>
                    renderSessionCard(session)
                  )}
                </div>
              ) : (
                <div className="no_sessions_state">
                  <Calendar size={48} />
                  <h3>No sessions</h3>
                  <p>You don't have any sessions yet.</p>
                </div>
              )}
            </div>

            {/* Upcoming Tab */}
            <div
              className={`tab-pane fade ${
                activeTab === "Upcoming" ? "show active" : ""
              }`}
              id="pills-upcoming"
              role="tabpanel"
              aria-labelledby="pills-upcoming-tab"
            >
              {getFilteredSessions("Upcoming").length > 0 ? (
                <div className="session_cards_container">
                  {getFilteredSessions("Upcoming").map((session) =>
                    renderSessionCard(session)
                  )}
                </div>
              ) : (
                <div className="no_sessions_state">
                  <Calendar size={48} />
                  <h3>No upcoming sessions</h3>
                  <p>You don't have any upcoming sessions.</p>
                </div>
              )}
            </div>

            {/* Live Tab */}
            <div
              className={`tab-pane fade ${
                activeTab === "Live" ? "show active" : ""
              }`}
              id="pills-live"
              role="tabpanel"
              aria-labelledby="pills-live-tab"
            >
              {getFilteredSessions("Live").length > 0 ? (
                <div className="session_cards_container">
                  {getFilteredSessions("Live").map((session) =>
                    renderSessionCard(session)
                  )}
                </div>
              ) : (
                <div className="no_sessions_state">
                  <Calendar size={48} />
                  <h3>No live sessions</h3>
                  <p>You don't have any live sessions at the moment.</p>
                </div>
              )}
            </div>

            {/* Completed Tab */}
            <div
              className={`tab-pane fade ${
                activeTab === "Completed" ? "show active" : ""
              }`}
              id="pills-completed"
              role="tabpanel"
              aria-labelledby="pills-completed-tab"
            >
              {getFilteredSessions("Completed").length > 0 ? (
                <div className="session_cards_container">
                  {getFilteredSessions("Completed").map((session) =>
                    renderSessionCard(session)
                  )}
                </div>
              ) : (
                <div className="no_sessions_state">
                  <Calendar size={48} />
                  <h3>No completed sessions</h3>
                  <p>Your completed sessions will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorMySessions;
