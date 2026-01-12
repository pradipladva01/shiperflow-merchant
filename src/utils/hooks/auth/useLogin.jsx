import { useState } from "react";
import { useAuthContext } from "./useAuthContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { api } from "../../axiosUtils";

export const useLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { dispatch } = useAuthContext();
  const navigate = useNavigate();

  const login = async (values) => {
    setIsLoading(true);

    try {
      const loginPayload = {
        email: values.email,
        password: values.password,
        role_id: "merchant",
      };

      const response = await api.post("/login", loginPayload);
      const responseData = response.data?.data || response.data;
      const token = responseData?.token || response.data?.token;
      const user = responseData?.user || response.data?.user;

      if (token && user) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("role", "merchant");

        dispatch({
          type: "LOGIN",
          payload: user,
        });
        toast.success("Login successful!");

        navigate("/merchant/dashboard", { replace: true });
      } else {
        toast.error(
          responseData?.message ||
            response.data?.message ||
            "Login failed. Please try again."
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading };
};
