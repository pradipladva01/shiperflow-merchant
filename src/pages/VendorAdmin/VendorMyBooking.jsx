import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Calendar,
  Clock,
  Video,
  MessageCircle,
  MoreVertical,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";

const VendorMyBooking = () => {
  const [activeTab, setActiveTab] = useState("Upcoming");

  const upcomingBookings = [
    {
      id: 1,
      clientName: "Rajesh Kumar",
      clientInitials: "RK",
      consultationType: "Procurement Strategy Consultation",
      date: "Sat, 20 Jan",
      time: "10:00 - 11:00",
      sessionType: "Video Call",
      notes:
        "Need help with cement procurement for 50-unit residential project",
      price: "₹2,500",
      status: "Confirmed",
      avatar: "",
    },
    {
      id: 2,
      clientName: "Dr. Anita Singh",
      clientInitials: "DAS",
      consultationType: "Structural Review & Analysis",
      date: "Mon, 22 Jan",
      time: "14:00 - 15:30",
      sessionType: "Video Call",
      notes: "Structural review for 15-story commercial building",
      price: "₹4,500",
      status: "Pending",
      avatar: "",
    },
  ];

  const completedBookings = [];
  const cancelledBookings = [];

  const getBookingsForTab = (tab) => {
    switch (tab) {
      case "Upcoming":
        return upcomingBookings;
      case "Completed":
        return completedBookings;
      case "Cancelled":
        return cancelledBookings;
      default:
        return [];
    }
  };

  const getBookingCount = (tab) => {
    return getBookingsForTab(tab).length;
  };

  const tabItems = [
    { label: "Upcoming", count: getBookingCount("Upcoming") },
    { label: "Completed", count: getBookingCount("Completed") },
    { label: "Cancelled", count: getBookingCount("Cancelled") },
  ];

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
  };
  return (
    <>
      <Helmet>
        <title>My Bookings | BuildMart</title>
      </Helmet>
      <div className="vendor_my_bookings_card">
        <div className="page_header">
          <div className="header_title_section">
            <h1>My Bookings</h1>
          </div>
          <RippleButton className="book_new_button" variant="primary">
            <Calendar size={16} />
            Book New Session
          </RippleButton>
        </div>
        <div className="booking_tabs">
          <div className="setting_scroll">
            <ul className="nav nav-pills mb-3" role="tablist">
              {tabItems.map(({ label, icon, count }) => {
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
                      {icon}
                      {label}
                      <span className="tab_count">{count}</span>
                    </RippleButton>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="tab_content" id="pills-tabContent">
            {/* Upcoming Tab */}
            <div
              className={`tab-pane fade ${
                activeTab === "Upcoming" ? "show active" : ""
              }`}
              id="pills-upcoming"
              role="tabpanel"
              aria-labelledby="pills-upcoming-tab"
            >
              {getBookingCount("Upcoming") > 0 ? (
                <div className="booking_cards_container">
                  {upcomingBookings.map((booking) => (
                    <div key={booking.id} className="booking_card">
                      <div
                        className={`status_badge status_badge--${booking.status.toLowerCase()}`}
                      >
                        {booking.status}
                      </div>
                      <div className="booking_card_content">
                        <div className="client_avatar">
                          {booking.avatar ? (
                            <img
                              src={booking.avatar}
                              alt={booking.clientName}
                            />
                          ) : (
                            <div className="avatar_initials">
                              {booking.clientInitials}
                            </div>
                          )}
                        </div>

                        {/* Client Name & Consultation Type */}
                        <div className="booking_info">
                          <h3 className="client_name">{booking.clientName}</h3>
                          <p className="consultation_type">
                            {booking.consultationType}
                          </p>

                          {/* Details Row */}
                          <div className="booking_details">
                            <div className="detail_item">
                              <Calendar size={16} />
                              <span>{booking.date}</span>
                            </div>
                            <div className="detail_item">
                              <Clock size={16} />
                              <span>{booking.time}</span>
                            </div>
                            <div className="detail_item">
                              <Video size={16} />
                              <span>{booking.sessionType}</span>
                            </div>
                          </div>

                          {/* Notes */}
                          <div className="booking_notes">
                            <strong>Notes:</strong> {booking.notes}
                          </div>

                          {/* Price */}
                          <div className="booking_price">{booking.price}</div>
                        </div>
                      </div>
                      {/* Action Buttons */}
                      <div className="booking_actions">
                        <RippleButton
                          className="message_button"
                          variant="outline"
                          size="medium"
                        >
                          <MessageCircle size={16} />
                          Message
                        </RippleButton>
                        {booking.status === "Confirmed" && (
                          <RippleButton
                            className="join_button"
                            variant="primary"
                            size="medium"
                          >
                            <Video size={16} />
                            Join Session
                          </RippleButton>
                        )}
                        <RippleButton
                          className="more_options_button"
                          variant="outline"
                          size="medium"
                        >
                          <MoreVertical size={20} />
                        </RippleButton>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no_bookings_state">
                  <Calendar size={48} />
                  <h3>No upcoming bookings</h3>
                  <p>You don't have any upcoming bookings at the moment.</p>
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
              {getBookingCount("Completed") > 0 ? (
                <div className="booking_cards_container">
                  {completedBookings.map((booking) => (
                    <div key={booking.id} className="booking_card">
                      <div
                        className={`status_badge status_badge--${booking.status.toLowerCase()}`}
                      >
                        {booking.status}
                      </div>
                      <div className="booking_card_content">
                        <div className="client_avatar">
                          {booking.avatar ? (
                            <img
                              src={booking.avatar}
                              alt={booking.clientName}
                            />
                          ) : (
                            <div className="avatar_initials">
                              {booking.clientInitials}
                            </div>
                          )}
                        </div>

                        <div className="booking_info">
                          <h3 className="client_name">{booking.clientName}</h3>
                          <p className="consultation_type">
                            {booking.consultationType}
                          </p>

                          <div className="booking_details">
                            <div className="detail_item">
                              <Calendar size={16} />
                              <span>{booking.date}</span>
                            </div>
                            <div className="detail_item">
                              <Clock size={16} />
                              <span>{booking.time}</span>
                            </div>
                            <div className="detail_item">
                              <Video size={16} />
                              <span>{booking.sessionType}</span>
                            </div>
                          </div>

                          <div className="booking_notes">
                            <strong>Notes:</strong> {booking.notes}
                          </div>

                          <div className="booking_price">{booking.price}</div>
                        </div>
                      </div>
                      <div className="booking_actions">
                        <RippleButton
                          className="message_button"
                          variant="outline"
                          size="medium"
                        >
                          <MessageCircle size={16} />
                          Message
                        </RippleButton>
                        <RippleButton
                          className="more_options_button"
                          variant="outline"
                          size="medium"
                        >
                          <MoreVertical size={20} />
                        </RippleButton>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no_bookings_state">
                  <Calendar size={48} />
                  <h3>No completed sessions</h3>
                  <p>Your completed consultations will appear here.</p>
                </div>
              )}
            </div>

            {/* Cancelled Tab */}
            <div
              className={`tab-pane fade ${
                activeTab === "Cancelled" ? "show active" : ""
              }`}
              id="pills-cancelled"
              role="tabpanel"
              aria-labelledby="pills-cancelled-tab"
            >
              {getBookingCount("Cancelled") > 0 ? (
                <div className="booking_cards_container">
                  {cancelledBookings.map((booking) => (
                    <div key={booking.id} className="booking_card">
                      <div
                        className={`status_badge status_badge--${booking.status.toLowerCase()}`}
                      >
                        {booking.status}
                      </div>
                      <div className="booking_card_content">
                        <div className="client_avatar">
                          {booking.avatar ? (
                            <img
                              src={booking.avatar}
                              alt={booking.clientName}
                            />
                          ) : (
                            <div className="avatar_initials">
                              {booking.clientInitials}
                            </div>
                          )}
                        </div>

                        <div className="booking_info">
                          <h3 className="client_name">{booking.clientName}</h3>
                          <p className="consultation_type">
                            {booking.consultationType}
                          </p>

                          <div className="booking_details">
                            <div className="detail_item">
                              <Calendar size={16} />
                              <span>{booking.date}</span>
                            </div>
                            <div className="detail_item">
                              <Clock size={16} />
                              <span>{booking.time}</span>
                            </div>
                            <div className="detail_item">
                              <Video size={16} />
                              <span>{booking.sessionType}</span>
                            </div>
                          </div>

                          <div className="booking_notes">
                            <strong>Notes:</strong> {booking.notes}
                          </div>

                          <div className="booking_price">{booking.price}</div>
                        </div>
                      </div>
                      <div className="booking_actions">
                        <RippleButton
                          className="message_button"
                          variant="outline"
                          size="medium"
                        >
                          <MessageCircle size={16} />
                          Message
                        </RippleButton>
                        <RippleButton
                          className="more_options_button"
                          variant="outline"
                          size="medium"
                        >
                          <MoreVertical size={20} />
                        </RippleButton>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no_bookings_state">
                  <Calendar size={48} />
                  <h3>No cancelled bookings</h3>
                  <p>Your cancelled consultations will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorMyBooking;
