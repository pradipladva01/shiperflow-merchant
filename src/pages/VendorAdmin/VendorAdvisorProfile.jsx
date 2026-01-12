import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Select from "react-select";
import {
  Star,
  MapPin,
  Clock,
  Award,
  MessageCircle,
  Calendar,
  User,
  ArrowLeft,
  Globe,
  CheckCircle,
  Eye,
  Share2,
  Heart,
  MessageSquare,
  BookOpen,
  Briefcase,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";
import CustomModal from "../../components/CustomModal";

const VendorAdvisorProfile = () => {
  const { advisorId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("About");
  const [advisor, setAdvisor] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [additionalNotes, setAdditionalNotes] = useState("");

  // Sample advisor data - replace with API call
  useEffect(() => {
    // Generate dynamic dates starting from today
    const today = new Date();
    const generateBookingSlots = () => {
      const slots = [];
      for (let i = 0; i < 5; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split("T")[0];
        const timeSlots = ["09:00 AM", "11:00 AM", "03:00 PM", "05:00 PM"];
        const slotCounts = [3, 4, 2, 5, 3]; // Different slot counts for each day

        timeSlots.forEach((time) => {
          slots.push({
            date: dateStr,
            time: time,
            available: true,
            slots: slotCounts[i],
          });
        });
      }
      return slots;
    };

    const sampleAdvisor = {
      id: advisorId || "adv_1",
      name: "Rajesh Kumar",
      title: "Construction Expert",
      avatar: "",
      rating: 4.8,
      reviews: 127,
      experience: "8 years",
      location: "Mumbai, Maharashtra",
      specialties: ["Construction", "Project Management", "Quality Control"],
      price: "₹2,500/hour",
      status: "online",
      verified: true,
      consultationMethods: ["Video Call", "Phone Call", "On-site Visit"],
      description:
        "Experienced construction consultant with expertise in residential and commercial projects. Specialized in project planning, cost estimation, and quality assurance. I have successfully completed over 45 projects and helped 89+ clients achieve their construction goals.",
      projects: 45,
      clients: 89,
      languages: ["Hindi", "English", "Marathi"],
      about: {
        bio: "Experienced construction consultant with 8+ years in construction industry. Helped 45+ projects optimize costs and ensure quality compliance.",
        education: [
          {
            degree: "Bachelor of Civil Engineering",
            institution: "Indian Institute of Technology, Mumbai",
            year: "2015",
          },
          {
            degree: "Master of Construction Management",
            institution: "National Institute of Construction Management",
            year: "2017",
          },
        ],
        certifications: [
          "Project Management Professional (PMP)",
          "Certified Construction Manager (CCM)",
          "Quality Management System (ISO 9001:2015)",
        ],
        achievements: [
          "Best Construction Consultant Award 2023",
          "Top Performer - Project Management Excellence",
          "Client Satisfaction Rating: 98%",
        ],
      },
      services: [
        {
          id: 1,
          name: "Project Planning & Management",
          description:
            "Comprehensive project planning and management services for construction projects",
          price: "₹2,500/hour",
          duration: "Flexible",
          features: [
            "Project Timeline Creation",
            "Resource Allocation",
            "Risk Assessment",
            "Progress Monitoring",
          ],
        },
        {
          id: 2,
          name: "Cost Estimation & Budgeting",
          description:
            "Detailed cost estimation and budgeting for construction projects",
          price: "₹3,000/hour",
          duration: "1-3 days",
          features: [
            "Material Cost Analysis",
            "Labor Cost Calculation",
            "Equipment Cost Estimation",
            "Budget Optimization",
          ],
        },
        {
          id: 3,
          name: "Quality Control & Assurance",
          description:
            "Quality control and assurance services to ensure project standards",
          price: "₹2,000/hour",
          duration: "Ongoing",
          features: [
            "Quality Standards Implementation",
            "Inspection & Testing",
            "Compliance Monitoring",
            "Quality Reports",
          ],
        },
        {
          id: 4,
          name: "Procurement Strategy Consultation",
          description:
            "Comprehensive review of procurement processes and cost optimization strategies",
          price: "₹2,500",
          duration: "60 min",
          deliverables: "3 deliverables",
          features: [
            "Procurement Analysis",
            "Cost Optimization",
            "Vendor Management",
            "Process Improvement",
          ],
        },
        {
          id: 5,
          name: "Site Quality Inspection",
          description: "On-site quality assessment and compliance check",
          price: "₹15,000",
          duration: "480 min",
          deliverables: "3 deliverables",
          features: [
            "On-site Assessment",
            "Compliance Check",
            "Quality Report",
            "Recommendations",
          ],
        },
      ],
      clientReviews: [
        {
          id: 1,
          clientName: "Priya Sharma",
          rating: 5,
          date: "2024-01-15",
          comment:
            "Excellent service! Rajesh helped us complete our residential project on time and within budget. Highly recommended.",
          project: "Residential Construction - Mumbai",
        },
        {
          id: 2,
          clientName: "Amit Patel",
          rating: 5,
          date: "2024-01-10",
          comment:
            "Professional and knowledgeable. His expertise in project management saved us a lot of time and money.",
          project: "Commercial Building - Pune",
        },
        {
          id: 3,
          clientName: "Sneha Gupta",
          rating: 4,
          date: "2024-01-05",
          comment:
            "Good service overall. Some minor delays but the final result was excellent.",
          project: "Warehouse Construction - Delhi",
        },
      ],
      portfolio: [
        {
          id: 1,
          title: "Luxury Residential Complex",
          location: "Mumbai",
          type: "Residential",
          year: "2023",
          description:
            "Complete project management for a 50-unit luxury residential complex",
          image: "",
          features: ["50 Units", "Swimming Pool", "Garden", "Parking"],
        },
        {
          id: 2,
          title: "Commercial Office Building",
          location: "Pune",
          type: "Commercial",
          year: "2023",
          description:
            "Project planning and management for a 10-story commercial office building",
          image: "",
          features: [
            "10 Floors",
            "Modern Design",
            "Energy Efficient",
            "Smart Building",
          ],
        },
        {
          id: 3,
          title: "Industrial Warehouse",
          location: "Delhi",
          type: "Industrial",
          year: "2022",
          description:
            "Complete construction management for a large-scale industrial warehouse",
          image: "",
          features: [
            "50,000 sq ft",
            "Loading Docks",
            "Office Space",
            "Security Systems",
          ],
        },
      ],
      availability: {
        timezone: "IST (UTC+5:30)",
        workingHours: "9:00 AM - 6:00 PM",
        workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        responseTime: "Responds in < 2 hours",
        bookingSlots: generateBookingSlots(),
      },
    };

    setAdvisor(sampleAdvisor);
  }, [advisorId]);

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
  };

  const handleBookService = (service) => {
    setSelectedService(service);
    setShowBookingModal(true);
    setBookingStep(1);
    setSelectedDate(null);
    setSelectedTime(null);
    setAdditionalNotes("");
  };

  const handleCloseBookingModal = () => {
    setShowBookingModal(false);
    setSelectedService(null);
    setBookingStep(1);
    setSelectedDate(null);
    setSelectedTime(null);
    setAdditionalNotes("");
  };

  const handleNextStep = () => {
    if (bookingStep < 3) {
      setBookingStep(bookingStep + 1);

      // If going to step 2 and we have pre-selected date/time, skip to step 3
      if (bookingStep === 1 && selectedDate && selectedTime) {
        setBookingStep(3);
      }
    }
  };

  const handlePrevStep = () => {
    if (bookingStep > 1) {
      setBookingStep(bookingStep - 1);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="star" size={16} fill="currentColor" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Star
          key="half"
          className="star"
          size={16}
          fill="currentColor"
          style={{ opacity: 0.5 }}
        />
      );
    }

    return stars;
  };

  const tabItems = [
    { label: "About", icon: <User size={16} /> },
    { label: "Services", icon: <Briefcase size={16} /> },
    { label: "Reviews", icon: <MessageSquare size={16} /> },
    { label: "Portfolio", icon: <BookOpen size={16} /> },
    { label: "Availability", icon: <Calendar size={16} /> },
  ];

  if (!advisor) {
    return (
      <div className="advisor_profile_loading">
        <div className="loading_spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{advisor.name} - Advisor Profile | BuildMart</title>
      </Helmet>
      <div className="vendor_advisor_profile">
        {/* Header Section */}
        <div className="profile_header">
          <div className="header_navigation">
            <RippleButton
              className="back_button"
              variant="outline"
              onClick={() => navigate("/vendor/find-advisor")}
            >
              <ArrowLeft size={16} />
              Back to Advisors
            </RippleButton>
          </div>

          <div className="advisor_header_info">
            <div className="advisor_avatar_section">
              <img
                src={
                  advisor.avatar ||
                  `data:image/svg+xml;base64,${btoa(`
                  <svg width="120" height="120" xmlns="http://www.w3.org/2000/svg">
                    <rect width="120" height="120" fill="#ED1C24"/>
                    <text x="60" y="70" text-anchor="middle" fill="white" font-family="Arial" font-size="48" font-weight="bold">${advisor.name.charAt(
                    0
                  )}</text>
                  </svg>
                `)}`
                }
                alt={advisor.name}
                className="advisor_profile_avatar"
              />
              <div className="advisor_status_badge">
                <span className={`status_indicator ${advisor.status}`}></span>
                {advisor.status === "online" ? "Online" : "Offline"}
              </div>
            </div>

            <div className="advisor_basic_info">
              <div className="advisor_name_section">
                <h1 className="advisor_name">{advisor.name}</h1>
                {advisor.verified && (
                  <div className="verification_badge">
                    <CheckCircle size={16} />
                  </div>
                )}
              </div>
              <p className="advisor_title">{advisor.title}</p>

              <div className="advisor_rating_section">
                <div className="stars">{renderStars(advisor.rating)}</div>
                <span className="rating_text">
                  {advisor.rating} ({advisor.reviews} reviews)
                </span>
              </div>

              <div className="advisor_location">
                <MapPin size={16} />
                <span>{advisor.location}</span>
              </div>

              <div className="response_time">
                <Clock size={16} />
                <span>{advisor.availability.responseTime}</span>
              </div>

              <div className="consultation_methods">
                {advisor.consultationMethods.map((method, index) => (
                  <span key={index} className="consultation_method_tag">
                    {method}
                  </span>
                ))}
              </div>
            </div>

            <div className="advisor_actions">
              <div className="price_section">
                <div className="price_label">Starting from</div>
                <div className="price_value">{advisor.price}</div>
              </div>

              <div className="action_buttons">
                <RippleButton
                  className="book_consultation_button"
                  variant="primary"
                >
                  <Calendar size={16} />
                  Book Consultation
                </RippleButton>
                <RippleButton className="message_button" variant="outline">
                  <MessageCircle size={16} />
                  Message
                </RippleButton>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="profile_tabs">
          <div className="setting_scroll">
            <ul className="nav nav-pills mb-3" role="tablist">
              {tabItems.map(({ label, icon }) => {
                const id = label.toLowerCase();
                return (
                  <li className="nav-item" role="presentation" key={label}>
                    <RippleButton
                      className={`nav-link ${activeTab === label ? "active" : ""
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
                    </RippleButton>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Tab Content */}
          <div className="tab_content" id="pills-tabContent">
            {/* About Tab */}
            <div
              className={`tab-pane fade ${activeTab === "About" ? "show active" : ""
                }`}
              id="pills-about"
              role="tabpanel"
              aria-labelledby="pills-about-tab"
            >
              <div className="about_content">
                <div className="about_main_content">
                  <div className="about_section">
                    <h3>About</h3>
                    <p>{advisor.about.bio}</p>
                  </div>

                  <div className="about_section">
                    <h3>Expertise Areas</h3>
                    <div className="expertise_areas">
                      {advisor.specialties.map((specialty, index) => (
                        <span key={index} className="expertise_tag">
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="about_sidebar">
                  <div className="quick_stats_card">
                    <div className="card_header">
                      <TrendingUp size={20} />
                      <h4>Quick Stats</h4>
                    </div>
                    <div className="stats_list">
                      <div className="stat_row">
                        <span className="stat_label">Experience:</span>
                        <span className="stat_value">{advisor.experience}</span>
                      </div>
                      <div className="stat_row">
                        <span className="stat_label">Projects Completed:</span>
                        <span className="stat_value">{advisor.projects}</span>
                      </div>
                      <div className="stat_row">
                        <span className="stat_label">Response Time:</span>
                        <span className="stat_value">
                          {advisor.availability.responseTime}
                        </span>
                      </div>
                      <div className="stat_row">
                        <span className="stat_label">Client Satisfaction:</span>
                        <div className="satisfaction_row">
                          <span className="stat_value">96%</span>
                          <div className="progress_bar">
                            <div
                              className="progress_fill"
                              style={{ width: "96%" }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="languages_card">
                    <div className="card_header">
                      <MessageCircle size={20} />
                      <h4>Languages</h4>
                    </div>
                    <div className="languages_list">
                      {advisor.languages.map((language, index) => (
                        <div key={index} className="language_item">
                          <div className="language_dot"></div>
                          <span>{language}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Services Tab */}
            <div
              className={`tab-pane fade ${activeTab === "Services" ? "show active" : ""
                }`}
              id="pills-services"
              role="tabpanel"
              aria-labelledby="pills-services-tab"
            >
              <div className="services_content">
                <h3>Services Offered</h3>
                <div className="services_grid">
                  {advisor.services.map((service) => (
                    <div key={service.id} className="service_card">
                      <div className="service_header">
                        <h4>{service.name}</h4>
                        <div className="service_price">{service.price}</div>
                      </div>
                      <p className="service_description">
                        {service.description}
                      </p>
                      <div className="service_duration">
                        <Clock size={14} />
                        <span>Duration: {service.duration}</span>
                      </div>
                      <div className="service_features">
                        <h5>What's Included:</h5>
                        <ul>
                          {service.features.map((feature, index) => (
                            <li key={index}>
                              <CheckCircle size={12} />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <RippleButton
                        className="book_service_button"
                        variant="primary"
                        onClick={() => handleBookService(service)}
                      >
                        Book This Service
                      </RippleButton>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reviews Tab */}
            <div
              className={`tab-pane fade ${activeTab === "Reviews" ? "show active" : ""
                }`}
              id="pills-reviews"
              role="tabpanel"
              aria-labelledby="pills-reviews-tab"
            >
              <div className="reviews_content">
                <div className="reviews_summary">
                  <div className="rating_overview">
                    <div className="overall_rating">
                      <div className="rating_number">{advisor.rating}</div>
                      <div className="stars">{renderStars(advisor.rating)}</div>
                      <div className="rating_count">
                        {advisor.reviews} reviews
                      </div>
                    </div>
                  </div>
                </div>

                <div className="reviews_list">
                  {advisor.clientReviews.map((review) => (
                    <div key={review.id} className="review_item">
                      <div className="review_header">
                        <div className="reviewer_info">
                          <div className="reviewer_avatar">
                            {review.clientName.charAt(0)}
                          </div>
                          <div className="reviewer_details">
                            <div className="reviewer_name">
                              {review.clientName}
                            </div>
                            <div className="review_project">
                              {review.project}
                            </div>
                          </div>
                        </div>
                        <div className="review_rating">
                          <div className="stars">
                            {renderStars(review.rating)}
                          </div>
                          <div className="review_date">{review.date}</div>
                        </div>
                      </div>
                      <p className="review_comment">{review.comment}</p>
                      <div className="review_actions">
                        <RippleButton
                          className="helpful_button"
                          variant="outline"
                        >
                          <ThumbsUp size={14} />
                          Helpful
                        </RippleButton>
                        <RippleButton
                          className="not_helpful_button"
                          variant="outline"
                        >
                          <ThumbsDown size={14} />
                          Not Helpful
                        </RippleButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Portfolio Tab */}
            <div
              className={`tab-pane fade ${activeTab === "Portfolio" ? "show active" : ""
                }`}
              id="pills-portfolio"
              role="tabpanel"
              aria-labelledby="pills-portfolio-tab"
            >
              <div className="portfolio_content">
                <h3>Project Portfolio</h3>
                <div className="portfolio_grid">
                  {advisor.portfolio.map((project) => (
                    <div key={project.id} className="portfolio_item">
                      <div className="portfolio_image">
                        <img
                          src={
                            project.image ||
                            `data:image/svg+xml;base64,${btoa(`
                            <svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                              <rect width="300" height="200" fill="#f3f4f6"/>
                              <text x="150" y="100" text-anchor="middle" fill="#6b7280" font-family="Arial" font-size="16">Project Image</text>
                            </svg>
                          `)}`
                          }
                          alt={project.title}
                        />
                        <div className="portfolio_overlay">
                          <RippleButton
                            className="view_project_button"
                            variant="outline"
                          >
                            <Eye size={16} />
                            View Details
                          </RippleButton>
                        </div>
                      </div>
                      <div className="portfolio_info">
                        <div className="portfolio_header">
                          <h4>{project.title}</h4>
                          <span className="portfolio_type">{project.type}</span>
                        </div>
                        <div className="portfolio_location">
                          <MapPin size={14} />
                          <span>{project.location}</span>
                        </div>
                        <p className="portfolio_description">
                          {project.description}
                        </p>
                        <div className="portfolio_features">
                          {project.features.map((feature, index) => (
                            <span key={index} className="feature_tag">
                              {feature}
                            </span>
                          ))}
                        </div>
                        <div className="portfolio_year">{project.year}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Availability Tab */}
            <div
              className={`tab-pane fade ${activeTab === "Availability" ? "show active" : ""
                }`}
              id="pills-availability"
              role="tabpanel"
              aria-labelledby="pills-availability-tab"
            >
              <div className="availability_content">
                <div className="availability_info">
                  <div className="info_section">
                    <h3>Availability Information</h3>
                    <div className="info_grid">
                      <div className="info_item">
                        <Clock size={16} />
                        <div>
                          <div className="info_label">Working Hours</div>
                          <div className="info_value">
                            {advisor.availability.workingHours}
                          </div>
                        </div>
                      </div>
                      <div className="info_item">
                        <Calendar size={16} />
                        <div>
                          <div className="info_label">Working Days</div>
                          <div className="info_value">
                            {advisor.availability.workingDays.join(", ")}
                          </div>
                        </div>
                      </div>
                      <div className="info_item">
                        <MessageCircle size={16} />
                        <div>
                          <div className="info_label">Response Time</div>
                          <div className="info_value">
                            {advisor.availability.responseTime}
                          </div>
                        </div>
                      </div>
                      <div className="info_item">
                        <Globe size={16} />
                        <div>
                          <div className="info_label">Timezone</div>
                          <div className="info_value">
                            {advisor.availability.timezone}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="booking_section">
                    <h3>Book a Consultation</h3>
                    <div className="booking_calendar">
                      <div className="calendar_header">
                        <h4>Available Time Slots</h4>
                        <Select
                          className="option_select"
                          options={[
                            { value: "week1", label: "This Week" },
                            { value: "week2", label: "Next Week" },
                            { value: "month", label: "This Month" },
                          ]}
                          placeholder="Select Time Period"
                          isClearable
                        />
                      </div>
                      <div className="time_slots_grid">
                        {advisor.availability.bookingSlots.map(
                          (slot, index) => (
                            <div
                              key={index}
                              className={`time_slot ${slot.available ? "available" : "unavailable"
                                }`}
                            >
                              <div className="slot_date">{slot.date}</div>
                              <div className="slot_time">{slot.time}</div>
                              {slot.available ? (
                                <RippleButton
                                  className="book_slot_button"
                                  variant="primary"
                                  size="small"
                                  onClick={() => {
                                    // Set default service for booking
                                    const defaultService = advisor.services[0];
                                    setSelectedService(defaultService);
                                    setSelectedDate(slot.date);
                                    setSelectedTime(slot.time);
                                    setShowBookingModal(true);
                                    setBookingStep(1);
                                    setAdditionalNotes("");
                                  }}
                                >
                                  Book
                                </RippleButton>
                              ) : (
                                <span className="unavailable_text">
                                  Unavailable
                                </span>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <CustomModal
        isOpen={showBookingModal}
        onClose={handleCloseBookingModal}
        title="Book Consultation"
        size="large"
        showFooter={false}
        className="booking_modal"
      >
        {selectedService && (
          <div className="booking_modal_content">
            {/* Step Indicator */}
            <div className="step_indicator">
              <div className={`step ${bookingStep >= 1 ? "active" : ""}`}>
                <div className="step_number">1</div>
              </div>
              <div
                className={`step_line ${bookingStep >= 2 ? "active" : ""}`}
              ></div>
              <div className={`step ${bookingStep >= 2 ? "active" : ""}`}>
                <div className="step_number">2</div>
              </div>
              <div
                className={`step_line ${bookingStep >= 3 ? "active" : ""}`}
              ></div>
              <div className={`step ${bookingStep >= 3 ? "active" : ""}`}>
                <div className="step_number">3</div>
              </div>
            </div>

            {/* Consultant Info */}
            <div className="consultant_info">
              <img
                src={
                  advisor.avatar ||
                  `data:image/svg+xml;base64,${btoa(`
                  <svg width="60" height="60" xmlns="http://www.w3.org/2000/svg">
                    <rect width="60" height="60" fill="#ED1C24"/>
                    <text x="30" y="35" text-anchor="middle" fill="white" font-family="Arial" font-size="24" font-weight="bold">${advisor.name.charAt(
                    0
                  )}</text>
                  </svg>
                `)}`
                }
                alt={advisor.name}
                className="consultant_avatar"
              />
              <div className="consultant_details">
                <h4>{advisor.name}</h4>
                <p>{advisor.title}</p>
              </div>
            </div>

            {/* Step 1: Select Service */}
            {bookingStep === 1 && (
              <>
                <div className="step_content">
                  <h3>Select Service</h3>
                  <div className="services_list">
                    {advisor.services.map((service) => (
                      <div
                        key={service.id}
                        className={`service_option ${selectedService.id === service.id ? "selected" : ""
                          }`}
                        onClick={() => setSelectedService(service)}
                      >
                        <div className="service_info">
                          <h4>{service.name}</h4>
                          <p>{service.description}</p>
                          <div className="service_meta">
                            <div className="meta_item">
                              <Clock size={14} />
                              <span>{service.duration}</span>
                            </div>
                            {service.deliverables && (
                              <div className="meta_item">
                                <BookOpen size={14} />
                                <span>{service.deliverables}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="service_price">{service.price}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Step 2: Select Date & Time */}
            {bookingStep === 2 && (
              <>
                <div className="step_content">
                  <h3>Select Date & Time</h3>
                  <div className="datetime_selection">
                    <div className="available_dates">
                      <h4>Available Dates</h4>
                      <div className="dates_list">
                        {["Today", "Tomorrow", "Wed", "Thu", "Fri"].map(
                          (day, index) => {
                            const date = new Date();
                            date.setDate(date.getDate() + index);
                            const dateStr = date.toISOString().split("T")[0];
                            const slots =
                              advisor.availability.bookingSlots.filter(
                                (slot) => slot.date === dateStr
                              ).length;

                            return (
                              <div
                                key={index}
                                className={`date_option ${selectedDate === dateStr ? "selected" : ""
                                  }`}
                                onClick={() => setSelectedDate(dateStr)}
                              >
                                <div className="date_info">
                                  <div className="day">{day}</div>
                                  <div className="date">
                                    {date.toLocaleDateString("en-GB")}
                                  </div>
                                </div>
                                <div className="slots_count">{slots} slots</div>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div className="available_times">
                      <h4>Available Times</h4>
                      {selectedDate ? (
                        <div className="times_list">
                          {advisor.availability.bookingSlots
                            .filter((slot) => slot.date === selectedDate)
                            .map((slot, index) => (
                              <div
                                key={index}
                                className={`time_option ${selectedTime === slot.time ? "selected" : ""
                                  }`}
                                onClick={() => setSelectedTime(slot.time)}
                              >
                                {slot.time}
                              </div>
                            ))}
                        </div>
                      ) : (
                        <p className="select_date_first">
                          Please select a date first
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="additional_notes">
                    <h4>Additional Notes (Optional)</h4>
                    <textarea
                      className="notes_textarea"
                      placeholder="Describe your project requirements, specific questions, or any other details..."
                      value={additionalNotes}
                      onChange={(e) => setAdditionalNotes(e.target.value)}
                    />
                  </div>

                  {/* Pre-selected Info */}
                  {selectedDate && selectedTime && (
                    <div className="preselected_info">
                      <div className="info_card">
                        <h5>Selected Appointment</h5>
                        <div className="appointment_details">
                          <div className="detail_item">
                            <span className="label">Date:</span>
                            <span className="value">
                              {new Date(selectedDate).toLocaleDateString(
                                "en-GB"
                              )}
                            </span>
                          </div>
                          <div className="detail_item">
                            <span className="label">Time:</span>
                            <span className="value">{selectedTime}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Step 3: Payment */}
            {bookingStep === 3 && (
              <>
                <div className="step_content">
                  <h3>Payment</h3>
                  <div className="booking_summary">
                    <div className="summary_item">
                      <span>Service:</span>
                      <span>{selectedService.name}</span>
                    </div>
                    <div className="summary_item">
                      <span>Date:</span>
                      <span>
                        {selectedDate &&
                          new Date(selectedDate).toLocaleDateString("en-GB")}
                      </span>
                    </div>
                    <div className="summary_item">
                      <span>Time:</span>
                      <span>{selectedTime}</span>
                    </div>
                    <div className="summary_item">
                      <span>Duration:</span>
                      <span>{selectedService.duration}</span>
                    </div>
                    <div className="summary_item total">
                      <span>Total:</span>
                      <span>{selectedService.price}</span>
                    </div>
                  </div>

                  <div className="payment_methods">
                    <h4>Payment Method</h4>
                    <div className="payment_options">
                      <div className="payment_option">
                        <input
                          type="radio"
                          name="payment"
                          id="card"
                          defaultChecked
                        />
                        <label htmlFor="card">Credit/Debit Card</label>
                      </div>
                      <div className="payment_option">
                        <input type="radio" name="payment" id="upi" />
                        <label htmlFor="upi">UPI</label>
                      </div>
                      <div className="payment_option">
                        <input type="radio" name="payment" id="netbanking" />
                        <label htmlFor="netbanking">Net Banking</label>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Step Actions */}
            <div className="step_actions">
              {bookingStep === 1 && (
                <RippleButton
                  className="next_button"
                  variant="primary"
                  onClick={handleNextStep}
                  disabled={!selectedService}
                >
                  Next: Select Time
                </RippleButton>
              )}

              {bookingStep === 2 && (
                <>
                  <RippleButton
                    className="back_button"
                    variant="outline"
                    onClick={handlePrevStep}
                  >
                    Back
                  </RippleButton>
                  <RippleButton
                    className="next_button"
                    variant="primary"
                    onClick={handleNextStep}
                    disabled={!selectedDate || !selectedTime}
                  >
                    Next: Payment
                  </RippleButton>
                </>
              )}

              {bookingStep === 3 && (
                <>
                  <RippleButton
                    className="back_button"
                    variant="outline"
                    onClick={handlePrevStep}
                  >
                    Back
                  </RippleButton>
                  <RippleButton
                    className="confirm_button"
                    variant="primary"
                    onClick={() => {
                      handleCloseBookingModal();
                    }}
                  >
                    Confirm Booking
                  </RippleButton>
                </>
              )}
            </div>
          </div>
        )}
      </CustomModal>
    </>
  );
};

export default VendorAdvisorProfile;
