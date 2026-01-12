import { toast } from "react-toastify";
import { useAuthContext } from "./useAuthContext";
import { useNavigate } from "react-router-dom";
import { api } from "../../axiosUtils";
import Cookies from "js-cookie";

export const useLogout = () => {
  const { dispatch } = useAuthContext();
  const navigate = useNavigate();

  const clearAuthData = () => {
    dispatch({ type: "LOGOUT" });

    localStorage.removeItem("token");
    localStorage.removeItem("reportedItems");
    localStorage.removeItem("user");
    localStorage.removeItem("phone");
    localStorage.removeItem("role");
    localStorage.removeItem("user_id");
    localStorage.removeItem("products");
    localStorage.removeItem("email");
    Cookies.remove("uat");
    Cookies.remove("ue");
    Cookies.remove("account");
  };

  const logout = async () => {
    // Set flag to suppress 401 error toasts during logout
    localStorage.setItem("isLoggingOut", "true");

    try {
      await api.post("/auth/logout");
    } catch (error) {
      // Silently handle errors during logout
    } finally {
      clearAuthData();

      navigate("/vendor/login", { replace: true });
      setTimeout(() => {
        toast.success("You are successfully logged out");
        localStorage.removeItem("isLoggingOut");
      }, 100);
    }
  };

  return { logout };
};
