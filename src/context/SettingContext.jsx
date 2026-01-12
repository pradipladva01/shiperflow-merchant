import { createContext, useState, useEffect, useRef } from "react";
import { api, handleError, handleSuccess } from "../utils/axiosUtils";

export const SettingContext = createContext();

export const SettingContextProvider = ({ children }) => {
  const [settingData, setSettingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const hasCalledAPI = useRef(false);
  const isFetching = useRef(false);

  const loadSettingData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No authentication token found");
      return;
    }

    // Prevent multiple simultaneous calls
    if (isFetching.current) {
      return;
    }

    try {
      isFetching.current = true;
      setLoading(true);
      setError(null);

      // Double-check token before making API call (in case it was removed during logout)
      const currentToken = localStorage.getItem("token");
      if (!currentToken) {
        setError(null);
        isFetching.current = false;
        setLoading(false);
        return;
      }

      const response = await api.get("/auth/setting-update");
      const data = handleSuccess(response);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      setSettingData(data);
      hasCalledAPI.current = true;
    } catch (err) {
      // Silently handle 401 errors - user might be logged out
      if (err?.response?.status === 401) {
        setError(null);
        return;
      }

      const error = handleError(err);
      setError(error);
      console.error("Error loading setting data:", error);
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  };

  const refreshSettingData = () => {
    hasCalledAPI.current = false;
    loadSettingData();
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !hasCalledAPI.current && !isFetching.current) {
      loadSettingData();
    } else if (!token) {
      // Reset state if token is removed (logout)
      setSettingData(null);
      setError(null);
      hasCalledAPI.current = false;
      isFetching.current = false;
    }
  }, []);

  return (
    <SettingContext.Provider
      value={{
        settingData,
        loading,
        error,
        refreshSettingData,
        loadSettingData,
      }}
    >
      {children}
    </SettingContext.Provider>
  );
};
