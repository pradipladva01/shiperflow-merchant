import { lazy } from "react";
import { Navigate, useRoutes } from "react-router-dom";
import { retry } from "../common/common-functions";
import RoleBasedSidebar from "../layouts/RoleBasedSidebar";
import VendorRoutes from "./VendorRoutes";
import ForgotPassword from "../pages/ForgotPassword";
import UpdatePassword from "../pages/UpdatePassword";

const Login = lazy(() => retry(() => import("../pages/Login")));
const SendOtp = lazy(() => retry(() => import("../pages/SendOtp")));
const Register = lazy(() => retry(() => import("../pages/Register")));
const PrivacyPolicy = lazy(() => retry(() => import("../pages/PrivacyPolicy")));
const TermsAndConditions = lazy(() =>
  retry(() => import("../pages/TermsAndConditions"))
);
const Routes = () => {
  const roleId = localStorage.getItem("role");
  const user = localStorage.getItem("user");

  const getRoleBasedRedirect = (roleId) => {
    if (roleId === "merchant") {
      return "/merchant/dashboard";
    }
  };

  const getLoginRedirect = () => {
    if (user && roleId === "merchant") {
      return "/merchant/dashboard";
    }
    return null;
  };

  const loginRedirect = getLoginRedirect();

  const routes = useRoutes([
    {
      path: "/",
      element: (
        <Navigate
          replace
          to={roleId ? getRoleBasedRedirect(roleId) : "/merchant/login"}
        />
      ),
    },
    {
      path: "/merchant/login",
      element: loginRedirect ? (
        <Navigate replace to={loginRedirect} />
      ) : (
        <Login />
      ),
    },
    {
      path: "/merchant/phone/send-otp",
      element: <SendOtp />,
    },
    {
      path: "/merchant/register",
      element: <Register />,
    },
    {
      path: "/merchant/forgot-password",
      element: <ForgotPassword />,
    },
    {
      path: "/merchant/update-password",
      element: <UpdatePassword />,
    },
    {
      path: "/privacy-policy",
      element: <PrivacyPolicy />,
    },
    {
      path: "/terms-and-conditions",
      element: <TermsAndConditions />,
    },
    {
      path: "/merchant/*",
      element:
        roleId === "merchant" ? (
          <RoleBasedSidebar roleId="merchant">
            <VendorRoutes />
          </RoleBasedSidebar>
        ) : (
          <Navigate to="/merchant/login" />
        ),
    },
    { path: "*", element: <Navigate replace to="/merchant/login" /> },
  ]);

  return routes;
};

export default Routes;
