import { useContext } from "react";
import { SettingContext } from "../../context/SettingContext";

export const useSettingUpdate = () => {
  const context = useContext(SettingContext);

  if (!context) {
    console.warn("useSettingUpdate must be used within SettingContextProvider");
    return {
      settingData: null,
      loading: false,
      error: null,
      refreshSettingData: () => {},
      loadSettingData: () => {},
    };
  }

  return context;
};

export default useSettingUpdate;
