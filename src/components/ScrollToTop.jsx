import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Utility function to scroll to top - can be used anywhere in the app
export const scrollToTop = (behavior = "smooth") => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: behavior,
  });
};

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top on route change
    scrollToTop("smooth");
  }, [pathname]);

  // Also handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      scrollToTop("smooth");
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return null;
};

export default ScrollToTop;
