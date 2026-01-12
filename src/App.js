import { Suspense } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/style.css";
import { AuthContextProvider } from "./context/AuthContext";
import { SettingContextProvider } from "./context/SettingContext";
import ScrollToTop from "./components/ScrollToTop";
import PageLoader from "./components/PageLoader";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { HelmetProvider } from "react-helmet-async";
import Routes from "./routes/Routes";

const App = () => {
  return (
    <HelmetProvider>
      <AuthContextProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
              <Routes />
            </Suspense>
            <ToastContainer
              position="top-right"
              autoClose={3000}
              newestOnTop={true}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
              stacked
              transition={Slide}
            />
          </BrowserRouter>
        {/* <SettingContextProvider>
        </SettingContextProvider> */}
      </AuthContextProvider>
    </HelmetProvider>
  );
};

export default App;
