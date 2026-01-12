import React, { useState, useEffect, useRef } from "react";
import {
  IndianRupee,
  ShoppingCart,
  Wallet,
  RotateCcw,
  Calculator,
  FileText,
  Download,
  Filter,
  X,
  ChevronDown,
  ChevronRight,
  Package,
} from "lucide-react";
import Select from "react-select";
import RippleButton from "../../components/RippleButton";
import Input from "../../components/Input";
import { toast } from "react-toastify";
import Chart from "react-apexcharts";
import ApexCharts from "react-apexcharts";
import { ReactComponent as ThreeDot } from "../../resources/icons/Three_dot.svg";
import { Helmet } from "react-helmet-async";

const VendorReportsAnalytics = () => {
  const [category, setCategory] = useState(null);
  const [region, setRegion] = useState(null);
  const [orderType, setOrderType] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [restockModal, setRestockModal] = useState({
    isOpen: false,
    product: null,
  });
  const [quantityToAdd, setQuantityToAdd] = useState("");
  const [screenSize, setScreenSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const [showFilters, setShowFilters] = useState(window.innerWidth > 480);
  const toggleFilters = () => setShowFilters((prev) => !prev);
  const [chartType, setChartType] = useState("revenue");
  const dropdownRef = useRef(null);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [selectedRange, setSelectedRange] = useState("Today");
  const [chartData, setChartData] = useState({
    series: [],
    options: {},
  });

  const [products, setProducts] = useState([]);
  const [filteredSettlementData, setFilteredSettlementData] = useState([]);

  // Sales Analytics Chart Data
  const salesTrendData = {
    revenue: [
      44000, 52000, 38000, 60000, 46000, 54000, 72000, 42000, 58000, 48000,
      68000, 50000, 60000, 74000, 44000,
    ],
    orders: [45, 52, 38, 60, 46, 54, 72, 42, 58, 48, 68, 50, 60, 74, 44],
  };

  const categoryDistributionData = [
    { name: "Electronics", value: 35, color: "#3B82F6" },
    { name: "Fashion", value: 28, color: "#EF4444" },
    { name: "Home & Garden", value: 18, color: "#10B981" },
    { name: "Sports", value: 12, color: "#F59E0B" },
    { name: "Books", value: 7, color: "#8B5CF6" },
  ];

  // Sales Trend Chart Options
  const salesTrendOptions = {
    chart: {
      type: "line",
      height: 350,
      toolbar: {
        show: false,
      },
      responsive: [
        {
          breakpoint: 1200,
          options: {
            chart: {
              height: 300,
            },
            legend: {
              fontSize: "11px",
              markers: {
                width: 6,
                height: 6,
              },
            },
            dataLabels: {
              style: {
                fontSize: "11px",
              },
            },
          },
        },
        {
          breakpoint: 1024,
          options: {
            chart: {
              height: 280,
            },
            legend: {
              fontSize: "10px",
              markers: {
                width: 5,
                height: 5,
              },
            },
            dataLabels: {
              style: {
                fontSize: "10px",
              },
            },
          },
        },
        {
          breakpoint: 768,
          options: {
            chart: {
              height: 260,
            },
            legend: {
              position: "bottom",
              fontSize: "9px",
              markers: {
                width: 4,
                height: 4,
              },
              itemMargin: {
                horizontal: 8,
                vertical: 4,
              },
            },
            dataLabels: {
              style: {
                fontSize: "9px",
              },
            },
            plotOptions: {
              pie: {
                donut: {
                  size: "65%",
                },
              },
            },
          },
        },
        {
          breakpoint: 480,
          options: {
            chart: {
              height: 240,
            },
            legend: {
              position: "bottom",
              fontSize: "8px",
              markers: {
                width: 3,
                height: 3,
              },
              itemMargin: {
                horizontal: 6,
                vertical: 2,
              },
            },
            dataLabels: {
              style: {
                fontSize: "8px",
              },
            },
            plotOptions: {
              pie: {
                donut: {
                  size: "60%",
                },
              },
            },
          },
        },
        {
          breakpoint: 320,
          options: {
            chart: {
              height: 220,
            },
            legend: {
              position: "bottom",
              fontSize: "7px",
              markers: {
                width: 2,
                height: 2,
              },
              itemMargin: {
                horizontal: 4,
                vertical: 1,
              },
            },
            dataLabels: {
              style: {
                fontSize: "7px",
              },
            },
            plotOptions: {
              pie: {
                donut: {
                  size: "55%",
                },
              },
            },
          },
        },
      ],
      background: "transparent",
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
    },
    stroke: {
      curve: "smooth",
      width: 3,
      lineCap: "round",
      lineJoin: "round",
    },
    colors: ["#3B82F6"],
    fill: {
      type: "gradient",
      gradient: {
        shade: "light",
        type: "vertical",
        shadeIntensity: 0.3,
        gradientToColors: ["#60A5FA"],
        inverseColors: false,
        opacityFrom: 0.2,
        opacityTo: 0.05,
        stops: [0, 100],
      },
    },
    xaxis: {
      categories: Array.from({ length: 15 }, (_, i) => i + 1),
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        style: {
          colors: "#6B7280",
          fontSize: "12px",
        },
      },
    },
    yaxis: {
      title: {
        text: chartType === "revenue" ? "Revenue (₹)" : "Orders",
        style: {
          color: "#6B7280",
          fontSize: "12px",
        },
      },
      labels: {
        formatter: function (val) {
          if (chartType === "revenue") {
            return "₹" + val / 1000 + "K";
          }
          return val;
        },
        style: {
          colors: "#6B7280",
          fontSize: "12px",
        },
      },
    },
    grid: {
      borderColor: "#E5E7EB",
      strokeDashArray: 3,
      xaxis: {
        lines: {
          show: false,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    tooltip: {
      theme: "light",
      style: {
        fontSize: "12px",
      },
      y: {
        formatter: function (val) {
          if (chartType === "revenue") {
            return "₹" + val.toLocaleString();
          }
          return val + " orders";
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    markers: {
      size: 4,
      colors: ["#3B82F6"],
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: {
        size: 6,
      },
    },
  };

  // Category Distribution Chart Options
  const categoryDistributionOptions = {
    chart: {
      type: "pie",
      height: 350,
      toolbar: {
        show: false,
      },
      background: "transparent",
    },
    colors: categoryDistributionData.map((item) => item.color),
    labels: categoryDistributionData.map((item) => item.name),
    dataLabels: {
      enabled: true,
      formatter: function (val, opts) {
        return val + "%";
      },
      style: {
        colors: ["#fff"],
        fontSize: "12px",
        fontWeight: "bold",
      },
    },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      fontSize: "12px",
      markers: {
        width: 8,
        height: 8,
        radius: 4,
      },
      itemMargin: {
        horizontal: 10,
        vertical: 5,
      },
    },
    tooltip: {
      theme: "light",
      y: {
        formatter: function (val, opts) {
          return val + "%";
        },
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "0%",
        },
        expandOnClick: true,
      },
    },
  };

  const salesTrendSeries = [
    {
      name: chartType === "revenue" ? "Revenue" : "Orders",
      data:
        chartType === "revenue"
          ? salesTrendData.revenue
          : salesTrendData.orders,
    },
  ];

  const categoryDistributionSeries = categoryDistributionData.map(
    (item) => item.value
  );

  const datasets = {
    Today: [
      { x: "10AM", y: 1200 },
      { x: "12PM", y: 1800 },
      { x: "2PM", y: 1500 },
      { x: "4PM", y: 2000 },
    ],
    Weekly: [
      { x: "Mon", y: 3000 },
      { x: "Tue", y: 4500 },
      { x: "Wed", y: 4000 },
      { x: "Thu", y: 5000 },
      { x: "Fri", y: 3500 },
      { x: "Sat", y: 4800 },
      { x: "Sun", y: 3900 },
    ],
    Monthly: [
      { x: "Week 1", y: 12000 },
      { x: "Week 2", y: 15000 },
      { x: "Week 3", y: 13000 },
      { x: "Week 4", y: 17000 },
    ],
  };

  useEffect(() => {
    setChartData({
      series: [
        {
          name: "Revenue",
          data: datasets[selectedRange],
        },
      ],
      options: {
        chart: {
          type: "area",
          toolbar: { show: false },
        },
        dataLabels: { enabled: false },
        stroke: {
          curve: "smooth",
          width: 3,
        },
        xaxis: {
          type: "category",
        },
        yaxis: {
          labels: {
            formatter: (val) => `₹${val}`,
          },
        },
        tooltip: {
          y: {
            formatter: (val) => `₹${val}`,
          },
        },
        colors: ["#4f46e5"], // Indigo
        fill: {
          type: "gradient",
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.4,
            opacityTo: 0.1,
            stops: [0, 90, 100],
          },
        },
      },
    });
  }, [selectedRange]);

  const handleOptionClick = (range) => {
    setSelectedRange(range);
    setOpenDropdown(false);
  };

  const handleClickOutside = (e) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
      setOpenDropdown(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle window resize for responsive filter behavior
  useEffect(() => {
    const handleResize = () => {
      const newWidth = window.innerWidth;
      setScreenSize({
        width: newWidth,
        height: window.innerHeight,
      });

      // Auto-show filters on desktop, auto-hide on mobile
      if (newWidth > 480) {
        setShowFilters(true);
      } else {
        setShowFilters(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleRowExpansion = (rowId) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(rowId)) {
      newExpandedRows.delete(rowId);
    } else {
      newExpandedRows.add(rowId);
    }
    setExpandedRows(newExpandedRows);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "status-paid";
      case "Processing":
        return "status-processing";
      case "Pending":
        return "status-pending";
      default:
        return "status-default";
    }
  };

  const getStockStatusClass = (status) => {
    switch (status) {
      case "In Stock":
        return "stock-in";
      case "Medium Stock":
        return "stock-medium";
      case "Low Stock":
        return "stock-low";
      case "Out of Stock":
        return "stock-out";
      default:
        return "stock-default";
    }
  };

  const getReturnPercentageClass = (percentage) => {
    return percentage > 5 ? "return-high" : "return-low";
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const openRestockModal = (product) => {
    setRestockModal({ isOpen: true, product });
    setQuantityToAdd("");
  };

  const closeRestockModal = () => {
    setRestockModal({ isOpen: false, product: null });
    setQuantityToAdd("");
  };

  const handleRestock = () => {
    if (!quantityToAdd || quantityToAdd <= 0) {
      toast.error("Please enter a valid quantity", {
        variant: "error",
      });
      return;
    }

    // Update the product stock in the state
    setProducts((prevProducts) => {
      return prevProducts.map((product) => {
        if (product.id === restockModal.product.id) {
          const newStock = product.stock + parseInt(quantityToAdd);
          let newStockStatus = "In Stock";

          if (newStock === 0) {
            newStockStatus = "Out of Stock";
          } else if (newStock <= 20) {
            newStockStatus = "Low Stock";
          } else if (newStock <= 50) {
            newStockStatus = "Medium Stock";
          }

          return {
            ...product,
            stock: newStock,
            stockStatus: newStockStatus,
          };
        }
        return product;
      });
    });

    closeRestockModal();
    toast.success(
      `Successfully restocked ${quantityToAdd} units of ${restockModal.product.productName}`
    );
  };

  const categoryOptions = [
    { value: "electronics", label: "Electronics" },
    { value: "clothing", label: "Clothing" },
    { value: "home", label: "Home & Garden" },
    { value: "beauty", label: "Beauty & Health" },
    { value: "sports", label: "Sports & Outdoors" },
    { value: "books", label: "Books" },
    { value: "toys", label: "Toys & Games" },
    { value: "automotive", label: "Automotive" },
  ];

  const regionOptions = [
    { value: "north", label: "North India" },
    { value: "south", label: "South India" },
    { value: "east", label: "East India" },
    { value: "west", label: "West India" },
    { value: "central", label: "Central India" },
    { value: "northeast", label: "Northeast India" },
  ];

  const orderTypeOptions = [
    { value: "online", label: "Online Orders" },
    { value: "offline", label: "Offline Orders" },
    { value: "pickup", label: "Pickup Orders" },
    { value: "delivery", label: "Delivery Orders" },
    { value: "express", label: "Express Delivery" },
  ];
  const dateRangeOptions = [
    { value: "last_7_days", label: "Last 7 Days" },
    { value: "last_30_days", label: "Last 30 Days" },
    { value: "last_90_days", label: "Last 90 Days" },
    { value: "last_180_days", label: "Last 180 Days" },
    { value: "last_365_days", label: "Last 365 Days" },
  ];

  // Filter functions
  const applyFilters = () => {
    let filtered = [...filteredSettlementData];

    // Filter by date range
    if (dateRange) {
      const currentDate = new Date();
      let startDate = new Date();

      switch (dateRange.value) {
        case "last_7_days":
          startDate.setDate(currentDate.getDate() - 7);
          break;
        case "last_30_days":
          startDate.setDate(currentDate.getDate() - 30);
          break;
        case "last_90_days":
          startDate.setDate(currentDate.getDate() - 90);
          break;
        case "last_180_days":
          startDate.setDate(currentDate.getDate() - 180);
          break;
        case "last_365_days":
          startDate.setDate(currentDate.getDate() - 365);
          break;
        default:
          break;
      }

      // For demo purposes, we'll filter based on the month names in our data
      // In a real app, you'd filter by actual dates
      const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const currentMonth = currentDate.getMonth();

      if (dateRange.value === "last_7_days") {
        // Show only current month for 7 days
        filtered = filtered.filter((item) => {
          const itemMonth = monthNames.indexOf(item.date.split(" ")[0]);
          return itemMonth === currentMonth;
        });
      } else if (dateRange.value === "last_30_days") {
        // Show last 2 months
        filtered = filtered.filter((item) => {
          const itemMonth = monthNames.indexOf(item.date.split(" ")[0]);
          return itemMonth >= currentMonth - 1 && itemMonth <= currentMonth;
        });
      } else if (dateRange.value === "last_90_days") {
        // Show last 3 months
        filtered = filtered.filter((item) => {
          const itemMonth = monthNames.indexOf(item.date.split(" ")[0]);
          return itemMonth >= currentMonth - 2 && itemMonth <= currentMonth;
        });
      }
    }

    // Filter by status (if we had status filter)
    // This is a placeholder for future status filtering

    setFilteredSettlementData(filtered);
    toast.success("Filters applied successfully");
  };

  const clearAllFilters = () => {
    setCategory(null);
    setRegion(null);
    setOrderType(null);
    setDateRange(null);
    setFilteredSettlementData([]);
    toast.info("All filters cleared");
  };

  return (
    <>
      <Helmet>
        <title>Reports & Analytics | BuildMart</title>
      </Helmet>
      <div className="reports-analytics">
        <div className="page_header">
          <h1>Reports & Analytics</h1>
        </div>
        <div className="dashboard_section">
          <div className="page_content">
            <div className="card_main">
              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
                  >
                    <IndianRupee size={20} />
                  </div>
                  <h6>Total Sales</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>₹0L</h3>
                    <div className="comparison_badge">
                      <span className="trend_up">↗</span>
                      <span className="percentage">0.0%</span>
                      <span className="vs_text">vs last month</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(34, 197, 94, 0.1)" }}
                  >
                    <ShoppingCart size={20} />
                  </div>
                  <h6>Total Orders</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>0</h3>
                    <div className="comparison_badge">
                      <span className="trend_up">↗</span>
                      <span className="percentage">0.0%</span>
                      <span className="vs_text">vs last month</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(245, 158, 11, 0.1)" }}
                  >
                    <Wallet size={20} />
                  </div>
                  <h6>Net Earnings</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>₹0L</h3>
                    <div className="comparison_badge">
                      <span className="trend_up">↗</span>
                      <span className="percentage">0.0%</span>
                      <span className="vs_text">vs last month</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(239, 68, 68, 0.1)" }}
                  >
                    <RotateCcw size={20} />
                  </div>
                  <h6>Refund Rate</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>0.0%</h3>
                    <div className="comparison_badge refund">
                      <span className="trend_down">↘</span>
                      <span className="percentage">0.0%</span>
                      <span className="vs_text">vs last month</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card_body">
                <div className="card_top">
                  <div
                    className="icons"
                    style={{ backgroundColor: "rgba(168, 85, 247, 0.1)" }}
                  >
                    <Calculator size={20} />
                  </div>
                  <h6>Avg Order Value</h6>
                </div>
                <div className="card_bottom">
                  <div>
                    <h3>₹0</h3>
                    <div className="comparison_badge">
                      <span className="trend_up">↗</span>
                      <span className="percentage">0.0%</span>
                      <span className="vs_text">vs last month</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="filters-section">
          {/* Toggle Filters Button - Only show on mobile, positioned to the right */}
          {screenSize.width <= 480 && (
            <div
              className="filter_buttons"
              style={{
                marginBottom: "10px",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <RippleButton variant="outline" onClick={toggleFilters}>
                {showFilters ? (
                  <>
                    <X size={16} style={{ marginRight: 6 }} />
                    Hide Filters
                  </>
                ) : (
                  <>
                    <Filter size={16} style={{ marginRight: 6 }} />
                    Show Filters
                  </>
                )}
              </RippleButton>
            </div>
          )}

          {/* Filters - only visible when showFilters is true */}
          {showFilters && (
            <div className="main-filters">
              <div className="filter-group" style={{ zIndex: 1000 }}>
                <Select
                  options={categoryOptions}
                  value={category}
                  onChange={setCategory}
                  placeholder="All Category"
                  className="option_select"
                  isClearable={true}
                />
              </div>
              <div className="filter-group" style={{ zIndex: 999 }}>
                <Select
                  options={regionOptions}
                  value={region}
                  onChange={setRegion}
                  placeholder="All Region"
                  className="option_select"
                  isClearable={true}
                />
              </div>
              <div className="filter-group" style={{ zIndex: 998 }}>
                <Select
                  options={orderTypeOptions}
                  value={orderType}
                  onChange={setOrderType}
                  placeholder="All Order Type"
                  className="option_select"
                  isClearable={true}
                />
              </div>
              <div className="filter-group" style={{ zIndex: 997 }}>
                <Select
                  options={dateRangeOptions}
                  value={dateRange}
                  onChange={setDateRange}
                  placeholder="All Date Range"
                  className="option_select"
                  isClearable={true}
                />
              </div>
              <div className="filter_buttons">
                <RippleButton variant="outline" onClick={applyFilters}>
                  Apply Filters
                </RippleButton>
                <RippleButton variant="outline" onClick={clearAllFilters}>
                  Clear All
                </RippleButton>
              </div>
            </div>
          )}
        </div>
        <div className="settlement_container">
          <div className="section_header">
            <h3>Settlement Details</h3>
            <RippleButton className="download-report-btn">
              <Download size={16} />
              Download Report
            </RippleButton>
          </div>
          <div className="table-responsive">
            <div className="order_table_wrapper">
              <table className="order_table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Gross Sales</th>
                    <th>Commission</th>
                    <th>TCS</th>
                    <th>TDS</th>
                    <th>Net Payout</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSettlementData.map((settlement) => (
                    <React.Fragment key={settlement.id}>
                      <tr
                        className="settlement-row"
                        onClick={() => toggleRowExpansion(settlement.id)}
                      >
                        <td className="date-cell">
                          <div className="date-content">
                            {expandedRows.has(settlement.id) ? (
                              <ChevronDown size={16} className="expand-icon" />
                            ) : (
                              <ChevronRight size={16} className="expand-icon" />
                            )}
                            {settlement.date}
                          </div>
                        </td>
                        <td className="gross-sales">
                          {formatCurrency(settlement.grossSales)}
                        </td>
                        <td className="commission">
                          {formatCurrency(settlement.commission)}
                        </td>
                        <td className="tcs">
                          {formatCurrency(settlement.tcs)}
                        </td>
                        <td className="tds">
                          {formatCurrency(settlement.tds)}
                        </td>
                        <td className="net-payout">
                          {formatCurrency(settlement.netPayout)}
                        </td>
                        <td>
                          <span
                            className={`status_badge status_badge--${getStatusClass(
                              settlement.status
                            )}`}
                          >
                            {settlement.status}
                          </span>
                        </td>
                      </tr>
                      {expandedRows.has(settlement.id) && (
                        <tr className="settlement-details-row">
                          <td colSpan="7">
                            <div className="settlement-details">
                              <div className="detail-item">
                                <span className="detail-label">
                                  Commission Rate:
                                </span>
                                <span className="detail-value">
                                  {settlement.commissionRate}% of gross sales
                                </span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-label">TCS:</span>
                                <span className="detail-value">
                                  {settlement.tcsRate}% of taxable value
                                </span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-label">TDS:</span>
                                <span className="detail-value">
                                  {settlement.tdsRate}% of taxable value
                                </span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-label">
                                  Settlement Date:
                                </span>
                                <span className="detail-value">
                                  {settlement.settlementDate}
                                </span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="product_performance_container">
          <div className="section_header">
            <h3>Product Performance Details</h3>
            <RippleButton className="download-report-btn">
              <Download size={16} />
              Download Report
            </RippleButton>
          </div>
          <div className="table-responsive">
            <div className="order_table_wrapper">
              <table className="order_table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                    <th>Returns</th>
                    <th>Return %</th>
                    <th>Rating</th>
                    <th>Stock Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="no_data_found"
                        style={{ textAlign: "center" }}
                      >
                        No data found.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="product-row">
                        <td className="product-info">
                          <div className="product-content">
                            <div className="product-name">
                              {product.productName}
                              <div className="product-badges">
                                {product.badges.map((badge, index) => (
                                  <span
                                    key={index}
                                    className={`status_badge status_badge--${badge
                                      .toLowerCase()
                                      .replace(" ", "-")}`}
                                  >
                                    {badge}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="status_badge product-category">
                              {product.category}
                            </div>
                          </div>
                        </td>
                        <td className="orders">{product.orders}</td>
                        <td className="revenue">
                          {formatCurrency(product.revenue)}
                        </td>
                        <td className="returns">{product.returns}</td>
                        <td
                          className={`return-percentage ${getReturnPercentageClass(
                            product.returnPercentage
                          )}`}
                        >
                          {product.returnPercentage}%
                        </td>
                        <td className="rating">
                          <div className="rating-content">
                            <span className="star">★</span>
                            <span className="rating-value">
                              {product.rating}
                            </span>
                          </div>
                        </td>
                        <td className="stock-status">
                          <div className="stock-progress">
                            <div className="progress-bar">
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${
                                    (product.stock / product.maxStock) * 100
                                  }%`,
                                  backgroundColor:
                                    product.stockStatus === "In Stock"
                                      ? "#16a34a"
                                      : product.stockStatus === "Medium Stock"
                                      ? "#f59e0b"
                                      : product.stockStatus === "Low Stock"
                                      ? "#ea580c"
                                      : "#ef4444",
                                }}
                              ></div>
                            </div>
                            <span className="stock-count">
                              {product.stock} units
                            </span>
                          </div>
                        </td>
                        <td>
                          <RippleButton
                            variant="outline"
                            className="action-btn"
                            onClick={() => openRestockModal(product)}
                          >
                            Restock
                          </RippleButton>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="sales_analytics_container">
          <div className="section_header">
            <h3>Sales Analytics</h3>
          </div>
          <div className="charts_section">
            <div className="chart_row">
              <div className="revenue_all_time">
                <div className="top_bar">
                  <h6>Revenue Over Time</h6>
                  <div className="dropdown_main" ref={dropdownRef}>
                    <RippleButton
                      className="revenue_all_time_btn"
                      onClick={() => setOpenDropdown((prev) => !prev)}
                    >
                      <ThreeDot />
                    </RippleButton>
                    {openDropdown && (
                      <div className="dropdown_menu">
                        <RippleButton
                          onClick={() => handleOptionClick("Today")}
                          className="dropdown_item"
                        >
                          Today
                        </RippleButton>
                        <RippleButton
                          onClick={() => handleOptionClick("Weekly")}
                          className="dropdown_item"
                        >
                          Weekly
                        </RippleButton>
                        <RippleButton
                          onClick={() => handleOptionClick("Monthly")}
                          className="dropdown_item"
                        >
                          Monthly
                        </RippleButton>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bottom_chart">
                  <ApexCharts
                    options={chartData.options}
                    series={chartData.series}
                    type="area"
                    height={300}
                  />
                </div>
              </div>

              <div className="chart_container">
                <div className="chart_header">
                  <h4>Category-wise Sales Distribution</h4>
                </div>
                <div className="chart_wrapper">
                  <Chart
                    options={categoryDistributionOptions}
                    series={categoryDistributionSeries}
                    type="pie"
                    height={350}
                    width="100%"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        {restockModal.isOpen && (
          <div className="modal-overlay" onClick={closeRestockModal}>
            <div className="restock-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div className="modal-title">
                  <Package size={20} />
                  <h3>Restock Product</h3>
                </div>
                <button className="close-btn" onClick={closeRestockModal}>
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body">
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    value={restockModal.product?.productName}
                    readOnly
                    className="readonly-input"
                  />
                </div>

                <div className="form-group">
                  <label>Current Stock</label>
                  <div className="stock-display">
                    <span className="stock-value">
                      {restockModal.product?.stock}
                    </span>
                    <span
                      className={`status_badge status_badge--${getStockStatusClass(
                        restockModal.product?.stockStatus
                      )}`}
                    >
                      {restockModal.product?.stockStatus}
                    </span>
                  </div>
                </div>

                <div className="form-group">
                  <label>New Stock</label>
                  <div className="stock-display">
                    <span className="stock-value">
                      {restockModal.product?.stock +
                        (parseInt(quantityToAdd) || 0)}
                    </span>
                    <span
                      className={`status_badge status_badge--${getStockStatusClass(
                        restockModal.product?.stock +
                          (parseInt(quantityToAdd) || 0) ===
                          0
                          ? "Out of Stock"
                          : restockModal.product?.stock +
                              (parseInt(quantityToAdd) || 0) <=
                            20
                          ? "Low Stock"
                          : restockModal.product?.stock +
                              (parseInt(quantityToAdd) || 0) <=
                            50
                          ? "Medium Stock"
                          : "In Stock"
                      )}`}
                    >
                      {restockModal.product?.stock +
                        (parseInt(quantityToAdd) || 0) ===
                      0
                        ? "Out of Stock"
                        : restockModal.product?.stock +
                            (parseInt(quantityToAdd) || 0) <=
                          20
                        ? "Low Stock"
                        : restockModal.product?.stock +
                            (parseInt(quantityToAdd) || 0) <=
                          50
                        ? "Medium Stock"
                        : "In Stock"}
                    </span>
                  </div>
                </div>

                <div className="form-group">
                  <label>Quantity to Add</label>
                  <Input
                    size="large"
                    type="number"
                    value={quantityToAdd}
                    onChange={(e) => setQuantityToAdd(e.target.value)}
                    placeholder="Enter quantity"
                    min="1"
                    className="quantity-input"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <RippleButton
                  variant="outline"
                  onClick={closeRestockModal}
                  className="cancel-btn"
                >
                  Cancel
                </RippleButton>
                <RippleButton onClick={handleRestock} className="restock-btn">
                  <Package size={16} />
                  Restock
                </RippleButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default VendorReportsAnalytics;
