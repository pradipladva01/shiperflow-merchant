import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import {
  Search,
  Filter,
  Star,
  MapPin,
  Clock,
  Users,
  Award,
  MessageCircle,
  Calendar,
  User,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";

const VendorFindAdvisor = () => {
  const navigate = useNavigate();
  // State for filters
  const [filters, setFilters] = useState({
    location: [],
    specialty: [],
    experience: [],
    rating: [],
    priceRange: { min: "", max: "" },
    availability: [],
    languages: [],
  });

  // State for search and results
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(null);
  const [isLoading] = useState(false);
  const [advisors, setAdvisors] = useState([]);
  const [filteredAdvisors, setFilteredAdvisors] = useState([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter options
  const locationOptions = [
    { value: "mumbai", label: "Mumbai" },
    { value: "delhi", label: "Delhi" },
    { value: "bangalore", label: "Bangalore" },
    { value: "chennai", label: "Chennai" },
    { value: "kolkata", label: "Kolkata" },
    { value: "hyderabad", label: "Hyderabad" },
    { value: "pune", label: "Pune" },
    { value: "ahmedabad", label: "Ahmedabad" },
  ];

  const specialtyOptions = [
    { value: "construction", label: "Construction" },
    { value: "manufacturing", label: "Manufacturing" },
    { value: "logistics", label: "Logistics" },
    { value: "procurement", label: "Procurement" },
    { value: "quality", label: "Quality Control" },
    { value: "safety", label: "Safety" },
    { value: "finance", label: "Finance" },
    { value: "marketing", label: "Marketing" },
  ];

  const experienceOptions = [
    { value: "0-2", label: "0-2 years" },
    { value: "3-5", label: "3-5 years" },
    { value: "6-10", label: "6-10 years" },
    { value: "10+", label: "10+ years" },
  ];

  const ratingOptions = [
    { value: "4.5+", label: "4.5+ stars" },
    { value: "4.0+", label: "4.0+ stars" },
    { value: "3.5+", label: "3.5+ stars" },
    { value: "3.0+", label: "3.0+ stars" },
  ];

  const sortOptions = [
    { value: "rating", label: "Highest Rating" },
    { value: "experience", label: "Most Experience" },
    { value: "price_low", label: "Price: Low to High" },
    { value: "price_high", label: "Price: High to Low" },
    { value: "recent", label: "Recently Joined" },
  ];

  const availabilityOptions = [
    { value: "online", label: "Online" },
    { value: "offline", label: "Offline" },
    { value: "available", label: "Available Now" },
  ];

  const languageOptions = [
    { value: "hindi", label: "Hindi" },
    { value: "english", label: "English" },
    { value: "gujarati", label: "Gujarati" },
    { value: "marathi", label: "Marathi" },
    { value: "tamil", label: "Tamil" },
    { value: "telugu", label: "Telugu" },
  ];

  // Initialize advisors
  useEffect(() => {
    // Sample advisor data
    const sampleAdvisors = [
      {
        id: 1,
        name: "Rajesh Kumar",
        title: "Construction Expert",
        avatar: "",
        rating: 4.8,
        reviews: 127,
        experience: "8 years",
        location: "Mumbai",
        specialties: ["Construction", "Project Management", "Quality Control"],
        price: "₹2,500/hour",
        status: "online",
        description:
          "Experienced construction consultant with expertise in residential and commercial projects. Specialized in project planning, cost estimation, and quality assurance.",
        projects: 45,
        clients: 89,
        languages: ["Hindi", "English", "Marathi"],
      },
      {
        id: 2,
        name: "Priya Sharma",
        title: "Manufacturing Specialist",
        avatar: "",
        rating: 4.6,
        reviews: 98,
        experience: "6 years",
        location: "Delhi",
        specialties: ["Manufacturing", "Process Optimization", "Supply Chain"],
        price: "₹3,000/hour",
        status: "offline",
        description:
          "Manufacturing expert with deep knowledge of production processes, lean manufacturing, and supply chain optimization. Helped 50+ companies improve efficiency.",
        projects: 32,
        clients: 67,
        languages: ["Hindi", "English"],
      },
      {
        id: 3,
        name: "Amit Patel",
        title: "Logistics Consultant",
        avatar: "",
        rating: 4.9,
        reviews: 156,
        experience: "10 years",
        location: "Bangalore",
        specialties: ["Logistics", "Warehousing", "Transportation"],
        price: "₹2,800/hour",
        status: "online",
        description:
          "Logistics consultant with extensive experience in warehouse management, transportation optimization, and supply chain logistics. Proven track record of cost reduction.",
        projects: 67,
        clients: 124,
        languages: ["Hindi", "English", "Gujarati"],
      },
    ];

    setAdvisors(sampleAdvisors);
    setFilteredAdvisors(sampleAdvisors);
  }, []);

  useEffect(() => {
    let filtered = [...advisors];
    if (searchTerm) {
      filtered = filtered.filter(
        (advisor) =>
          advisor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          advisor.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          advisor.specialties.some((specialty) =>
            specialty.toLowerCase().includes(searchTerm.toLowerCase())
          )
      );
    }

    // Apply location filter
    if (filters.location.length > 0) {
      filtered = filtered.filter((advisor) =>
        filters.location.includes(advisor.location.toLowerCase())
      );
    }

    // Apply specialty filter
    if (filters.specialty.length > 0) {
      filtered = filtered.filter((advisor) =>
        filters.specialty.some((specialtyFilter) =>
          advisor.specialties.some((specialty) =>
            specialty.toLowerCase().includes(specialtyFilter.toLowerCase())
          )
        )
      );
    }

    // Apply experience filter
    if (filters.experience.length > 0) {
      filtered = filtered.filter((advisor) => {
        const expYears = parseInt(advisor.experience);
        return filters.experience.some((expRange) => {
          switch (expRange) {
            case "0-2":
              return expYears >= 0 && expYears <= 2;
            case "3-5":
              return expYears >= 3 && expYears <= 5;
            case "6-10":
              return expYears >= 6 && expYears <= 10;
            case "10+":
              return expYears > 10;
            default:
              return false;
          }
        });
      });
    }

    // Apply rating filter
    if (filters.rating.length > 0) {
      filtered = filtered.filter((advisor) => {
        return filters.rating.some((ratingFilter) => {
          const minRating = parseFloat(ratingFilter);
          return advisor.rating >= minRating;
        });
      });
    }

    // Apply availability filter
    if (filters.availability.length > 0) {
      filtered = filtered.filter((advisor) =>
        filters.availability.includes(advisor.status)
      );
    }

    // Apply language filter
    if (filters.languages.length > 0) {
      filtered = filtered.filter((advisor) =>
        filters.languages.some((lang) =>
          advisor.languages.includes(
            lang.charAt(0).toUpperCase() + lang.slice(1)
          )
        )
      );
    }

    // Apply sorting
    if (sortBy) {
      switch (sortBy.value) {
        case "rating":
          filtered.sort((a, b) => b.rating - a.rating);
          break;
        case "experience":
          filtered.sort(
            (a, b) => parseInt(b.experience) - parseInt(a.experience)
          );
          break;
        case "price_low":
          filtered.sort(
            (a, b) =>
              parseInt(a.price.replace(/[^\d]/g, "")) -
              parseInt(b.price.replace(/[^\d]/g, ""))
          );
          break;
        case "price_high":
          filtered.sort(
            (a, b) =>
              parseInt(b.price.replace(/[^\d]/g, "")) -
              parseInt(a.price.replace(/[^\d]/g, ""))
          );
          break;
        case "recent":
          // For demo purposes, sort by ID (assuming higher ID = more recent)
          filtered.sort((a, b) => b.id - a.id);
          break;
        default:
          break;
      }
    }

    setFilteredAdvisors(filtered);
  }, [filters, searchTerm, sortBy, advisors]);

  // Handle checkbox changes
  const handleCheckboxChange = (filterName, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: prev[filterName].includes(value)
        ? prev[filterName].filter((item) => item !== value)
        : [...prev[filterName], value],
    }));
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      location: [],
      specialty: [],
      experience: [],
      rating: [],
      priceRange: { min: "", max: "" },
      availability: [],
      languages: [],
    });
    setSearchTerm("");
    setSortBy(null);
  };

  // Render star rating
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="star" size={14} fill="currentColor" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Star
          key="half"
          className="star"
          size={14}
          fill="currentColor"
          style={{ opacity: 0.5 }}
        />
      );
    }

    return stars;
  };

  return (
    <>
      <Helmet>
        <title>Find Advisor | BuildMart</title>
      </Helmet>
      <div className="vendor_find_advisor">
        <div className="page_header">
          <h1>Find Expert Advisor</h1>
          <RippleButton
            className="mobile_filter_btn"
            onClick={() => setShowMobileFilters(!showMobileFilters)}
          >
            <Filter size={16} />
            Filter Advisors
          </RippleButton>
        </div>

        <div className="advisor_content">
          {/* Mobile Filter Overlay */}
          {showMobileFilters && (
            <div
              className="mobile_filter_overlay"
              onClick={() => setShowMobileFilters(false)}
            >
              <div
                className=" advisor_sidebar mobile_filter_sidebar"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mobile_filter_header">
                  <h3>Filter Advisors</h3>
                  <p>Find the perfect advisor for your business needs</p>
                  <button
                    className="close_mobile_filters"
                    onClick={() => setShowMobileFilters(false)}
                  >
                    ×
                  </button>
                </div>

                {/* Location Filter */}
                <div className="filter_section">
                  <h4>
                    <MapPin size={16} />
                    Location
                  </h4>
                  <div className="filter_item">
                    <div className="checkbox_group">
                      {locationOptions.map((option) => (
                        <div key={option.value} className="checkbox_item">
                          <input
                            type="checkbox"
                            id={`mobile-location-${option.value}`}
                            checked={filters.location.includes(option.value)}
                            onChange={() =>
                              handleCheckboxChange("location", option.value)
                            }
                          />
                          <label htmlFor={`mobile-location-${option.value}`}>
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Specialty Filter */}
                <div className="filter_section">
                  <h4>
                    <Award size={16} />
                    Specialty
                  </h4>
                  <div className="filter_item">
                    <div className="checkbox_group">
                      {specialtyOptions.map((option) => (
                        <div key={option.value} className="checkbox_item">
                          <input
                            type="checkbox"
                            id={`mobile-specialty-${option.value}`}
                            checked={filters.specialty.includes(option.value)}
                            onChange={() =>
                              handleCheckboxChange("specialty", option.value)
                            }
                          />
                          <label htmlFor={`mobile-specialty-${option.value}`}>
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Experience Filter */}
                <div className="filter_section">
                  <h4>
                    <Clock size={16} />
                    Experience
                  </h4>
                  <div className="filter_item">
                    <div className="checkbox_group">
                      {experienceOptions.map((option) => (
                        <div key={option.value} className="checkbox_item">
                          <input
                            type="checkbox"
                            id={`mobile-experience-${option.value}`}
                            checked={filters.experience.includes(option.value)}
                            onChange={() =>
                              handleCheckboxChange("experience", option.value)
                            }
                          />
                          <label htmlFor={`mobile-experience-${option.value}`}>
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Rating Filter */}
                <div className="filter_section">
                  <h4>
                    <Star size={16} />
                    Rating
                  </h4>
                  <div className="filter_item">
                    <div className="checkbox_group">
                      {ratingOptions.map((option) => (
                        <div key={option.value} className="checkbox_item">
                          <input
                            type="checkbox"
                            id={`mobile-rating-${option.value}`}
                            checked={filters.rating.includes(option.value)}
                            onChange={() =>
                              handleCheckboxChange("rating", option.value)
                            }
                          />
                          <label htmlFor={`mobile-rating-${option.value}`}>
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Availability Filter */}
                <div className="filter_section">
                  <h4>
                    <Users size={16} />
                    Availability
                  </h4>
                  <div className="filter_item">
                    <div className="checkbox_group">
                      {availabilityOptions.map((option) => (
                        <div key={option.value} className="checkbox_item">
                          <input
                            type="checkbox"
                            id={`mobile-availability-${option.value}`}
                            checked={filters.availability.includes(
                              option.value
                            )}
                            onChange={() =>
                              handleCheckboxChange("availability", option.value)
                            }
                          />
                          <label
                            htmlFor={`mobile-availability-${option.value}`}
                          >
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Languages Filter */}
                <div className="filter_section">
                  <h4>
                    <MessageCircle size={16} />
                    Languages
                  </h4>
                  <div className="filter_item">
                    <div className="checkbox_group">
                      {languageOptions.map((option) => (
                        <div key={option.value} className="checkbox_item">
                          <input
                            type="checkbox"
                            id={`mobile-language-${option.value}`}
                            checked={filters.languages.includes(option.value)}
                            onChange={() =>
                              handleCheckboxChange("languages", option.value)
                            }
                          />
                          <label htmlFor={`mobile-language-${option.value}`}>
                            {option.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Clear Filters Button */}
                <button className="clear_filters" onClick={clearAllFilters}>
                  Clear All Filters
                </button>
              </div>
            </div>
          )}

          {/* Desktop Sidebar Filters */}
          <div className="advisor_sidebar">
            <div className="sidebar_header">
              <h3>Filter Advisors</h3>
              <p>Find the perfect advisor for your business needs</p>
            </div>

            {/* Location Filter */}
            <div className="filter_section">
              <h4>
                <MapPin size={16} />
                Location
              </h4>
              <div className="filter_item">
                <div className="checkbox_group">
                  {locationOptions.map((option) => (
                    <div key={option.value} className="checkbox_item">
                      <input
                        type="checkbox"
                        id={`location-${option.value}`}
                        checked={filters.location.includes(option.value)}
                        onChange={() =>
                          handleCheckboxChange("location", option.value)
                        }
                      />
                      <label htmlFor={`location-${option.value}`}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Specialty Filter */}
            <div className="filter_section">
              <h4>
                <Award size={16} />
                Specialty
              </h4>
              <div className="filter_item">
                <div className="checkbox_group">
                  {specialtyOptions.map((option) => (
                    <div key={option.value} className="checkbox_item">
                      <input
                        type="checkbox"
                        id={`specialty-${option.value}`}
                        checked={filters.specialty.includes(option.value)}
                        onChange={() =>
                          handleCheckboxChange("specialty", option.value)
                        }
                      />
                      <label htmlFor={`specialty-${option.value}`}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Experience Filter */}
            <div className="filter_section">
              <h4>
                <Clock size={16} />
                Experience
              </h4>
              <div className="filter_item">
                <div className="checkbox_group">
                  {experienceOptions.map((option) => (
                    <div key={option.value} className="checkbox_item">
                      <input
                        type="checkbox"
                        id={`experience-${option.value}`}
                        checked={filters.experience.includes(option.value)}
                        onChange={() =>
                          handleCheckboxChange("experience", option.value)
                        }
                      />
                      <label htmlFor={`experience-${option.value}`}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div className="filter_section">
              <h4>
                <Star size={16} />
                Rating
              </h4>
              <div className="filter_item">
                <div className="checkbox_group">
                  {ratingOptions.map((option) => (
                    <div key={option.value} className="checkbox_item">
                      <input
                        type="checkbox"
                        id={`rating-${option.value}`}
                        checked={filters.rating.includes(option.value)}
                        onChange={() =>
                          handleCheckboxChange("rating", option.value)
                        }
                      />
                      <label htmlFor={`rating-${option.value}`}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Availability Filter */}
            <div className="filter_section">
              <h4>
                <Users size={16} />
                Availability
              </h4>
              <div className="filter_item">
                <div className="checkbox_group">
                  {availabilityOptions.map((option) => (
                    <div key={option.value} className="checkbox_item">
                      <input
                        type="checkbox"
                        id={`availability-${option.value}`}
                        checked={filters.availability.includes(option.value)}
                        onChange={() =>
                          handleCheckboxChange("availability", option.value)
                        }
                      />
                      <label htmlFor={`availability-${option.value}`}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Languages Filter */}
            <div className="filter_section">
              <h4>
                <MessageCircle size={16} />
                Languages
              </h4>
              <div className="filter_item">
                <div className="checkbox_group">
                  {languageOptions.map((option) => (
                    <div key={option.value} className="checkbox_item">
                      <input
                        type="checkbox"
                        id={`language-${option.value}`}
                        checked={filters.languages.includes(option.value)}
                        onChange={() =>
                          handleCheckboxChange("languages", option.value)
                        }
                      />
                      <label htmlFor={`language-${option.value}`}>
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Clear Filters Button */}
            <button className="clear_filters" onClick={clearAllFilters}>
              Clear All Filters
            </button>
          </div>

          {/* Main Content */}
          <div className="advisor_main">
            {/* Search Section */}
            <div className="search_section">
              <div className="search_container">
                <div className="search_input_wrapper">
                  <Search className="search_icon" />
                  <Input
                    size="large"
                    type="text"
                    placeholder="Search advisors by name, specialty, or expertise..."
                    className="search_input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Results Header */}
            <div className="results_header">
              <div className="results_count">
                Showing <strong>{filteredAdvisors.length}</strong> of{" "}
                {advisors.length} advisors
              </div>
              <div className="sort_options">
                <label>Sort by:</label>
                <Select
                  value={sortBy}
                  onChange={setSortBy}
                  options={sortOptions}
                  className="option_select"
                  placeholder="Sort by"
                  isClearable
                />
              </div>
            </div>

            {/* Advisor Cards */}
            {isLoading ? (
              <div className="loading_state">
                <div className="loading_spinner"></div>
              </div>
            ) : filteredAdvisors.length > 0 ? (
              <div className="advisor_cards_grid">
                {filteredAdvisors.map((advisor) => (
                  <div key={advisor.id} className="advisor_card">
                    <div className="card_header">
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
                        className="advisor_avatar"
                      />
                      <div className="advisor_info">
                        <h3 className="advisor_name">{advisor.name}</h3>
                        <p className="advisor_title">{advisor.title}</p>
                        <div className="advisor_rating">
                          <div className="stars">
                            {renderStars(advisor.rating)}
                          </div>
                          <span className="rating_text">
                            {advisor.rating} ({advisor.reviews} reviews)
                          </span>
                        </div>
                      </div>
                      <div className="advisor_status">
                        <span className={`status_badge ${advisor.status}`}>
                          {advisor.status === "online" ? "Online" : "Offline"}
                        </span>
                      </div>
                    </div>

                    <div className="card_body">
                      <div className="advisor_specialties">
                        <h4 className="specialties_title">Specialties</h4>
                        <div className="specialties_list">
                          {advisor.specialties.map((specialty, index) => (
                            <span key={index} className="specialty_tag">
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="advisor_stats">
                        <div className="stat_item">
                          <div className="stat_value">{advisor.projects}</div>
                          <div className="stat_label">Projects</div>
                        </div>
                        <div className="stat_item">
                          <div className="stat_value">{advisor.clients}</div>
                          <div className="stat_label">Clients</div>
                        </div>
                        <div className="stat_item">
                          <div className="stat_value">{advisor.experience}</div>
                          <div className="stat_label">Experience</div>
                        </div>
                      </div>

                      <p className="advisor_description">
                        {advisor.description}
                      </p>

                      <div className="card_footer">
                        <div className="advisor_price">
                          <div className="price_label">Starting from</div>
                          <div className="price_value">{advisor.price}</div>
                        </div>
                        <div className="card_buttons">
                          <RippleButton
                            className="view_profile_button"
                            variant="outline"
                            onClick={() =>
                              navigate(`/vendor/advisor/${advisor.id}`)
                            }
                          >
                            <User size={16} />
                            View Profile
                          </RippleButton>
                          <RippleButton
                            className="book_now_button"
                            variant="primary"
                          >
                            <Calendar size={16} />
                            Book Now
                          </RippleButton>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no_results">
                <Search className="no_results_icon" />
                <h3>No advisors found</h3>
                <p>
                  Try adjusting your filters or search terms to find more
                  advisors.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorFindAdvisor;
