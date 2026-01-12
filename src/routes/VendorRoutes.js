import { lazy } from "react";
import { Navigate, useRoutes } from "react-router-dom";
import { retry } from "../common/common-functions";
import VendorSetting from "../pages/VendorAdmin/VendorSetting";
import Loader from "../components/Loader";

const VendorDashboard = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorDashboard"))
);
const Vendor404 = lazy(() =>
  retry(() => import("../pages/VendorAdmin/Vendor404"))
);
const VendorKyc = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorKyc"))
);
const VendorProducts = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorProducts"))
);
const VendorOrder = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorOrder"))
);
const MerchantNewOrders = lazy(() =>
  retry(() => import("../pages/VendorAdmin/MerchantNewOrders"))
);
const MerchantProcessedOrders = lazy(() =>
  retry(() => import("../pages/VendorAdmin/MerchantProcessedOrders"))
);
const OrderDetails = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorOrderDetails"))
);
const VendorOrderInquiries = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorOrderInquiries"))
);
const VendorStoreSetting = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorStoreSetting"))
);
const VendorPaymentsCommission = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorPaymentsCommission"))
);
const VendorReportsAnalytics = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorReportsAnalytics"))
);
const VendorBuyerManagement = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorBuyerManagement"))
);
const QCForm = lazy(() => retry(() => import("../pages/VendorAdmin/QCForm")));
const VendorFindAdvisor = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorFindAdvisor"))
);
const VendorAdvisorProfile = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorAdvisorProfile"))
);
const VendorAdminMessage = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorAdminMessage"))
);
const VendorMyBooking = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorMyBooking"))
);
const VendorMySessions = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorMySessions"))
);
const VendorDeliverables = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorDeliverables"))
);
const VendorNotifications = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorNotifications"))
);
const VendorCommodityNotifications = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorCommodityNotifications"))
);
const VendorServiceProviders = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorServiceProviders"))
);
const VendorMediaUpload = lazy(() =>
  retry(() => import("../pages/VendorAdmin/VendorMediaUpload"))
);
const MerchantChannelSetup = lazy(() =>
  retry(() => import("../pages/VendorAdmin/MerchantChannelSetup"))
);
const AddEditChannel = lazy(() =>
  retry(() => import("../pages/VendorAdmin/AddEditChannel"))
);
const VendorRoutes = () => {
  const route = useRoutes([
    {
      index: true,
      element: <Navigate to="dashboard" replace />,
    },
    {
      path: "dashboard",
      element: <VendorDashboard />,
    },
    {
      path: "new-orders",
      element: <MerchantNewOrders />,
    },
    {
      path: "processed-orders",
      element: <MerchantProcessedOrders />,
    },
    {
      path: "channel-setup",
      element: <MerchantChannelSetup />,
    },
    {
      path: "channel-setup/add",
      element: <AddEditChannel />,
    },
    {
      path: "channel-setup/edit/:id",
      element: <AddEditChannel />,
    },
    // {
    //   path: "kyc",
    //   element: <VendorKyc />,
    // },
    // {
    //   path: "orders",
    //   element: <VendorOrder />,
    // },
    // {
    //   path: "orders/:orderId",
    //   element: <OrderDetails />,
    // },
    // {
    //   path: "orders/:orderId/qc-form",
    //   element: <QCForm />,
    // },
    // {
    //   path: "products",
    //   element: <VendorProducts />,
    // },
    // {
    //   path: "payments-invoice",
    //   element: <VendorPaymentsCommission />,
    // },
    // {
    //   path: "loader",
    //   element: <Loader />,
    // },
    // {
    //   path: "reports-analytics",
    //   element: <VendorReportsAnalytics />,
    // },
    // {
    //   path: "buyer-management",
    //   element: <VendorBuyerManagement />,
    // },
    // {
    //   path: "products/bulk-upload",
    //   element: <VendorProducts />,
    // },
    // {
    //   path: "order-inquiries",
    //   element: <VendorOrderInquiries />,
    // },
    // {
    //   path: "service-providers",
    //   element: <VendorServiceProviders />,
    // },
    // {
    //   path: "find-advisor",
    //   element: <VendorFindAdvisor />,
    // },
    // {
    //   path: "advisor/:advisorId",
    //   element: <VendorAdvisorProfile />,
    // },
    // {
    //   path: "messages",
    //   element: <VendorAdminMessage />,
    // },
    // {
    //   path: "my-bookings",
    //   element: <VendorMyBooking />,
    // },
    // {
    //   path: "my-sessions",
    //   element: <VendorMySessions />,
    // },
    // {
    //   path: "deliverables",
    //   element: <VendorDeliverables />,
    // },
    // {
    //   path: "store-settings",
    //   element: <VendorStoreSetting />,
    // },
    // {
    //   path: "settings",
    //   element: <VendorSetting />,
    // },
    // {
    //   path: "notifications",
    //   element: <VendorNotifications />,
    // },
    // {
    //   path: "commodity-alerts",
    //   element: <VendorCommodityNotifications />,
    // },
    // {
    //   path: "404",
    //   element: <Vendor404 />,
    // },
    // {
    //   path: "media",
    //   element: <VendorMediaUpload />,
    // },
    {
      path: "*",
      element: <Navigate to="/vendor/404" replace />,
    },
  ]);
  return route;
};

export default VendorRoutes;
