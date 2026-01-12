import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import Select from "react-select";
import {
  Search,
  Star,
  Users,
  Clock,
  CheckCircle,
  Calendar,
  GitCompare,
  Building2,
  IndianRupee,
} from "lucide-react";
import RippleButton from "../../components/RippleButton";

const VendorServiceProviders = () => {
  const [activeTab, setActiveTab] = useState("Popular Services");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState({
    value: "all",
    label: "All Categories",
  });
  const [selectedPopular, setSelectedPopular] = useState({
    value: "all",
    label: "Most Popular",
  });

  const servicesData = [
    {
      id: 1,
      title: "Structural Design Review & Consultation",
      category: "Engineering",
      description:
        "Expert review of structural designs, compliance checking, and optimization recommendations for residential and commercial buildings.",
      rating: 4.9,
      reviews: 203,
      advisors: 8,
      duration: "1h 30m session",
      price: "₹3,500/project",
      deliverables: [
        "Review Report",
        "Compliance Certificate",
        "Recommendations",
      ],
      advisorName: "Dr. Anita Singh",
      advisorInitials: "DAS",
      advisorRole: "Expert Advisor",
      isPopular: true,
      isTrending: true,
    },
    {
      id: 2,
      title: "Project Cost Estimation",
      category: "Cost Management",
      description:
        "Detailed cost breakdown and budget planning for construction projects including material costs, labor analysis, and timeline planning.",
      rating: 4.7,
      reviews: 156,
      advisors: 15,
      duration: "1h session",
      price: "₹2,500/project",
      deliverables: ["Cost Breakdown", "Budget Plan", "Timeline Chart"],
      advisorName: "Priya Sharma",
      advisorInitials: "PS",
      advisorRole: "Expert Advisor",
      isPopular: true,
      isTrending: false,
    },
  ];

  const popularServices = servicesData.filter((s) => s.isPopular);
  const trendingServices = servicesData.filter((s) => s.isTrending);
  const allServices = servicesData;

  const getServicesForTab = (tab) => {
    switch (tab) {
      case "Popular Services":
        return popularServices;
      case "Trending Now":
        return trendingServices;
      case "All Services":
        return allServices;
      default:
        return [];
    }
  };

  const getServiceCount = (tab) => {
    return getServicesForTab(tab).length;
  };

  const tabItems = [
    { label: "All Services", count: getServiceCount("All Services") },
    { label: "Popular Services", count: getServiceCount("Popular Services") },
    { label: "Trending Now", count: getServiceCount("Trending Now") },
  ];

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const categoryOptions = [
    { value: "all", label: "All Categories" },
    { value: "Engineering", label: "Engineering" },
    { value: "Cost Management", label: "Cost Management" },
    { value: "Architecture", label: "Architecture" },
    { value: "Consulting", label: "Consulting" },
  ];

  const popularOptions = [
    { value: "all", label: "Most Popular" },
    { value: "popular", label: "Popular" },
    { value: "trending", label: "Trending" },
  ];

  const renderServiceCard = (service) => (
    <div key={service.id} className="service_card">
      <div className="service_card_header">
        <div className="service_category">
          <Building2 size={16} />
          <span>{service.category}</span>
        </div>
        <div className="service_badges">
          {service.isPopular && (
            <div
              className={`status_badge status_badge--${
                service.isPopular ? "popular" : "not-popular"
              }`}
            >
              Popular
            </div>
          )}
          {service.isTrending && (
            <div
              className={`status_badge status_badge--${
                service.isTrending ? "trending" : "not-trending"
              }`}
            >
              Trending
            </div>
          )}
        </div>
      </div>

      <div className="service_card_body">
        <h3 className="service_title">{service.title}</h3>
        <p className="service_description">{service.description}</p>

        <div className="service_metrics">
          <div className="metric_item">
            <Star size={16} className="star_icon" />
            <span>
              {service.rating} ({service.reviews})
            </span>
          </div>
          <div className="metric_item">
            <Users size={16} className="users_icon" />
            <span>{service.advisors} advisors</span>
          </div>
          <div className="metric_item">
            <Clock size={16} className="clock_icon" />
            <span>{service.duration}</span>
          </div>
          <div className="metric_item">
            <IndianRupee size={16} className="price_icon" />
            <span>{service.price}</span>
          </div>
        </div>

        <div className="service_deliverables">
          <h4>What you'll get:</h4>
          <ul className="deliverables_list">
            {service.deliverables.map((item, index) => (
              <li key={index}>
                <CheckCircle size={16} className="check_icon" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="service_advisor">
          <div className="advisor_avatar">
            <span>{service.advisorInitials}</span>
          </div>
          <div className="advisor_info">
            <div className="advisor_name">{service.advisorName}</div>
            <div className="advisor_role">{service.advisorRole}</div>
          </div>
        </div>
      </div>

      <div className="service_card_footer">
        <RippleButton
          className="compare_button"
          variant="outline"
          size="medium"
        >
          <GitCompare size={16} />
          Compare
        </RippleButton>
        <RippleButton className="book_button" variant="primary" size="medium">
          <Calendar size={16} />
          Book Now
        </RippleButton>
      </div>
    </div>
  );

  const renderTabPane = (tabName) => {
    const services = getServicesForTab(tabName);
    const filteredServices = services.filter((service) => {
      // Search filter
      const matchesSearch =
        service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.category.toLowerCase().includes(searchTerm.toLowerCase());

      // Category filter
      const matchesCategory =
        selectedCategory.value === "all" ||
        service.category === selectedCategory.value;

      // Popular filter
      const matchesPopular =
        selectedPopular.value === "all" ||
        (selectedPopular.value === "popular" && service.isPopular) ||
        (selectedPopular.value === "trending" && service.isTrending);

      return matchesSearch && matchesCategory && matchesPopular;
    });

    return (
      <div
        className={`tab-pane fade ${
          activeTab === tabName ? "show active" : ""
        }`}
        id={`pills-${tabName.toLowerCase().replace(/\s+/g, "-")}`}
        role="tabpanel"
        aria-labelledby={`pills-${tabName
          .toLowerCase()
          .replace(/\s+/g, "-")}-tab`}
      >
        {filteredServices.length > 0 ? (
          <div className="services_cards_container">
            {filteredServices.map((service) => renderServiceCard(service))}
          </div>
        ) : (
          <div className="no_services_state">
            <Search size={48} />
            <h3>No services found</h3>
            <p>
              {searchTerm
                ? "Try adjusting your search criteria."
                : `No ${tabName.toLowerCase()} available at the moment.`}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Service Providers | BuildMart</title>
      </Helmet>
      <div className="vendor_service_providers_card">
        <div className="page_header">
          <h1>Most Popular Services</h1>
        </div>

        <div className="filters_section">
          <div className="search_container">
            <Search className="search_icon" size={20} />
            <input
              type="text"
              className="search_input"
              placeholder="Search services by name, category, or keywords..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Select
            className="option_select"
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={categoryOptions}
            isSearchable={false}
            isClearable={false}
          />
          <Select
            className="option_select"
            value={selectedPopular}
            onChange={setSelectedPopular}
            options={popularOptions}
            isSearchable={false}
            isClearable={false}
          />
        </div>

        <div className="services_tabs">
          <div className="setting_scroll">
            <ul className="nav nav-pills mb-3" role="tablist">
              {tabItems.map(({ label, count }) => {
                const id = label.toLowerCase().replace(/\s+/g, "-");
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
            {tabItems.map(({ label }) => renderTabPane(label))}
          </div>
        </div>
      </div>
    </>
  );
};

export default VendorServiceProviders;
