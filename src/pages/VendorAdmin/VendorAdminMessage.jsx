import React, { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import Select from "react-select";
import {
  Search,
  Filter,
  MessageCircle,
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Star,
  Archive,
  Trash2,
  Check,
  CheckCheck,
  Bell,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";
import CustomModal from "../../components/CustomModal";

const VendorAdminMessage = () => {
  // State for messages
  const [messages, setMessages] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [showConversationSettings, setShowConversationSettings] =
    useState(false);
  const textareaRef = useRef(null);

  // Modal states
  const [modalRecipient, setModalRecipient] = useState(null);
  const [modalSubject, setModalSubject] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  // Filter states
  const [filters, setFilters] = useState({
    status: [],
    type: [],
    priority: [],
    dateRange: null,
  });

  // Sample data - replace with API calls
  useEffect(() => {
    const sampleMessages = [
      {
        id: 1,
        conversationId: "conv_1",
        sender: {
          id: "user_1",
          name: "Rajesh Kumar",
          avatar: "",
          role: "Construction Expert",
          status: "online",
          lastSeen: "2 minutes ago",
        },
        recipient: {
          id: "vendor_1",
          name: "BuildMart Vendor",
          avatar: "",
          role: "Vendor",
          status: "online",
        },
        lastMessage: {
          text: "Hi, I need help with my construction project planning. Can you assist me?",
          timestamp: "2024-01-15T10:30:00Z",
          type: "text",
          isRead: true,
        },
        unreadCount: 0,
        priority: "normal",
        type: "consultation",
        status: "active",
        createdAt: "2024-01-15T09:00:00Z",
        updatedAt: "2024-01-15T10:30:00Z",
        messages: [
          {
            id: "msg_1",
            senderId: "user_1",
            text: "Hi, I need help with my construction project planning. Can you assist me?",
            timestamp: "2024-01-15T10:30:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
          {
            id: "msg_2",
            senderId: "vendor_1",
            text: "Hello! I'd be happy to help you with your construction project planning. What type of project are you working on?",
            timestamp: "2024-01-15T10:32:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
          {
            id: "msg_3",
            senderId: "user_1",
            text: "It's a residential building project in Mumbai. I need guidance on cost estimation and timeline planning.",
            timestamp: "2024-01-15T10:35:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
        ],
      },
      {
        id: 2,
        conversationId: "conv_2",
        sender: {
          id: "user_2",
          name: "Priya Sharma",
          avatar: "",
          role: "Project Manager",
          status: "offline",
          lastSeen: "1 hour ago",
        },
        recipient: {
          id: "vendor_1",
          name: "BuildMart Vendor",
          avatar: "",
          role: "Vendor",
          status: "online",
        },
        lastMessage: {
          text: "Thank you for the detailed proposal. I'll review it and get back to you.",
          timestamp: "2024-01-15T09:45:00Z",
          type: "text",
          isRead: false,
        },
        unreadCount: 2,
        priority: "high",
        type: "project",
        status: "active",
        createdAt: "2024-01-14T14:00:00Z",
        updatedAt: "2024-01-15T09:45:00Z",
        messages: [
          {
            id: "msg_4",
            senderId: "user_2",
            text: "I'm looking for a vendor for our commercial construction project.",
            timestamp: "2024-01-14T14:00:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
          {
            id: "msg_5",
            senderId: "vendor_1",
            text: "I can help you with that. What are the project specifications?",
            timestamp: "2024-01-14T14:05:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
          {
            id: "msg_6",
            senderId: "user_2",
            text: "Thank you for the detailed proposal. I'll review it and get back to you.",
            timestamp: "2024-01-15T09:45:00Z",
            type: "text",
            isRead: false,
            attachments: [],
          },
        ],
      },
      {
        id: 3,
        conversationId: "conv_3",
        sender: {
          id: "user_3",
          name: "Amit Patel",
          avatar: "",
          role: "Architect",
          status: "online",
          lastSeen: "5 minutes ago",
        },
        recipient: {
          id: "vendor_1",
          name: "BuildMart Vendor",
          avatar: "",
          role: "Vendor",
          status: "online",
        },
        lastMessage: {
          text: "Can we schedule a site visit for next week?",
          timestamp: "2024-01-15T08:20:00Z",
          type: "text",
          isRead: true,
        },
        unreadCount: 0,
        priority: "normal",
        type: "site_visit",
        status: "active",
        createdAt: "2024-01-13T16:30:00Z",
        updatedAt: "2024-01-15T08:20:00Z",
        messages: [
          {
            id: "msg_7",
            senderId: "user_3",
            text: "Can we schedule a site visit for next week?",
            timestamp: "2024-01-15T08:20:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
        ],
      },
      {
        id: 4,
        conversationId: "conv_4",
        sender: {
          id: "user_4",
          name: "Sneha Gupta",
          avatar: "",
          role: "Engineer",
          status: "offline",
          lastSeen: "2 hours ago",
        },
        recipient: {
          id: "vendor_1",
          name: "BuildMart Vendor",
          avatar: "",
          role: "Vendor",
          status: "online",
        },
        lastMessage: {
          text: "The project is completed successfully. Thank you for your excellent work!",
          timestamp: "2024-01-14T18:00:00Z",
          type: "text",
          isRead: true,
        },
        unreadCount: 0,
        priority: "low",
        type: "project",
        status: "completed",
        createdAt: "2024-01-10T10:00:00Z",
        updatedAt: "2024-01-14T18:00:00Z",
        messages: [
          {
            id: "msg_8",
            senderId: "user_4",
            text: "The project is completed successfully. Thank you for your excellent work!",
            timestamp: "2024-01-14T18:00:00Z",
            type: "text",
            isRead: true,
            attachments: [],
          },
        ],
      },
    ];

    setMessages(sampleMessages);
    setSelectedConversation(sampleMessages[0]);
  }, []);

  // Focus textarea when conversation changes
  useEffect(() => {
    if (selectedConversation && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [selectedConversation]);

  // Filter options
  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "archived", label: "Archived" },
    { value: "completed", label: "Completed" },
  ];

  const typeOptions = [
    { value: "consultation", label: "Consultation" },
    { value: "project", label: "Project" },
    { value: "site_visit", label: "Site Visit" },
    { value: "support", label: "Support" },
  ];

  const priorityOptions = [
    { value: "high", label: "High Priority" },
    { value: "normal", label: "Normal Priority" },
    { value: "low", label: "Low Priority" },
  ];

  // Filtered conversations
  const filteredConversations = messages.filter((conversation) => {
    const matchesSearch = conversation.sender.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      filters.status.length === 0 ||
      filters.status.some((status) => status.value === conversation.status);
    const matchesType =
      filters.type.length === 0 ||
      filters.type.some((type) => type.value === conversation.type);
    const matchesPriority =
      filters.priority.length === 0 ||
      filters.priority.some(
        (priority) => priority.value === conversation.priority
      );

    return matchesSearch && matchesStatus && matchesType && matchesPriority;
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const message = {
      id: `msg_${Date.now()}`,
      senderId: "vendor_1",
      text: newMessage,
      timestamp: new Date().toISOString(),
      type: "text",
      isRead: false,
      attachments: [],
    };

    // Update the conversation with new message
    const updatedConversations = messages.map((conv) => {
      if (conv.conversationId === selectedConversation.conversationId) {
        return {
          ...conv,
          messages: [...conv.messages, message],
          lastMessage: {
            text: newMessage,
            timestamp: message.timestamp,
            type: "text",
            isRead: false,
          },
          updatedAt: message.timestamp,
        };
      }
      return conv;
    });

    setMessages(updatedConversations);
    setSelectedConversation(
      updatedConversations.find(
        (conv) => conv.conversationId === selectedConversation.conversationId
      )
    );
    setNewMessage("");

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTextareaChange = (e) => {
    setNewMessage(e.target.value);
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
  };

  const handleCloseNewMessageModal = () => {
    setShowNewMessageModal(false);
    setModalRecipient(null);
    setModalSubject("");
    setModalMessage("");
  };

  const handleSendNewMessage = () => {
    if (!modalRecipient || !modalSubject.trim() || !modalMessage.trim()) {
      alert("Please fill in all fields");
      return;
    }

    // Close modal and reset form
    handleCloseNewMessageModal();
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 168) {
      return date.toLocaleDateString("en-US", { weekday: "short" });
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "#ef4444";
      case "normal":
        return "#f59e0b";
      case "low":
        return "#22c55e";
      default:
        return "#6b7280";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "online":
        return "#22c55e";
      case "offline":
        return "#6b7280";
      default:
        return "#6b7280";
    }
  };

  return (
    <>
      <Helmet>
        <title>Messages | BuildMart</title>
      </Helmet>
      <div className="vendor_admin_messages">
        <div className="page_header">
          <h1>Messages</h1>
          <div className="header_actions">
            <RippleButton
              className="new_message_button"
              variant="primary"
              onClick={() => setShowNewMessageModal(true)}
            >
              <MessageCircle size={16} />
              New Message
            </RippleButton>
          </div>
        </div>

        <div className="messages_container">
          {/* Sidebar */}
          <div className="messages_sidebar">
            <div className="sidebar_header">
              <div className="search_section">
                <div className="search_input_wrapper">
                  <Search size={16} className="search_icon" />
                  <Input
                    type="text"
                    placeholder="Search conversations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search_input"
                  />
                </div>
                <RippleButton
                  className={`filter_button ${showFilters ? "active" : ""}`}
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter size={16} />
                </RippleButton>
              </div>

              {showFilters && (
                <div className="filters_section">
                  <div className="filter_group" style={{ zIndex: 4 }}>
                    <label>Status</label>
                    <Select
                      className="option_select"
                      isMulti
                      options={statusOptions}
                      placeholder="Select status"
                      value={filters.status}
                      onChange={(selected) =>
                        setFilters({ ...filters, status: selected || [] })
                      }
                    />
                  </div>
                  <div className="filter_group" style={{ zIndex: 3 }}>
                    <label>Type</label>
                    <Select
                      className="option_select"
                      isMulti
                      options={typeOptions}
                      placeholder="Select type"
                      value={filters.type}
                      onChange={(selected) =>
                        setFilters({ ...filters, type: selected || [] })
                      }
                    />
                  </div>
                  <div className="filter_group" style={{ zIndex: 2 }}>
                    <label>Priority</label>
                    <Select
                      className="option_select"
                      isMulti
                      options={priorityOptions}
                      placeholder="Select priority"
                      value={filters.priority}
                      onChange={(selected) =>
                        setFilters({ ...filters, priority: selected || [] })
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="conversations_list">
              {filteredConversations.length === 0 ? (
                <div className="no_conversations">
                  <MessageCircle size={48} />
                  <h4>No conversations found</h4>
                  <p>Start a new conversation or adjust your filters</p>
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`conversation_item ${
                      selectedConversation?.conversationId ===
                      conversation.conversationId
                        ? "active"
                        : ""
                    }`}
                    onClick={() => setSelectedConversation(conversation)}
                  >
                    <div className="conversation_avatar">
                      <img
                        src={
                          conversation.sender.avatar ||
                          `data:image/svg+xml;base64,${btoa(`
                          <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                            <rect width="40" height="40" fill="#ED1C24"/>
                            <text x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="16" font-weight="bold">${conversation.sender.name.charAt(
                              0
                            )}</text>
                          </svg>
                        `)}`
                        }
                        alt={conversation.sender.name}
                      />
                      <div
                        className="status_indicator"
                        style={{
                          backgroundColor: getStatusColor(
                            conversation.sender.status
                          ),
                        }}
                      ></div>
                    </div>

                    <div className="conversation_content">
                      <div className="conversation_header">
                        <h4 className="conversation_name">
                          {conversation.sender.name}
                        </h4>
                        <div className="conversation_meta">
                          <span className="conversation_time">
                            {formatTime(conversation.lastMessage.timestamp)}
                          </span>
                          <div
                            className="priority_indicator"
                            style={{
                              backgroundColor: getPriorityColor(
                                conversation.priority
                              ),
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="conversation_preview">
                        <p className="last_message">
                          {conversation.lastMessage.text}
                        </p>
                        <div className="conversation_badges">
                          {conversation.unreadCount > 0 && (
                            <span className="unread_badge">
                              {conversation.unreadCount}
                            </span>
                          )}
                          <span className="conversation_type">
                            {conversation.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="messages_main">
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <div className="chat_header">
                  <div className="chat_user_info">
                    <div className="user_avatar">
                      <img
                        src={
                          selectedConversation.sender.avatar ||
                          `data:image/svg+xml;base64,${btoa(`
                          <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                            <rect width="40" height="40" fill="#ED1C24"/>
                            <text x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="16" font-weight="bold">${selectedConversation.sender.name.charAt(
                              0
                            )}</text>
                          </svg>
                        `)}`
                        }
                        alt={selectedConversation.sender.name}
                      />
                      <div
                        className="status_indicator"
                        style={{
                          backgroundColor: getStatusColor(
                            selectedConversation.sender.status
                          ),
                        }}
                      ></div>
                    </div>
                    <div className="user_details">
                      <h3>{selectedConversation.sender.name}</h3>
                      <p>{selectedConversation.sender.role}</p>
                      <span className="last_seen">
                        {selectedConversation.sender.status === "online"
                          ? "Online"
                          : `Last seen ${selectedConversation.sender.lastSeen}`}
                      </span>
                    </div>
                  </div>

                  <div className="chat_actions">
                    <RippleButton className="action_button" variant="outline">
                      <Phone size={16} />
                    </RippleButton>
                    <RippleButton className="action_button" variant="outline">
                      <Video size={16} />
                    </RippleButton>
                    <RippleButton className="action_button" variant="outline">
                      <Star size={16} />
                    </RippleButton>
                    <RippleButton
                      className="action_button"
                      variant="outline"
                      onClick={() => setShowConversationSettings(true)}
                    >
                      <MoreVertical size={16} />
                    </RippleButton>
                  </div>
                </div>

                {/* Messages */}
                <div className="messages_area">
                  <div className="messages_list">
                    {selectedConversation.messages.map((message, index) => {
                      const isOwnMessage = message.senderId === "vendor_1";
                      const prevMessage =
                        index > 0
                          ? selectedConversation.messages[index - 1]
                          : null;
                      const showAvatar =
                        !prevMessage ||
                        prevMessage.senderId !== message.senderId;

                      return (
                        <div
                          key={message.id}
                          className={`message_item ${
                            isOwnMessage ? "own" : "other"
                          }`}
                        >
                          {!isOwnMessage && showAvatar && (
                            <div className="message_avatar">
                              <img
                                src={
                                  selectedConversation.sender.avatar ||
                                  `data:image/svg+xml;base64,${btoa(`
                                  <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="32" height="32" fill="#ED1C24"/>
                                    <text x="16" y="20" text-anchor="middle" fill="white" font-family="Arial" font-size="12" font-weight="bold">${selectedConversation.sender.name.charAt(
                                      0
                                    )}</text>
                                  </svg>
                                `)}`
                                }
                                alt={selectedConversation.sender.name}
                              />
                            </div>
                          )}

                          <div className="message_content">
                            <div className="message_bubble">
                              <p>{message.text}</p>
                              <div className="message_meta">
                                <span className="message_time">
                                  {formatTime(message.timestamp)}
                                </span>
                                {isOwnMessage && (
                                  <div className="message_status">
                                    {message.isRead ? (
                                      <CheckCheck size={12} />
                                    ) : (
                                      <Check size={12} />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Message Input */}
                <div className="message_input_area">
                  <div
                    className="input_container"
                    onClick={() => textareaRef.current?.focus()}
                  >
                    <div className="input_actions">
                      <RippleButton
                        className="attachment_button"
                        variant="outline"
                      >
                        <Paperclip size={16} />
                      </RippleButton>
                      <RippleButton className="emoji_button" variant="outline">
                        <Smile size={16} />
                      </RippleButton>
                    </div>
                    <textarea
                      ref={textareaRef}
                      className="message_textarea"
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={handleTextareaChange}
                      onKeyPress={handleKeyPress}
                      rows={1}
                    />
                    <RippleButton
                      className="send_button"
                      variant="primary"
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                    >
                      <Send size={16} />
                    </RippleButton>
                  </div>
                </div>
              </>
            ) : (
              <div className="no_conversation_selected">
                <MessageCircle size={64} />
                <h3>Select a conversation</h3>
                <p>Choose a conversation from the sidebar to start messaging</p>
              </div>
            )}
          </div>
        </div>

        {/* New Message Modal */}
        <CustomModal
          isOpen={showNewMessageModal}
          onClose={handleCloseNewMessageModal}
          title="New Message"
          size="medium"
        >
          <div className="new_message_modal">
            <div className="form_group">
              <label>To</label>
              <Select
                className="option_select"
                options={[
                  {
                    value: "user_1",
                    label: "Rajesh Kumar - Construction Expert",
                  },
                  { value: "user_2", label: "Priya Sharma - Project Manager" },
                  { value: "user_3", label: "Amit Patel - Architect" },
                  { value: "user_4", label: "Sneha Gupta - Engineer" },
                ]}
                placeholder="Select recipient"
                isSearchable
                value={modalRecipient}
                onChange={(selected) => setModalRecipient(selected)}
              />
            </div>
            <div className="form_group">
              <label>Subject</label>
              <input
                type="text"
                placeholder="Enter subject"
                className="subject_input"
                value={modalSubject}
                onChange={(e) => setModalSubject(e.target.value)}
              />
            </div>
            <div className="form_group">
              <label>Message</label>
              <textarea
                className="message_textarea"
                placeholder="Type your message..."
                rows={4}
                value={modalMessage}
                onChange={(e) => setModalMessage(e.target.value)}
              />
            </div>
            <div className="modal_actions">
              <RippleButton
                className="cancel_button"
                variant="outline"
                onClick={handleCloseNewMessageModal}
              >
                Cancel
              </RippleButton>
              <RippleButton
                className="send_button"
                variant="primary"
                onClick={handleSendNewMessage}
              >
                Send Message
              </RippleButton>
            </div>
          </div>
        </CustomModal>

        {/* Conversation Settings Modal */}
        <CustomModal
          isOpen={showConversationSettings}
          onClose={() => setShowConversationSettings(false)}
          title="Conversation Settings"
          size="small"
        >
          <div className="conversation_settings_modal">
            <div className="settings_options">
              <RippleButton className="setting_option" variant="outline">
                <Archive size={16} />
                Archive Conversation
              </RippleButton>
              <RippleButton className="setting_option" variant="outline">
                <Bell size={16} />
                Mute Notifications
              </RippleButton>
              <RippleButton className="setting_option" variant="outline">
                <Star size={16} />
                Mark as Important
              </RippleButton>
              <RippleButton className="setting_option danger" variant="outline">
                <Trash2 size={16} />
                Delete Conversation
              </RippleButton>
            </div>
          </div>
        </CustomModal>
      </div>
    </>
  );
};

export default VendorAdminMessage;
