import React, { useState } from "react";
import RippleButton from "../../../components/RippleButton";
import Input from "../../../components/Input";
import Select from "react-select";
import CustomModal from "../../../components/CustomModal";
import { X } from "lucide-react";

const SupportTickets = ({ formik }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const categoryOptions = [
    { value: "order_issue", label: "Order Issue" },
    { value: "payment_issue", label: "Payment Issue" },
    { value: "technical_issue", label: "Technical Issue" },
    { value: "account_issue", label: "Account Issue" },
    { value: "other", label: "Other" },
  ];

  const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
  ];

  const handleCreateTicket = () => {
    setShowCreateModal(true);
  };

  const handleSubmitTicket = (ticketData) => {
    const newTicket = {
      id: Date.now(),
      ...ticketData,
      status: "open",
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: 1,
          sender: "user",
          message: ticketData.description,
          timestamp: new Date().toISOString(),
        },
      ],
    };

    formik.setFieldValue("tickets", [...formik.values.tickets, newTicket]);
    setShowCreateModal(false);
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setShowViewModal(true);
  };

  const handleCloseTicket = (ticketId) => {
    const updatedTickets = formik.values.tickets.map((ticket) =>
      ticket.id === ticketId ? { ...ticket, status: "closed" } : ticket
    );
    formik.setFieldValue("tickets", updatedTickets);
    setShowToast(true);
    setToastMessage("Ticket closed successfully");
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSendReply = (ticketId, message) => {
    const updatedTickets = formik.values.tickets.map((ticket) => {
      if (ticket.id === ticketId) {
        const newMessage = {
          id: ticket.messages ? ticket.messages.length + 1 : 1,
          sender: "user",
          message: message,
          timestamp: new Date().toISOString(),
        };
        return {
          ...ticket,
          messages: [...(ticket.messages || []), newMessage],
          lastUpdated: new Date().toISOString(),
        };
      }
      return ticket;
    });
    formik.setFieldValue("tickets", updatedTickets);
  };

  return (
    <div className="support_tickets">
      <div className="settings_content">
        {formik.values.tickets.length === 0 ? (
          <div className="empty_state">
            <div className="empty_icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h3>No support tickets yet</h3>
            <p>
              Need help with orders, payments, or other issues? Create your
              first support ticket and our team will assist you.
            </p>
            <RippleButton
              variant="primary"
              onClick={handleCreateTicket}
              className="create_ticket_btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Create Your First Ticket
            </RippleButton>
          </div>
        ) : (
          <div className="tickets_list">
            <div className="tickets_header">
              <h3>Your Support Tickets ({formik.values.tickets.length})</h3>
              <RippleButton
                variant="outline"
                onClick={handleCreateTicket}
                className="create_ticket_btn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5v14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5 12h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Create Ticket
              </RippleButton>
            </div>

            <div className="tickets_table">
              <div className="table_header">
                <div className="table_cell">Ticket ID</div>
                <div className="table_cell">Subject</div>
                <div className="table_cell">Category</div>
                <div className="table_cell">Priority</div>
                <div className="table_cell">Status</div>
                <div className="table_cell">Last Updated</div>
                <div className="table_cell">Actions</div>
              </div>

              {formik.values.tickets.map((ticket) => (
                <div key={ticket.id} className="table_row">
                  <div className="table_cell">
                    <span className="ticket_id">#{ticket.id}</span>
                  </div>
                  <div className="table_cell">
                    <div className="ticket_subject">{ticket.subject}</div>
                  </div>
                  <div className="table_cell">
                    <span className="category_badge">
                      {
                        categoryOptions.find(
                          (opt) => opt.value === ticket.category
                        )?.label
                      }
                    </span>
                  </div>
                  <div className="table_cell">
                    <span className={`priority_badge ${ticket.priority}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <div className="table_cell">
                    <span className={`status_badge ${ticket.status}`}>
                      {ticket.status}
                    </span>
                  </div>
                  <div className="table_cell">
                    {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <div className="table_cell">
                    <div className="action_buttons">
                      <RippleButton
                        variant="outline"
                        className="download_btn"
                        size="small"
                        onClick={() => handleViewTicket(ticket)}
                      >
                        View
                      </RippleButton>
                      {ticket.status !== "closed" && (
                        <RippleButton
                          variant="outline"
                          className="download_btn"
                          size="small"
                          onClick={() => handleCloseTicket(ticket.id)}
                        >
                          Close
                        </RippleButton>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      <CreateTicketModal
        isOpen={showCreateModal}
        onSave={handleSubmitTicket}
        onClose={() => setShowCreateModal(false)}
        categoryOptions={categoryOptions}
        priorityOptions={priorityOptions}
      />

      {/* View Ticket Modal */}
      <ViewTicketModal
        isOpen={showViewModal && selectedTicket}
        ticket={selectedTicket}
        onClose={() => setShowViewModal(false)}
        onSendReply={handleSendReply}
        onCloseTicket={handleCloseTicket}
        categoryOptions={categoryOptions}
        priorityOptions={priorityOptions}
      />

      {/* Toast Notification */}
      {showToast && (
        <div className="toast_notification">
          <div className="toast_content">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 12l2 2 4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
};

// View Ticket Modal Component
const ViewTicketModal = ({
  isOpen,
  ticket,
  onClose,
  onSendReply,
  onCloseTicket,
  categoryOptions,
  priorityOptions,
}) => {
  const [replyMessage, setReplyMessage] = useState("");

  const handleSendReply = (e) => {
    e.preventDefault();
    if (replyMessage.trim()) {
      onSendReply(ticket.id, replyMessage);
      setReplyMessage("");
    }
  };

  const getCategoryLabel = (categoryValue) => {
    return (
      categoryOptions.find((opt) => opt.value === categoryValue)?.label ||
      categoryValue
    );
  };

  const getPriorityLabel = (priorityValue) => {
    return (
      priorityOptions.find((opt) => opt.value === priorityValue)?.label ||
      priorityValue
    );
  };

  if (!ticket) return null;

  const actions =
    ticket.status !== "closed"
      ? [
          {
            variant: "outline",
            onClick: () => onCloseTicket(ticket.id),
            children: "Close Ticket",
            className: "close_ticket_btn",
          },
        ]
      : null;

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Ticket #${ticket.id}`}
      size="large"
      actions={actions}
      showFooter={ticket.status !== "closed"}
      className="view_ticket_modal"
    >
      <div className="ticket_details">
        <div className="ticket_meta">
          <div className="meta_item">
            <label>Subject:</label>
            <span>{ticket.subject}</span>
          </div>
          <div className="meta_item">
            <label>Category:</label>
            <span>{getCategoryLabel(ticket.category)}</span>
          </div>
          <div className="meta_item">
            <label>Priority:</label>
            <span className={`priority_badge ${ticket.priority}`}>
              {getPriorityLabel(ticket.priority)}
            </span>
          </div>
          <div className="meta_item">
            <label>Status:</label>
            <span className={`status_badge ${ticket.status}`}>
              {ticket.status}
            </span>
          </div>
          <div className="meta_item">
            <label>Created:</label>
            <span>
              {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>

        <div className="ticket_conversation">
          <h4>Conversation</h4>
          <div className="messages_container">
            {ticket.messages && ticket.messages.length > 0 ? (
              ticket.messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${
                    message.sender === "user"
                      ? "user_message"
                      : "support_message"
                  }`}
                >
                  <div className="message_header">
                    <span className="sender">
                      {message.sender === "user" ? "You" : "Support Team"}
                    </span>
                    <span className="timestamp">
                      {new Date(message.timestamp).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="message_content">{message.message}</div>
                </div>
              ))
            ) : (
              <div className="no_messages">No messages yet</div>
            )}
          </div>

          {ticket.status !== "closed" && (
            <form onSubmit={handleSendReply} className="reply_form">
              <div className="form_group">
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Type your reply..."
                  className="reply_textarea"
                  rows={3}
                  required
                />
              </div>
              <div className="reply_actions">
                <RippleButton type="submit" variant="primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M22 2L11 13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M22 2L15 22L11 13L2 9L22 2Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Send Reply
                </RippleButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </CustomModal>
  );
};

// Create Ticket Modal Component
const CreateTicketModal = ({
  isOpen,
  onSave,
  onClose,
  categoryOptions,
  priorityOptions,
}) => {
  const [formData, setFormData] = useState({
    subject: "",
    category: "",
    priority: "medium",
    description: "",
    attachments: [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (files) => {
    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...files],
    }));
  };

  const actions = [
    {
      variant: "outline",
      onClick: onClose,
      children: "Cancel",
    },
    {
      variant: "primary",
      onClick: handleSubmit,
      children: "Create Ticket",
    },
  ];

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Support Ticket"
      size="large"
      actions={actions}
      showFooter={true}
      className="create_ticket_modal"
    >
      <form onSubmit={handleSubmit} className="modal_form">
        <div className="form_group mb-3">
          <Input
            label="Subject"
            size="large"
            name="subject"
            value={formData.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
            placeholder="Brief description of your issue"
            required
          />
        </div>

        <div className="form_grid mb-3">
          <div className="form_group">
            <label className="input-label">
              Category <span className="input-required">*</span>
            </label>
            <Select
              label="Category"
              size="large"
              name="category"
              value={categoryOptions.find(
                (option) => option.value === formData.category
              )}
              className="option_select"
              onChange={(option) => handleChange("category", option.value)}
              placeholder="Select category"
              options={categoryOptions}
              required
            />
          </div>

          <div className="form_group">
            <label className="input-label">
              Priority <span className="input-required">*</span>
            </label>
            <Select
              label="Priority"
              name="priority"
              value={priorityOptions.find(
                (option) => option.value === formData.priority
              )}
              onChange={(option) => handleChange("priority", option.value)}
              placeholder="Select priority"
              options={priorityOptions}
              className="option_select"
            />
          </div>
        </div>

        <div className="form_group">
          <label className="form_label">Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Provide detailed information about your issue..."
            className="form_textarea"
            rows={6}
            maxLength={500}
            required
          />
          <div className="character_count">
            {500 - (formData.description?.length || 0)} characters remaining
          </div>
        </div>

        <div className="form_group">
          <label className="form_label">Attachments (Optional)</label>
          <div className="file_upload_area">
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,application/pdf"
              onChange={(e) => handleFileUpload(Array.from(e.target.files))}
              className="file_input"
              id="attachments"
            />
            <label htmlFor="attachments" className="file_upload_label">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66L9.64 16.2a2 2 0 0 1-2.83-2.83l8.49-8.49"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Attach Files
            </label>
            <p className="file_hint">JPG, PNG, PDF (max 2MB each)</p>
          </div>
        </div>
      </form>
    </CustomModal>
  );
};

export default SupportTickets;
